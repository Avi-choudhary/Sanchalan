import os
import sys
import json
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

load_dotenv()

# Build the database connection string from your .env values
DB_URL = (
    f"postgresql://{os.getenv('DB_USER')}:{os.getenv('DB_PASSWORD')}"
    f"@{os.getenv('DB_HOST')}:{os.getenv('DB_PORT')}/{os.getenv('DB_NAME')}"
)
engine = create_engine(DB_URL)

# Standard published crowd/occupancy density figures (Fruin levels of service / UK Purple Guide / Parking standards)
# Values represent maximum safe/expected occupants or vehicle slots per square meter.
DENSITY_FACTORS = {
    "event_ground": 2.0,
    "food_area": 1.0,
    "seating": 0.7,
    "venue": 1.5,
    "parking": 0.04,  # Standard parking lot capacity: ~1 vehicle slot per 25 m² (including drive aisles)
    "default": 1.0,
}

def compute_and_load_zones():
    print("--- Computing Zone Metrics & Loading into PostgreSQL ---")

    # Generate path to your GeoJSON file
    script_dir = os.path.dirname(os.path.abspath(__file__))
    file_path = os.path.join(script_dir, "..", "data", "processed", "zone_polygons.geojson")

    # If the file does not exist, fail with a clear, helpful message
    if not os.path.exists(file_path):
        print(f"[ERROR] Zone polygons file not found at: {file_path}")
        print("Please digitize the zone polygons in QGIS and save the GeoJSON file to 'data/processed/zone_polygons.geojson' before running this script.")
        sys.exit(1)

    with open(file_path, "r", encoding="utf-8") as f:
        geojson_data = json.load(f)

    features = geojson_data.get("features", [])
    if not features:
        print("[ERROR] No features found in 'zone_polygons.geojson'.")
        sys.exit(1)

    print(f"Found {len(features)} zone feature(s) in GeoJSON. Processing...")

    upsert_sql = text("""
        INSERT INTO zones (zone_id, zone_name, zone_type, geom, area_m2, capacity, weight)
        VALUES (
            :zone_id,
            :zone_name,
            :zone_type,
            ST_SetSRID(ST_GeomFromGeoJSON(:geom_json), 4326),
            :area_m2,
            :capacity,
            :weight
        )
        ON CONFLICT (zone_id) DO UPDATE SET
            zone_name = EXCLUDED.zone_name,
            zone_type = EXCLUDED.zone_type,
            geom = EXCLUDED.geom,
            area_m2 = EXCLUDED.area_m2,
            capacity = EXCLUDED.capacity,
            weight = EXCLUDED.weight;
    """)

    area_query = text("""
        SELECT ST_Area(ST_SetSRID(ST_GeomFromGeoJSON(:geom_json), 4326)::geography) AS area_m2
    """)

    with engine.begin() as conn:
        for feature in features:
            props = feature.get("properties", {})
            geom = feature.get("geometry")

            zone_id = props.get("zone_id")
            zone_name = props.get("zone_name")
            zone_type = props.get("zone_type")

            if not zone_id or not zone_name or not zone_type:
                print(f"[WARNING] Skipping feature missing required properties (zone_id, zone_name, zone_type): {props}")
                continue

            if not geom:
                print(f"[WARNING] Skipping feature '{zone_id}' with missing geometry.")
                continue

            geom_json = json.dumps(geom)

            # Compute geodesic area (m2) via PostGIS
            area_res = conn.execute(area_query, {"geom_json": geom_json}).scalar()
            area_m2 = float(area_res) if area_res is not None else 0.0

            # Compute safe crowd capacity based on Fruin/Purple Guide density factor
            density = DENSITY_FACTORS.get(zone_type, DENSITY_FACTORS["default"])
            capacity = int(round(area_m2 * density))

            # weight is left as NULL / unset - this field is populated separately by a teammate's ML model, not computed here.
            weight = None

            conn.execute(upsert_sql, {
                "zone_id": zone_id,
                "zone_name": zone_name,
                "zone_type": zone_type,
                "geom_json": geom_json,
                "area_m2": area_m2,
                "capacity": capacity,
                "weight": weight
            })

            print(f"  * Zone '{zone_id}' ({zone_name}, type: {zone_type}): Area = {area_m2:.2f} m², Capacity = {capacity}")

    print(f"[SUCCESS] Successfully loaded and computed metrics for {len(features)} zones.")

if __name__ == "__main__":
    compute_and_load_zones()
