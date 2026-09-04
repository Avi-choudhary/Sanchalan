"""Event and crowd evaluation Pydantic schemas."""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, model_validator


# ============================================================
# GIS SPATIAL INPUT SCHEMAS
# ============================================================

class ZoneInput(BaseModel):
    zone_id: str = Field(..., description="Unique zone identifier, e.g. 'Z001'")
    name: str = Field(..., description="Zone name, e.g. 'Anugoonj Main Event Ground'")
    area_m2: float = Field(..., gt=0, description="Zone area in square meters")
    weight: Optional[float] = Field(
        None,
        ge=0,
        description="Expected proportion of crowd footfall in this zone (0.0 to 1.0)"
    )
    zone_type: Optional[str] = Field("VENUE_GROUND", description="Type/Category of zone")
    max_capacity: Optional[int] = Field(
        None,
        ge=0,
        description="Maximum safe occupancy/capacity of the zone"
    )
    current_occupancy: Optional[int] = Field(
        0,
        ge=0,
        description="Current live count of people in the zone"
    )


class GateInput(BaseModel):
    gate_id: str = Field(..., description="Unique gate identifier, e.g., 'G1'")
    name: Optional[str] = Field(None, description="Descriptive gate name")
    width_m: float = Field(..., ge=0, description="Gate width in meters")
    is_active: bool = Field(True, description="Whether the gate is currently active/open")


class CorridorInput(BaseModel):
    corridor_id: str = Field(..., description="Unique corridor identifier, e.g., 'C1'")
    from_zone: str = Field(..., description="Source zone ID")
    to_zone: str = Field(..., description="Destination zone ID")
    width_m: float = Field(..., ge=0, description="Corridor width in meters")
    length_m: float = Field(..., ge=0, description="Corridor length in meters")


class GISInput(BaseModel):
    zones: List[ZoneInput] = Field(default_factory=list, description="List of spatial zones")
    gates: List[GateInput] = Field(default_factory=list, description="List of ingress/egress gates")
    corridors: List[CorridorInput] = Field(default_factory=list, description="List of transit corridors")


# ============================================================
# EVENT INPUT SCHEMAS
# ============================================================

class EventInput(BaseModel):
    registered_count: int = Field(..., ge=0, description="Total registered attendees count")
    vip_weight: float = Field(1.0, ge=0.0, description="VIP multiplier weight factor")
    event_category: str = Field(
        "general",
        description="Category of event, e.g., 'concert', 'sports', 'conference', 'festival', 'seminar', 'exhibition'"
    )
    day_of_week: int = Field(6, ge=0, le=6, description="Day of week (0=Monday, ..., 6=Sunday)")
    weather_score: float = Field(1.0, ge=0.0, le=1.0, description="Weather suitability factor (0.0 to 1.0)")
    event_duration_hours: float = Field(3.0, gt=0, description="Total event duration in hours")
    arrival_window_minutes: float = Field(60.0, gt=0, description="Expected arrival window in minutes")


class EvaluationRequest(BaseModel):
    """
    Consolidated request model for crowd dynamics evaluation.
    Supports either nested `event` + `gis` objects or combined flat representation.
    """
    event: Optional[EventInput] = None
    gis: Optional[GISInput] = None

    # Flat fallback fields for maximum interoperability
    registered_count: Optional[int] = None
    vip_weight: Optional[float] = 1.0
    event_category: Optional[str] = "general"
    day_of_week: Optional[int] = 6
    weather_score: Optional[float] = 1.0
    event_duration_hours: Optional[float] = 3.0
    arrival_window_minutes: Optional[float] = 60.0
    zones: Optional[List[ZoneInput]] = None
    gates: Optional[List[GateInput]] = None
    corridors: Optional[List[CorridorInput]] = None

    @model_validator(mode="after")
    def assemble_nested_objects(self):
        # If event object is missing but flat event fields are provided, construct EventInput
        if self.event is None and self.registered_count is not None:
            self.event = EventInput(
                registered_count=self.registered_count,
                vip_weight=self.vip_weight if self.vip_weight is not None else 1.0,
                event_category=self.event_category or "general",
                day_of_week=self.day_of_week if self.day_of_week is not None else 6,
                weather_score=self.weather_score if self.weather_score is not None else 1.0,
                event_duration_hours=self.event_duration_hours if self.event_duration_hours is not None else 3.0,
                arrival_window_minutes=self.arrival_window_minutes if self.arrival_window_minutes is not None else 60.0,
            )

        # If gis object is missing but flat gis fields are provided, construct GISInput
        if self.gis is None and (
            self.zones is not None
            or self.gates is not None
            or self.corridors is not None
        ):
            self.gis = GISInput(
                zones=self.zones or [],
                gates=self.gates or [],
                corridors=self.corridors or [],
            )

        return self


# ============================================================
# OUTPUT SCHEMAS
# ============================================================

class ZoneOutput(BaseModel):
    zone_id: str
    name: str
    area_m2: float
    population: int
    weight: float
    density_people_per_m2: float
    max_capacity: Optional[int] = None
    capacity_utilization_pct: Optional[float] = None
    is_overloaded: bool = False


class SpatialOutput(BaseModel):
    peak_density_psqm: float
    stampede_risk_score: float
    risk_level: str
    zones: List[ZoneOutput]


class GateOutput(BaseModel):
    gate_id: str
    width_m: float
    capacity_pmin: float
    is_active: bool = True


class GateFlowOutput(BaseModel):
    total_gate_capacity_pmin: float
    peak_arrival_rate_pmin: float
    gate_utilization_pct: float
    is_bottleneck_detected: bool
    gates: List[GateOutput]


class QueueOutput(BaseModel):
    max_queue_persons: int
    est_wait_time_minutes: float


class RecommendationOutput(BaseModel):
    severity: str
    action: str
    message: str


class CrowdEvaluationResponse(BaseModel):
    predicted_turnout: int
    spatial: SpatialOutput
    gate_flow: GateFlowOutput
    queue: QueueOutput
    recommendation: RecommendationOutput


# ============================================================
# MEMBER 3 -> MEMBER 5 COMPACT CONTRACT
# ============================================================

class Member5Payload(BaseModel):
    predicted_turnout: int


# ============================================================
# COMPREHENSIVE (CROWD + SUSTAINABILITY) EVALUATION RESPONSE
# ============================================================

class ComprehensiveEvaluationResponse(BaseModel):
    crowd_dynamics: CrowdEvaluationResponse
    sustainability: Dict[str, Any]
