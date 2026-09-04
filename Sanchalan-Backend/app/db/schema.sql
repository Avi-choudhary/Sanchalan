-- Table 1: Locations (gates, canteens, parking lots)
CREATE TABLE locations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    geom GEOMETRY(Point, 4326),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Table 2: Live weather log
CREATE TABLE live_weather_log (
    id SERIAL PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT NOW(),
    temperature_c FLOAT,
    humidity_percent INTEGER,
    weather_condition VARCHAR(50),
    description VARCHAR(200)
);

-- Table 3: Sensor readings (Role 1's hardware writes here)
CREATE TABLE sensor_readings (
    id SERIAL PRIMARY KEY,
    location_id INTEGER REFERENCES locations(id),
    people_count INTEGER,
    recorded_at TIMESTAMP DEFAULT NOW()
);

-- Indexes (make searches fast)
CREATE INDEX idx_locations_geom ON locations USING GIST(geom);
CREATE INDEX idx_weather_timestamp ON live_weather_log (timestamp DESC);

-- Table 4: Zones (polygons with capacity and metrics)
CREATE TABLE zones (
    id SERIAL PRIMARY KEY,
    zone_id VARCHAR(20) UNIQUE NOT NULL,
    zone_name VARCHAR(100) NOT NULL,
    zone_type VARCHAR(50) NOT NULL,
    geom GEOMETRY(Polygon, 4326),
    area_m2 FLOAT,
    capacity INTEGER,
    weight FLOAT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_zones_geom ON zones USING GIST(geom);