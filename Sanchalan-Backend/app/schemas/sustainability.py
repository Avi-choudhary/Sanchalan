"""Sustainability and resource optimization Pydantic schemas."""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class CapacityInput(BaseModel):
    water_liters_available: float = Field(0.0, ge=0.0, description="Potable water available in liters")
    toilets_available: int = Field(0, ge=0, description="Number of available toilet stalls")
    power_kw_available: float = Field(0.0, ge=0.0, description="Available electrical power in kW")
    waste_bins_available: int = Field(0, ge=0, description="Number of available waste bins")


class SingleZoneTurnoutInput(BaseModel):
    zone_id: str = Field(..., description="Target zone identifier")
    predicted_turnout: int = Field(..., ge=0, description="Predicted attendee headcount for this zone")
    capacity: Optional[CapacityInput] = Field(None, description="Available infrastructure baseline in the zone")


class ZoneInputModel(BaseModel):
    zone_id: str
    name: Optional[str] = None
    area_m2: float = Field(..., gt=0)
    weight: float = Field(..., ge=0)
    zone_type: Optional[str] = "VENUE_GROUND"
    max_capacity: int = Field(..., ge=0)
    current_occupancy: Optional[int] = 0


class MultiZoneSustainabilityInput(BaseModel):
    predicted_turnout: int = Field(..., ge=0, description="Total predicted event turnout from ML model")
    zones: List[ZoneInputModel] = Field(..., description="List of event zones to distribute crowd footfall")
    capacities: Optional[Dict[str, CapacityInput]] = Field(
        None,
        description="Optional mapping of zone_id to available CapacityInput"
    )


class ResourceRequirementOutput(BaseModel):
    zone_id: str
    predicted_turnout: int
    water_liters_required: float
    toilets_required: int
    power_kw_required: float
    waste_kg_required: float
    waste_bins_required: int


class SustainabilityReportOutput(BaseModel):
    zone_id: str
    zone_name: Optional[str] = None
    zone_type: Optional[str] = None
    area_m2: Optional[float] = None
    max_capacity: Optional[int] = None
    current_occupancy: Optional[int] = None
    predicted_turnout: int
    required: ResourceRequirementOutput
    capacity: Optional[CapacityInput] = None
    water_gap: Optional[float] = None
    toilet_gap: Optional[int] = None
    power_gap: Optional[float] = None
    waste_bin_gap: Optional[int] = None
    sustainability_score: float
    risk_flags: List[str] = Field(default_factory=list)
    capacity_warning: Optional[bool] = False


class MultiZoneReportResponse(BaseModel):
    total_predicted_turnout: int
    zone_reports: List[SustainabilityReportOutput]
    overall_sustainability_score: float
