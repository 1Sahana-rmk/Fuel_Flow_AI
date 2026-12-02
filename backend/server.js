
const express = require("express")
const cors = require("cors")
const pool = require("./config/db")
const axios = require("axios")

const app = express()
const PORT = 5000

app.use(cors())
app.use(express.json())

// --------------------------------------
// NOMINATIM ADDRESS LOOKUP AND CACHE
// --------------------------------------

const nominatimCache = new Map()

let nominatimQueue = Promise.resolve()
let lastNominatimRequestAt = 0

function reverseGeocode(latitude, longitude) {
    const key = `${latitude},${longitude}`

    // Reuse an existing lookup
    if (nominatimCache.has(key)) {
        return nominatimCache.get(key)
    }

    const task = nominatimQueue.then(async () => {

        // Respect the one-request-per-second limit
        const elapsed = Date.now() - lastNominatimRequestAt
        const wait = Math.max(0, 1100 - elapsed)

        if (wait > 0) {
            await new Promise(resolve => setTimeout(resolve, wait))
        }

        lastNominatimRequestAt = Date.now()

        const response = await axios.get(
            "https://nominatim.openstreetmap.org/reverse",
            {
                params: {
                    lat: latitude,
                    lon: longitude,
                    format: "jsonv2",
                    addressdetails: 1
                },
                headers: {
                    "User-Agent": "FuelFlow-AI/1.0"
                },
                timeout: 15000
            }
        )

        const data = response.data
        const addressData = data.address || {}

        const addressParts = [
            addressData.road ||
                addressData.pedestrian ||
                addressData.residential,

            addressData.neighbourhood ||
                addressData.suburb ||
                addressData.quarter,

            addressData.city ||
                addressData.town ||
                addressData.village ||
                addressData.county,

            addressData.postcode,
            addressData.state,
            addressData.country
        ].filter(Boolean)

        const result = {
            address: [
                ...new Set(addressParts)
            ].join(", "),

            city:
                addressData.city ||
                addressData.town ||
                addressData.village ||
                addressData.county ||
                ""
        }

        nominatimCache.set(key, Promise.resolve(result))

        return result
    })

    // Keep requests in sequence even if one fails
    nominatimQueue = task.catch(() => {})

    nominatimCache.set(key, task)

    return task
}

// --------------------------------------
// HEALTH CHECK
// --------------------------------------

app.get("/api/health", (req, res) => {
    res.json({
        status: "FuelFlow backend is running"
    })
})

// --------------------------------------
// DATABASE TEST
// --------------------------------------

app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()")

        res.json({
            status: "Database connected",
            time: result.rows[0].now
        })

    } catch (error) {
        console.error("Database error:", error.message)

        res.status(500).json({
            status: "Database connection failed",
            error: error.message,
            code: error.code
        })
    }
})

// --------------------------------------
// GET STATIONS FROM DATABASE
// --------------------------------------

app.get("/api/stations", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                s.id,
                s.osm_id,
                s.name,
                s.brand,
                s.address,
                s.latitude,
                s.longitude,
                s.total_pumps,
                s.active_pumps,
                s.fuel_available,
                q.vehicle_count,
                q.estimated_wait_minutes
            FROM stations s
            LEFT JOIN LATERAL (
                SELECT
                    vehicle_count,
                    estimated_wait_minutes
                FROM queue_data
                WHERE station_id = s.id
                ORDER BY updated_at DESC
                LIMIT 1
            ) q ON TRUE
        `)

        res.json(result.rows)

    } catch (error) {
        console.error("Database error:", error)

        res.status(500).json({
            error: "Failed to fetch station data"
        })
    }
})

// --------------------------------------
// GET REAL FUEL STATIONS FROM OPENSTREETMAP
// --------------------------------------

app.get("/api/real-stations", async (req, res) => {

    const { lat, lon } = req.query

    const latitude = Number(lat)
    const longitude = Number(lon)

    if (
        lat === undefined ||
        lon === undefined ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
    ) {
        return res.status(400).json({
            error: "Valid latitude and longitude are required"
        })
    }

    const radius =
        Number(process.env.STATION_SEARCH_RADIUS_METERS) || 2000

    const query = `
        [out:json][timeout:30];
        (
            nwr["amenity"="fuel"](around:${radius},${latitude},${longitude});
        );
        out center tags;
    `

    const endpoints = [
        "https://ovp.dresel.systems/api-as/interpreter",
        "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
        "https://overpass.private.coffee/api/interpreter"
    ]

    const errors = []

    for (const endpoint of endpoints) {

        try {
            console.log("Trying fuel station source:", endpoint)

            const response = await axios.post(
                endpoint,
                new URLSearchParams({ data: query }).toString(),
                {
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        "User-Agent": "FuelFlow-AI/1.0"
                    },
                    timeout: 45000
                }
            )

            const elements = response.data.elements || []

            const stations = []

            for (const station of elements) {

                const stationLat =
                    station.lat ?? station.center?.lat

                const stationLon =
                    station.lon ?? station.center?.lon

                const tags = station.tags || {}

                if (
                    !Number.isFinite(stationLat) ||
                    !Number.isFinite(stationLon)
                ) {
                    continue
                }

                // First use the address already in OSM tags
                let address =
                    tags["addr:full"] ||
                    [
                        tags["addr:housenumber"],
                        tags["addr:street"],
                        tags["addr:suburb"] ||
                            tags["addr:neighbourhood"] ||
                            tags["addr:place"],
                        tags["addr:city"] ||
                            tags["addr:town"] ||
                            tags["addr:village"],
                        tags["addr:postcode"]
                    ].filter(Boolean).join(", ")

                let city =
                    tags["addr:city"] ||
                    tags["addr:town"] ||
                    tags["addr:village"] ||
                    ""

                // Check whether an address is already saved
                const existing = await pool.query(
                    `SELECT address
                     FROM stations
                     WHERE osm_id = $1`,
                    [station.id]
                )

                // Preserve an existing address if OSM tags are empty
                if (!address && existing.rows[0]?.address) {
                    address = existing.rows[0].address
                }

                // If no address exists, use reverse geocoding
                if (!address) {
                    try {
                        const location = await reverseGeocode(
                            stationLat,
                            stationLon
                        )

                        address = location.address
                        city = location.city

                    } catch (geoError) {
                        console.error(
                            "Address lookup failed:",
                            station.id,
                            geoError.message
                        )
                    }
                }

                const stationData = {
                    osm_id: station.id,

                    name:
                        tags.name ||
                        tags.brand ||
                        "Fuel Station",

                    brand: tags.brand || null,

                    latitude: stationLat,
                    longitude: stationLon,

                    address: address || "",
                    city: city || ""
                }

                // Save station into PostgreSQL
                await pool.query(
                    `
                    INSERT INTO stations
                    (
                        osm_id,
                        name,
                        brand,
                        address,
                        latitude,
                        longitude
                    )
                    VALUES ($1, $2, $3, $4, $5, $6)

                    ON CONFLICT (osm_id)
                    DO UPDATE SET
                        name = EXCLUDED.name,
                        brand = EXCLUDED.brand,

                        address = COALESCE(
                            NULLIF(EXCLUDED.address, ''),
                            stations.address
                        ),

                        latitude = EXCLUDED.latitude,
                        longitude = EXCLUDED.longitude,
                        updated_at = CURRENT_TIMESTAMP
                    `,
                    [
                        stationData.osm_id,
                        stationData.name,
                        stationData.brand,
                        stationData.address,
                        stationData.latitude,
                        stationData.longitude
                    ]
                )

                stations.push(stationData)
            }

            console.log(
                "Fuel stations found:",
                stations.length
            )

            return res.json({
                attribution: "© OpenStreetMap contributors",
                stations
            })

        } catch (error) {
            console.error(
                "Overpass endpoint failed:",
                endpoint,
                error.message
            )

            errors.push({
                endpoint,
                message: error.message,
                status: error.response?.status || null
            })
        }
    }

    return res.status(502).json({
        error: "All OpenStreetMap services are currently unavailable",
        details: errors
    })
})

// --------------------------------------
// CALCULATE DISTANCE
// --------------------------------------

function calculateDistance(lat1, lon1, lat2, lon2) {

    const earthRadius = 6371

    const toRadians = degrees =>
        degrees * Math.PI / 180

    const dLat = toRadians(lat2 - lat1)
    const dLon = toRadians(lon2 - lon1)

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2

    const c =
        2 * Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        )

    return earthRadius * c
}

// --------------------------------------
// SMART FUEL RECOMMENDATIONS
// --------------------------------------

app.get("/api/recommendations", async (req, res) => {

    try {

        const { lat, lon } = req.query

        const userLat = Number(lat)
        const userLon = Number(lon)

        if (
            lat === undefined ||
            lon === undefined ||
            !Number.isFinite(userLat) ||
            !Number.isFinite(userLon) ||
            userLat < -90 ||
            userLat > 90 ||
            userLon < -180 ||
            userLon > 180
        ) {
            return res.status(400).json({
                error: "Valid latitude and longitude are required"
            })
        }

        const result = await pool.query(`
            SELECT
                s.*,
                COALESCE(q.vehicle_count, 0) AS vehicle_count,
                COALESCE(q.estimated_wait_minutes, 0)
                    AS estimated_wait_minutes

            FROM stations s

            LEFT JOIN LATERAL (
                SELECT
                    vehicle_count,
                    estimated_wait_minutes
                FROM queue_data
                WHERE station_id = s.id
                ORDER BY updated_at DESC
                LIMIT 1
            ) q ON TRUE
        `)

        const recommendations = result.rows.map(station => {

            const distance = calculateDistance(
                userLat,
                userLon,
                Number(station.latitude),
                Number(station.longitude)
            )

            const fuelScore =
                station.fuel_available ? 40 : 0

            const waitScore = Math.max(
                0,
                30 * (
                    1 -
                    Number(station.estimated_wait_minutes) / 60
                )
            )

            const distanceScore = Math.max(
                0,
                20 * (1 - distance / 10)
            )

            const pumpScore =
                Number(station.total_pumps) > 0
                    ? 10 * (
                        Number(station.active_pumps) /
                        Number(station.total_pumps)
                    )
                    : 0

            const score = Math.round(
                fuelScore +
                waitScore +
                distanceScore +
                pumpScore
            )

            return {
                ...station,
                distance_km: Number(distance.toFixed(2)),
                recommendation_score: score
            }
        })

        // Highest score first; nearest first for equal scores
        recommendations.sort((a, b) => {

            const scoreDifference =
                b.recommendation_score -
                a.recommendation_score

            if (scoreDifference !== 0) {
                return scoreDifference
            }

            return a.distance_km - b.distance_km
        })

        recommendations.forEach((station, index) => {

            station.rank = index + 1

            station.recommendation_label =
                index === 0
                    ? "Best Recommendation"
                    : index <= 2
                        ? "Good Alternative"
                        : "Lower Priority"
        })

        res.json({
            recommendation_basis:
                "Fuel availability, waiting time, distance and active pumps",

            demo_data: true,

            weights: {
                fuel_availability: "40%",
                waiting_time: "30%",
                distance: "20%",
                active_pump_ratio: "10%"
            },

            stations: recommendations
        })

    } catch (error) {

        console.error("Recommendation error:", error)

        res.status(500).json({
            error: "Failed to generate recommendations"
        })
    }
})

// --------------------------------------
// START SERVER
// --------------------------------------

app.listen(PORT, () => {
    console.log(
        `FuelFlow backend running on port ${PORT}`
    )
})
