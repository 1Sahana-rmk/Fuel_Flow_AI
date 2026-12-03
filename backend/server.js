require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");
const pool = require("./config/db");

const authRoutes = require("./authRoutes");
const bookingRoutes = require("./bookingRoutes");

const { authenticateToken } = require("./authMiddleware");
const authorizeRoles = require("./roleMiddleware");

const app = express();

// --------------------
// MIDDLEWARE
// --------------------

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json());

// --------------------
// AUTHENTICATION ROUTES
// --------------------

app.use("/api/auth", authRoutes);

// --------------------
// BOOKING ROUTES
// --------------------

app.use("/api/bookings", bookingRoutes);

// --------------------
// CUSTOMER DASHBOARD
// --------------------

app.get(
    "/api/customer/dashboard",
    authenticateToken,
    authorizeRoles("customer"),
    (req, res) => {
        res.json({
            success: true,
            message: "Customer dashboard",
            user: req.user
        });
    }
);

// --------------------
// OPERATOR DASHBOARD
// --------------------

app.get(
    "/api/operator/dashboard",
    authenticateToken,
    authorizeRoles("operator"),
    (req, res) => {
        res.json({
            success: true,
            message: "Operator dashboard",
            user: req.user
        });
    }
);

// --------------------
// OPERATOR STATIONS
// --------------------

app.get(
    "/api/operator/stations",
    authenticateToken,
    authorizeRoles("operator"),
    async (req, res) => {
        try {
            const result = await pool.query(
    `SELECT * FROM stations
     WHERE operator_id = $1
     ORDER BY id ASC`,
    [req.user.id]
);

            res.json({
                success: true,
                count: result.rows.length,
                stations: result.rows
            });
        } catch (error) {
            console.error("Operator stations error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch stations"
            });
        }
    }
);

// --------------------
// OPERATOR QUEUE
// --------------------

app.get(
    "/api/operator/queue",
    authenticateToken,
    authorizeRoles("operator"),
    async (req, res) => {
        try {
            const result = await pool.query(
    `SELECT
        q.id,
        q.station_id,
        s.name AS station_name,
        q.vehicle_count,
        q.estimated_wait_minutes
     FROM queue_data q
     JOIN stations s ON q.station_id = s.id
     WHERE s.operator_id = $1
     ORDER BY q.id ASC`,
    [req.user.id]
);

            res.json({
                success: true,
                count: result.rows.length,
                queue: result.rows
            });
        } catch (error) {
            console.error("Operator queue error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch queue"
            });
        }
    }
);

// --------------------
// OPERATOR QUEUE UPDATE
// --------------------

app.patch(
    "/api/operator/queue/:stationId",
    authenticateToken,
    authorizeRoles("operator"),
    async (req, res) => {
        try {
            const stationId = Number(req.params.stationId);
            const vehicleCount = req.body.vehicle_count;

            if (!Number.isInteger(stationId) || stationId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid station ID"
                });
            }

            if (!Number.isInteger(vehicleCount) || vehicleCount < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Vehicle count must be a non-negative whole number"
                });
            }

            const result = await pool.query(
                `INSERT INTO queue_data
                    (station_id, vehicle_count, updated_at)
                 SELECT id, $2, CURRENT_TIMESTAMP
                 FROM stations
                 WHERE id = $1 AND operator_id = $3
                 ON CONFLICT (station_id)
                 DO UPDATE SET
                    vehicle_count = EXCLUDED.vehicle_count,
                    updated_at = CURRENT_TIMESTAMP
                 RETURNING *`,
                [stationId, vehicleCount, req.user.id]
            );

            if (result.rowCount === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Station not found or not assigned to you"
                });
            }

            res.json({
                success: true,
                message: "Queue updated successfully",
                queue: result.rows[0]
            });

        } catch (error) {
            console.error("Operator queue update error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to update queue"
            });
        }
    }
);


// --------------------
// ADMIN DASHBOARD
// --------------------

app.get(
    "/api/admin/dashboard",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const users = await pool.query(
                "SELECT COUNT(*) FROM users"
            );

            const stations = await pool.query(
                "SELECT COUNT(*) FROM stations"
            );

            const queues = await pool.query(
                "SELECT COUNT(*) FROM queue_data"
            );

            res.json({
                success: true,
                total_users: Number(users.rows[0].count),
                total_stations: Number(stations.rows[0].count),
                total_queue_records: Number(queues.rows[0].count)
            });
        } catch (error) {
            console.error("Admin dashboard error:", error);

            res.status(500).json({
                success: false,
                message: "Admin dashboard failed"
            });
        }
    }
);

// --------------------
// ADMIN USERS
// --------------------

app.get(
    "/api/admin/users",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT id, name, email, role
                 FROM users
                 ORDER BY id ASC`
            );

            res.json({
                success: true,
                count: result.rows.length,
                users: result.rows
            });
        } catch (error) {
            console.error("Admin users error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch users"
            });
        }
    }
);

// --------------------
// ADMIN STATIONS
// --------------------

app.get(
    "/api/admin/stations",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const result = await pool.query(
                "SELECT * FROM stations ORDER BY id ASC"
            );

            res.json({
                success: true,
                count: result.rows.length,
                stations: result.rows
            });
        } catch (error) {
            console.error("Admin stations error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch stations"
            });
        }
    }
);

// --------------------
// ADMIN QUEUE
// --------------------

app.get(
    "/api/admin/queue",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT
                    q.id,
                    q.station_id,
                    s.name AS station_name,
                    q.vehicle_count,
                    q.estimated_wait_minutes
                 FROM queue_data q
                 JOIN stations s ON q.station_id = s.id
                 ORDER BY q.id ASC`
            );

            res.json({
                success: true,
                count: result.rows.length,
                queue: result.rows
            });
        } catch (error) {
            console.error("Admin queue error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch admin queue"
            });
        }
    }
);

// --------------------
// ADMIN BOOKINGS
// --------------------

app.get(
    "/api/admin/bookings",
    authenticateToken,
    authorizeRoles("admin"),
    async (req, res) => {
        try {
            const result = await pool.query(
                `SELECT
                    b.id,
                    b.user_id,
                    u.name AS customer_name,
                    u.email AS customer_email,
                    b.station_id,
                    s.name AS station_name,
                    b.booking_status,
                    b.booking_time,
                    b.created_at
                 FROM bookings b
                 JOIN users u ON b.user_id = u.id
                 JOIN stations s ON b.station_id = s.id
                 ORDER BY b.created_at DESC`
            );

            res.json({
                success: true,
                count: result.rows.length,
                bookings: result.rows
            });
        } catch (error) {
            console.error("Admin bookings error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch bookings"
            });
        }
    }
);

// --------------------
// HEALTH CHECK
// --------------------

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "FuelFlow AI Backend is running"
    });
});

// --------------------
// DATABASE TEST
// --------------------

app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            success: true,
            database_time: result.rows[0].now
        });
    } catch (error) {
        console.error("Database test error:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// --------------------
// ALL DATABASE STATIONS
// --------------------

app.get("/api/stations", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM stations ORDER BY id ASC"
        );

        res.json({
            success: true,
            count: result.rows.length,
            stations: result.rows
        });
    } catch (error) {
        console.error("Stations error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch stations"
        });
    }
});

// --------------------
// REAL STATIONS - OPENSTREETMAP
// Frontend expects an ARRAY
// --------------------

app.get("/api/real-stations", async (req, res) => {
    try {
        const { lat, lon } = req.query;

        if (
            lat === undefined ||
            lon === undefined ||
            !Number.isFinite(Number(lat)) ||
            !Number.isFinite(Number(lon))
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid latitude and longitude are required"
            });
        }

        const latitude = Number(lat);
        const longitude = Number(lon);

        if (
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid coordinates"
            });
        }

        const query = `
            [out:json];
            node["amenity"="fuel"](around:5000,${latitude},${longitude});
            out body;
        `;

        const response = await axios.post(
            "https://overpass-api.de/api/interpreter",
            query,
            {
                headers: {
                    "Content-Type": "text/plain"
                },
                timeout: 20000
            }
        );

        const stations = (response.data.elements || []).map((item) => ({
            id: item.id,
            name: item.tags?.name || "Fuel Station",
            address:
                item.tags?.["addr:full"] ||
                item.tags?.["addr:street"] ||
                "Address unavailable",
            latitude: item.lat,
            longitude: item.lon,

            // Live queue/pump data is not supplied by OpenStreetMap.
            vehicle_count: null,
            estimated_wait_minutes: null,
            active_pumps: null,
            total_pumps: null
        }));

        // Important: frontend uses setRealStations(data)
        // and realStations.map(), so return the array directly.
        res.json(stations);

    } catch (error) {
        console.error("Real station error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch real stations"
        });
    }
});

// --------------------
// 404 HANDLER
// --------------------

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// --------------------
// GLOBAL ERROR HANDLER
// --------------------

app.use((error, req, res, next) => {
    console.error("Server error:", error);

    if (res.headersSent) {
        return next(error);
    }

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// --------------------
// SERVER START
// --------------------

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    const server = app.listen(PORT, () => {
        console.log(`FuelFlow AI Backend running on port ${PORT}`);
    });

    process.on("SIGINT", () => {
        server.close(() => {
            console.log("Server closed");
            process.exit(0);
        });
    });
}

module.exports = app;