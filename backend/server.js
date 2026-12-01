
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");
const pool = require("./config/db");

const authRoutes = require("./authRoutes");
const { authenticateToken } = require("./authMiddleware");
const authorizeRoles = require("./roleMiddleware");

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "10kb" }));

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

app.use("/api/auth", authRoutes);

// ==========================================
// PROTECTED PROFILE API
// GET /api/auth/profile
// ==========================================

app.get(
    "/api/auth/profile",
    authenticateToken,
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT id, name, email, role
                 FROM users
                 WHERE id = $1`,
                [req.user.id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Profile fetched successfully",
                user: result.rows[0]
            });

        } catch (error) {
            console.error("Profile error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Server error"
            });
        }
    }
);

// ==========================================
// CUSTOMER DASHBOARD
// GET /api/customer/dashboard
// ==========================================

app.get(
    "/api/customer/dashboard",
    authenticateToken,
    authorizeRoles("customer"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Customer access granted",
            user: req.user
        });
    }
);

// ==========================================
// OPERATOR DASHBOARD
// GET /api/operator/dashboard
// ==========================================

app.get(
    "/api/operator/dashboard",
    authenticateToken,
    authorizeRoles("operator"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Operator access granted",
            user: req.user
        });
    }
);

// ==========================================
// OPERATOR STATIONS API
// GET /api/operator/stations
// ==========================================

app.get(
    "/api/operator/stations",
    authenticateToken,
    authorizeRoles("operator"),
    async (req, res) => {
        try {
            const result = await pool.query(`
                SELECT
                    s.id,
                    s.name,
                    s.address,
                    s.total_pumps,
                    s.active_pumps,
                    s.fuel_available,
                    q.vehicle_count,
                    q.estimated_wait_minutes
                FROM stations s
                LEFT JOIN queue_data q
                    ON s.id = q.station_id
                ORDER BY s.id ASC
            `);

            return res.status(200).json({
                success: true,
                count: result.rows.length,
                stations: result.rows
            });

        } catch (error) {
            console.error("Operator stations error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch operator station data"
            });
        }
    }
);

// ==========================================
// OPERATOR QUEUE API
// GET /api/operator/queue
// ==========================================

app.get(
    "/api/operator/queue",
    authenticateToken,
    authorizeRoles("operator"),
    async (req, res) => {
        try {
            const result = await pool.query(`
                SELECT
                    q.id,
                    q.station_id,
                    s.name AS station_name,
                    q.vehicle_count,
                    q.estimated_wait_minutes
                FROM queue_data q
                JOIN stations s
                    ON q.station_id = s.id
                ORDER BY q.id ASC
            `);

            return res.status(200).json({
                success: true,
                count: result.rows.length,
                queue: result.rows
            });

        } catch (error) {
            console.error("Operator queue error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch queue data"
            });
        }
    }
);

// ==========================================
// ADMIN DASHBOARD
// GET /api/admin/dashboard
// ==========================================

app.get(
    "/api/admin/dashboard",
    authenticateToken,
    authorizeRoles("admin"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Admin access granted",
            user: req.user
        });
    }
);

// ==========================================
// ADMIN USERS API
// GET /api/admin/users
// ==========================================

app.get(
    "/api/admin/users",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const result = await pool.query(`
                SELECT id, name, email, role
                FROM users
                ORDER BY id ASC
            `);

            return res.status(200).json({
                success: true,
                count: result.rows.length,
                users: result.rows
            });

        } catch (error) {
            console.error("Admin users error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch users"
            });
        }
    }
);

// ==========================================
// ADMIN STATIONS API
// GET /api/admin/stations
// ==========================================

app.get(
    "/api/admin/stations",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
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
                ORDER BY s.id ASC
            `);

            return res.status(200).json({
                success: true,
                count: result.rows.length,
                stations: result.rows
            });

        } catch (error) {
            console.error("Admin stations error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Failed to fetch stations"
            });
        }
    }
);

// ==========================================
// HEALTH CHECK API
// GET /api/health
// ==========================================

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "FuelFlow backend is running"
    });
});

// ==========================================
// DATABASE TEST API
// GET /api/db-test
// ==========================================

app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.status(200).json({
            success: true,
            status: "Database connected",
            time: result.rows[0].now
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            success: false,
            error: "Database connection failed"
        });
    }
});

// ==========================================
// GET STATIONS FROM POSTGRESQL
// GET /api/stations
// ==========================================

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
            ORDER BY s.id ASC
        `);

        res.status(200).json({
            success: true,
            count: result.rows.length,
            stations: result.rows
        });

    } catch (error) {
        console.error("Station fetch error:", error.message);

        res.status(500).json({
            success: false,
            error: "Failed to fetch station data"
        });
    }
});

// ==========================================
// REAL FUEL STATIONS FROM OPENSTREETMAP
// GET /api/real-stations?lat=9.9252&lon=78.1198
// ==========================================

app.get("/api/real-stations", async (req, res) => {
    try {
        const { lat, lon } = req.query;

        if (lat === undefined || lon === undefined) {
            return res.status(400).json({
                success: false,
                error: "Latitude and longitude are required"
            });
        }

        const latitude = Number(lat);
        const longitude = Number(lon);

        if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            return res.status(400).json({
                success: false,
                error: "Invalid latitude or longitude"
            });
        }

        const radius = 2000;

        const query = `
            [out:json][timeout:50];
            (
                nwr["amenity"="fuel"]
                (around:${radius},${latitude},${longitude});
            );
            out center tags;
        `;

        const response = await axios.post(
            "https://overpass-api.de/api/interpreter",
            `data=${encodeURIComponent(query)}`,
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    "User-Agent": "FuelFlow-AI/1.0"
                },
                timeout: 60000
            }
        );

        const elements = response.data.elements || [];

        const stations = elements
            .map((station) => {
                const stationLatitude =
                    station.lat ?? station.center?.lat;

                const stationLongitude =
                    station.lon ?? station.center?.lon;

                if (
                    !Number.isFinite(stationLatitude) ||
                    !Number.isFinite(stationLongitude)
                ) {
                    return null;
                }

                return {
                    osm_id: station.id,
                    name:
                        station.tags?.name ||
                        station.tags?.brand ||
                        "Fuel Station",
                    brand: station.tags?.brand || null,
                    latitude: stationLatitude,
                    longitude: stationLongitude,
                    address:
                        station.tags?.["addr:street"] || "",
                    city:
                        station.tags?.["addr:city"] || ""
                };
            })
            .filter(Boolean);

        return res.status(200).json({
            success: true,
            count: stations.length,
            stations
        });

    } catch (error) {
        console.error(
            "OpenStreetMap error:",
            error.response?.status || error.message
        );

        return res.status(502).json({
            success: false,
            error: "Unable to fetch real fuel stations. Please try again later."
        });
    }
});

// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: "API route not found"
    });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
    console.error("Server error:", err.message);

    if (res.headersSent) {
        return next(err);
    }

    res.status(err.status || 500).json({
        success: false,
        error: "Internal server error"
    });
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("FuelFlow AI Backend Started");
    console.log(`Port: ${PORT}`);
    console.log("--------------------------------");
});

server.on("error", (error) => {
    console.error("Server startup error:", error.message);
});

// ==========================================
// GRACEFUL SHUTDOWN
// ==========================================

process.on("SIGINT", async () => {
    console.log("Shutting down FuelFlow backend...");

    server.close(async () => {
        try {
            await pool.end();
            console.log("Database connection closed");
        } catch (error) {
            console.error(error.message);
        }

        process.exit(0);
    });
});

module.exports = app;
