-- FuelFlow AI: CV Observations Table

CREATE TABLE IF NOT EXISTS cv_observations (
    id SERIAL PRIMARY KEY,

    station_id INTEGER NOT NULL
        REFERENCES stations(id),

    vehicle_count INTEGER NOT NULL
        CHECK (vehicle_count >= 0),

    stationary_count INTEGER NOT NULL
    CHECK (
        stationary_count >= 0
        AND stationary_count <= vehicle_count
    ),
    captured_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP);

-- Index for retrieving recent observations by station
CREATE INDEX IF NOT EXISTS idx_cv_observations_station_time
ON cv_observations (station_id, captured_at DESC);