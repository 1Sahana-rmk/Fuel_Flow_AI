
-- =====================================
-- FUELFLOW AI - SAMPLE / DUMMY DATA
-- =====================================

-- 1. USERS
-- Demo-only passwords must be securely
-- generated as bcrypt hashes by the backend.

INSERT INTO users (name, email, password, role)
VALUES
('Demo Admin', 'admin@fuelflow.demo', '<BCRYPT_HASH_1>', 'admin'),
('Demo Operator', 'operator@fuelflow.demo', '<BCRYPT_HASH_2>', 'operator'),
('Demo Customer', 'customer@fuelflow.demo', '<BCRYPT_HASH_3>', 'customer');

-- 2. STATIONS

INSERT INTO stations
(name, address, latitude, longitude,
 total_pumps, active_pumps, fuel_available, operator_id)
VALUES
('FuelFlow Demo Station',
 'Madurai Main Road, Tamil Nadu',
 9.9252, 78.1198, 6, 4, TRUE, 2),

('Green Fuel Station',
 'Anna Nagar, Madurai, Tamil Nadu',
 9.9195, 78.1310, 8, 6, TRUE, 2),

('Highway Fuel Point',
 'NH 44, Madurai, Tamil Nadu',
 9.9500, 78.1000, 5, 2, FALSE, 2);

-- 3. BOOKINGS

INSERT INTO bookings
(user_id, station_id, booking_status)
VALUES
(3, 1, 'confirmed'),
(3, 2, 'pending'),
(3, 3, 'cancelled');

-- 4. QUEUE DATA

INSERT INTO queue_data
(station_id, vehicle_count, estimated_wait_minutes)
VALUES
(1, 5, 10),
(2, 2, 5),
(3, 12, 25);

-- 5. VERIFY DATA

SELECT * FROM users;
SELECT * FROM stations;
SELECT * FROM bookings;
SELECT * FROM queue_data;
