"""Heatmap and real-time crowd density Pydantic schemas."""

from typing import List, Optional
from pydantic import BaseModel, Field


class ZoneCrowdStatus(BaseModel):
    id: int = Field(..., description="Unique numeric zone index")
    zone_name: str = Field(..., description="Name of the campus zone/facility")
    lat: float = Field(..., description="Latitude coordinate")
    lon: float = Field(..., description="Longitude coordinate")
    current_count: int = Field(..., description="Estimated current head count")
    capacity: int = Field(..., description="Designated maximum zone capacity")
    occupancy_percentage: float = Field(..., description="Occupancy percentage (0 - 100%)")
    risk_level: str = Field(..., description="Risk classification: NORMAL, HIGH, or CRITICAL")


class HeatmapResponse(BaseModel):
    timestamp: str = Field(..., description="Timestamp of observation")
    total_active_zones: int = Field(..., description="Total active zones evaluated")
    zones: List[ZoneCrowdStatus] = Field(..., description="Crowd density records for all zones")
