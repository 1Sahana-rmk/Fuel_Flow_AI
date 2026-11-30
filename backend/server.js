const express = require("express")
const cors = require("cors")
const pool = require("./config/db")
const axios = require("axios")

const app = express()

app.use(cors())
app.use(express.json())

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "FuelFlow backend is running"
    })
})

// Database test
app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()")

        res.json({
            status: "Database connected",
            time: result.rows[0].now
        })
    } catch (error) {
        console.error(error)

        res.status(500).json({
            status: "Database connection failed"
        })
    }
})

// Get stations from PostgreSQL
app.get("/api/stations", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                s.id,
                s.name,
                s.address,
                s.latitude,
                s.longitude,
                s.total_pumps,
                s.active_pumps,
                s.fuel_available,
                q.vehicle_count,
                q.estimated_wait_minutes
            FROM stations s
            LEFT JOIN queue_data q
                ON s.id = q.station_id
        `)

        res.json(result.rows)
   } catch (error) {
    console.error("Database error:", error)

    res.status(500).json({
        error: "Failed to fetch station data"
    })
}
})

// Get REAL fuel stations from OpenStreetMap
app.get("/api/real-stations", async (req, res) => {
    try {
        const { lat, lon } = req.query

        if (!lat || !lon) {
            return res.status(400).json({
                error: "Latitude and longitude are required"
            })
        }

        const radius = 2000

        const query = `
            [out:json];
            (
                nwr["amenity"="fuel"](around:${radius},${lat},${lon});
            );
            out center tags;
        `

        const response = await axios.post(
            "https://overpass-api.de/api/interpreter",
    `data=${encodeURIComponent(query)}`,
    {
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": "FuelFlow-AI/1.0 (student project)",
            "Referer": "http://localhost:5173/"
        },
        timeout: 30000
    }
)

        const stations = response.data.elements.map((station) => {

            const latitude =
                station.lat ?? station.center?.lat

            const longitude =
                station.lon ?? station.center?.lon

            return {
                osm_id: station.id,

                name:
                    station.tags?.name ||
                    station.tags?.brand ||
                    "Fuel Station",

                brand:
                    station.tags?.brand || null,

                latitude,
                longitude,

                address:
                    station.tags?.["addr:street"] || "",

                city:
                    station.tags?.["addr:city"] || ""
            }
        })

        res.json(stations)

    } catch (error) {
        console.error("OSM error:", error)

        res.status(500).json({
            error: "Failed to fetch real fuel stations"
        })
    }
})

// Start server
const PORT = 5000

app.listen(PORT, () => {
    console.log(`FuelFlow backend running on port ${PORT}`)
})