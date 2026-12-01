
const express = require("express");
const router = express.Router();

const pool = require("./config/db");
const { authenticateToken } = require("./authMiddleware");
const authorizeRoles = require("./roleMiddleware");

// =====================================
// 1. CUSTOMER - CREATE BOOKING
// =====================================

router.post(
    "/",
    authenticateToken,
    authorizeRoles("customer"),
    async (req, res) => {
        try {
            const userId = req.user.id;
            const { station_id } = req.body;

            if (
                !station_id ||
                !Number.isInteger(Number(station_id))
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Valid station ID is required"
                });
            }

            const station = await pool.query(
                "SELECT id FROM stations WHERE id = $1",
                [station_id]
            );

            if (station.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Station not found"
                });
            }

            const result = await pool.query(
                `INSERT INTO bookings
                (user_id, station_id, booking_status)
                VALUES ($1, $2, 'pending')
                RETURNING *`,
                [userId, station_id]
            );

            res.status(201).json({
                success: true,
                message: "Booking created successfully",
                booking: result.rows[0]
            });

        } catch (error) {
            console.error("Create booking error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to create booking"
            });
        }
    }
);

// =====================================
// 2. CUSTOMER - VIEW OWN BOOKINGS
// =====================================

router.get(
    "/",
    authenticateToken,
    authorizeRoles("customer"),
    async (req, res) => {
        try {
            const userId = req.user.id;

            const result = await pool.query(
                `SELECT
                    b.*,
                    s.name AS station_name
                 FROM bookings b
                 JOIN stations s ON b.station_id = s.id
                 WHERE b.user_id = $1
                 ORDER BY b.created_at DESC`,
                [userId]
            );

            res.json({
                success: true,
                count: result.rows.length,
                bookings: result.rows
            });

        } catch (error) {
            console.error("Customer bookings error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch bookings"
            });
        }
    }
);

// =====================================
// 3. CUSTOMER - CANCEL BOOKING
// =====================================

router.patch(
    "/:id/cancel",
    authenticateToken,
    authorizeRoles("customer"),
    async (req, res) => {
        try {
            const userId = req.user.id;
            const bookingId = Number(req.params.id);

            if (
                !Number.isInteger(bookingId) ||
                bookingId <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid booking ID"
                });
            }

            const result = await pool.query(
                `UPDATE bookings
                 SET booking_status = 'cancelled'
                 WHERE id = $1
                 AND user_id = $2
                 AND booking_status IN ('pending', 'confirmed')
                 RETURNING *`,
                [bookingId, userId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Booking not found or cannot be cancelled"
                });
            }

            res.json({
                success: true,
                message: "Booking cancelled successfully",
                booking: result.rows[0]
            });

        } catch (error) {
            console.error("Cancel booking error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to cancel booking"
            });
        }
    }
);

// =====================================
// 4. OPERATOR - VIEW STATION BOOKINGS
// =====================================

router.get(
    "/operator",
    authenticateToken,
    authorizeRoles("operator"),
    async (req, res) => {
        try {
            const operatorId = req.user.id;

            const result = await pool.query(
                `SELECT
                    b.id AS booking_id,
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
                 WHERE s.operator_id = $1
                 ORDER BY b.created_at DESC`,
                [operatorId]
            );

            res.json({
                success: true,
                count: result.rows.length,
                bookings: result.rows
            });

        } catch (error) {
            console.error("Operator bookings error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch operator bookings"
            });
        }
    }
);

module.exports = router;
