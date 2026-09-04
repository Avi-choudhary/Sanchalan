"""Geospatial GIS data endpoints (locations, zones, boundaries, simulation templates)."""

from typing import List, Dict, Any
from fastapi import APIRouter

from app.schemas.gis import LocationPoint, ZoneMetric
from app.core.gis_engine import (
    get_campus_locations,
    get_campus_zones,
    get_campus_boundaries,
    get_simulation_template,
)

router = APIRouter()


@router.get("/locations", response_model=List[LocationPoint], summary="Get Campus Point Locations")
async def get_locations() -> List[LocationPoint]:
    """Returns all mapped campus locations (gates, canteens, parking lots, halls)."""
    return get_campus_locations()


@router.get("/zones", response_model=List[ZoneMetric], summary="Get Campus Event Zones")
async def get_zones() -> List[ZoneMetric]:
    """Returns all campus zones with geodesic areas, crowd capacities, weights, and polygon geometry."""
    return get_campus_zones()


@router.get("/boundaries", summary="Get Campus GeoJSON Boundary Collection")
async def get_boundaries() -> Dict[str, Any]:
    """Returns the full campus spatial GeoJSON boundary collection."""
    return get_campus_boundaries()


@router.get("/simulation-input", summary="Get Default Simulation Input Template")
async def get_simulation_input() -> Dict[str, Any]:
    """Returns precomputed baseline simulation parameters and campus spatial zones."""
    return get_simulation_template()
