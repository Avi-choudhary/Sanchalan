"""GIS Spatial Data Processing & Geometry Engine."""

import json
import logging
import os
from pathlib import Path
from typing import List, Dict, Any, Optional

from app.config import DATA_DIR
from app.db.session import get_db_connection

logger = logging.getLogger(__name__)


def load_geojson_file(filename: str) -> Dict[str, Any]:
    """Loads a GeoJSON file from the data directory with error handling."""
    file_path = DATA_DIR / filename
    if not file_path.exists():
        logger.warning(f"GeoJSON file not found at {file_path}")
        return {"type": "FeatureCollection", "features": []}

    try:
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        logger.error(f"Error loading GeoJSON file {file_path}: {e}")
        return {"type": "FeatureCollection", "features": []}


def get_campus_locations() -> List[Dict[str, Any]]:
    """
    Fetches campus locations (gates, canteens, parking lots, halls).
    Queries PostgreSQL/PostGIS if available, otherwise falls back to GeoJSON data.
    """
    conn = get_db_connection()
    if conn:
        try:
            from sqlalchemy import text
            with conn:
                result = conn.execute(text(
                    "SELECT id, name, type, ST_X(geom) as lon, ST_Y(geom) as lat FROM locations"
                ))
                rows = [dict(r._mapping) for r in result]
                if rows:
                    return rows
        except Exception as e:
            logger.warning(f"Database query failed for locations: {e}. Falling back to GeoJSON.")

    # Fallback to campus_locations.geojson
    geojson = load_geojson_file("campus_locations.geojson")
    locations = []
    for idx, feature in enumerate(geojson.get("features", [])):
        props = feature.get("properties", {})
        geom = feature.get("geometry", {})
        coords = geom.get("coordinates", [0.0, 0.0])
        locations.append({
            "id": idx + 1,
            "name": props.get("name", "Unknown"),
            "type": props.get("type", "general"),
            "lon": coords[0] if len(coords) > 0 else props.get("lon", 0.0),
            "lat": coords[1] if len(coords) > 1 else props.get("lat", 0.0),
        })
    return locations


def get_campus_zones() -> List[Dict[str, Any]]:
    """
    Fetches digitized campus zones with polygon geometries, geodesic areas, and capacities.
    Queries PostGIS if available, otherwise extracts directly from zone_polygons.geojson.
    """
    conn = get_db_connection()
    if conn:
        try:
            from sqlalchemy import text
            with conn:
                result = conn.execute(text(
                    """
                    SELECT
                        zone_id,
                        zone_name,
                        zone_type,
                        area_m2,
                        weight,
                        ST_AsGeoJSON(geom) AS geometry,
                        capacity
                    FROM zones
                    ORDER BY zone_id
                    """
                ))
                zones = []
                for row in result:
                    mapping = dict(row._mapping)
                    if mapping.get("geometry") and isinstance(mapping["geometry"], str):
                        mapping["geometry"] = json.loads(mapping["geometry"])
                    zones.append(mapping)
                if zones:
                    return zones
        except Exception as e:
            logger.warning(f"Database query failed for zones: {e}. Falling back to GeoJSON.")

    # Fallback: parse zone_polygons.geojson & simulation_input.json
    geojson = load_geojson_file("zone_polygons.geojson")
    sim_input = load_geojson_file("simulation_input.json")
    
    # Create lookup for simulation parameters (capacity, weight)
    sim_lookup = {}
    if isinstance(sim_input, dict) and "gis" in sim_input:
        for z in sim_input["gis"].get("zones", []):
            sim_lookup[z.get("zone_id")] = z

    zones = []
    for feature in geojson.get("features", []):
        props = feature.get("properties", {})
        zid = props.get("zone_id")
        sim_data = sim_lookup.get(zid, {})

        area = sim_data.get("area_m2") or props.get("area_m2", 1500.0)
        capacity = sim_data.get("max_capacity") or props.get("capacity", int(area * 1.5))
        weight = sim_data.get("weight") or props.get("weight", 0.1)

        zones.append({
            "zone_id": zid,
            "zone_name": props.get("zone_name") or sim_data.get("name", zid),
            "zone_type": props.get("zone_type") or sim_data.get("zone_type", "VENUE_GROUND"),
            "area_m2": round(area, 2),
            "capacity": capacity,
            "weight": weight,
            "geometry": feature.get("geometry"),
        })
    return zones


def get_campus_boundaries() -> Dict[str, Any]:
    """Returns the full campus spatial GeoJSON boundary collection."""
    data = load_geojson_file("campus.geojson")
    if not data.get("features"):
        data = load_geojson_file("zone_polygons.geojson")
    return data


def get_simulation_template() -> Dict[str, Any]:
    """Returns the reference baseline simulation input template."""
    sim_data = load_geojson_file("simulation_input.json")
    if sim_data and "event" in sim_data:
        return sim_data

    # Dynamic fallback template
    return {
        "event": {
            "registered_count": 10000,
            "vip_weight": 1.0,
            "event_category": "festival",
            "day_of_week": 6,
            "weather_score": 0.9,
            "event_duration_hours": 4.0,
            "arrival_window_minutes": 60.0
        },
        "gis": {
            "zones": get_campus_zones(),
            "gates": [
                {"gate_id": "G1", "name": "Main Entrance (Gate 1)", "width_m": 6.0, "is_active": True},
                {"gate_id": "G2", "name": "Gate 2", "width_m": 4.5, "is_active": True}
            ],
            "corridors": []
        }
    }
