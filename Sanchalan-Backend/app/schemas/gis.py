"""GIS and Spatial Pydantic schemas."""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class LocationPoint(BaseModel):
    id: Optional[int] = None
    name: str
    type: str
    lat: float
    lon: float


class ZoneMetric(BaseModel):
    zone_id: str
    zone_name: str
    zone_type: str
    area_m2: float
    capacity: Optional[int] = None
    weight: Optional[float] = None
    geometry: Optional[Dict[str, Any]] = None


class GeoJSONFeature(BaseModel):
    type: str = "Feature"
    properties: Dict[str, Any]
    geometry: Dict[str, Any]


class GeoJSONFeatureCollection(BaseModel):
    type: str = "FeatureCollection"
    name: Optional[str] = None
    crs: Optional[Dict[str, Any]] = None
    features: List[Dict[str, Any]]
