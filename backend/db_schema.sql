
-- ==========================================
-- FUELFLOW AI - DATABASE SCHEMA
-- Database: fuelflow_db
-- PostgreSQL
-- ==========================================

-- STEP 1: Create database
CREATE DATABASE fuelflow_db;

-- IMPORTANT:
-- Connect to fuelflow_db in pgAdmin / Query Tool
-- before executing the remaining SQL.

-- ==========================================
-- STEP 2: USERS TABLE
-- ==========================================

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR NOT NULL,
    email VARCHAR NOT NULL UNIQUE,
    password VARCHAR NOT NULL,
    role VARCHAR NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT users_role_check
    CHECK (role IN ('customer', 'operator', 'admin'))
);

-- ==========================================
-- STEP 3: STATIONS TABLE
-- ==========================================

CREATE TABLE stations (
    id SERIAL PRIMARY KEY,
    name VARCHAR NOT NULL,
    address TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    total_pumps INTEGER DEFAULT 0,
    active_pumps INTEGER DEFAULT 0,
    fuel_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    operator_id INTEGER REFERENCES users(id)
);

-- ==========================================
-- STEP 4: BOOKINGS TABLE
-- ==========================================

CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    station_id INTEGER NOT NULL REFERENCES stations(id),
    booking_status VARCHAR DEFAULT 'pending',
    booking_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT bookings_booking_status_check
    CHECK (
        booking_status IN (
            'pending',
            'confirmed',
            'cancelled',
            'completed'
        )
    )
);

-- ==========================================
-- STEP 5: QUEUE DATA TABLE
-- ==========================================

CREATE TABLE queue_data (
    id SERIAL PRIMARY KEY,
    station_id INTEGER UNIQUE REFERENCES stations(id),
    vehicle_count INTEGER DEFAULT 0,
    estimated_wait_minutes INTEGER DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- STEP 6: VERIFY TABLES
-- ==========================================

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- Expected tables:
-- bookings
-- queue_data
-- stations
-- users
