"""ML Turnout Prediction, Crowd Flow, Spatial Density & Stampede Risk Engine."""

import logging
from abc import ABC, abstractmethod
from typing import List, Optional, Tuple, Dict, Any

from app.schemas.event import (
    EventInput,
    GISInput,
    ZoneInput,
    GateInput,
    CorridorInput,
    ZoneOutput,
    SpatialOutput,
    GateOutput,
    GateFlowOutput,
    QueueOutput,
    RecommendationOutput,
    CrowdEvaluationResponse,
    Member5Payload,
)

logger = logging.getLogger(__name__)

# Constants
PERSONS_PER_SEC_PER_METER: float = 1.2
FLOW_RATE_PER_METER_PER_MIN: float = PERSONS_PER_SEC_PER_METER * 60.0  # 72.0 p/min/m
PEAK_ARRIVAL_FACTOR: float = 0.60

# Critical spatial density threshold (persons per square meter)
DENSITY_CRITICAL_LIMIT: float = 4.0

# Hybrid risk weights
WEIGHT_DENSITY_RISK: float = 0.60
WEIGHT_GATE_STRESS: float = 0.40

# Risk classification thresholds (0 - 100)
RISK_THRESHOLD_AMBER: float = 40.0
RISK_THRESHOLD_RED: float = 70.0

# Density risk level trigger thresholds (persons / m^2)
DENSITY_AMBER_TRIGGER: float = 2.0
DENSITY_RED_TRIGGER: float = 3.5


class BaseTurnoutPredictor(ABC):
    @abstractmethod
    def predict(self, event: EventInput) -> int:
        pass


class HeuristicTurnoutPredictor(BaseTurnoutPredictor):
    CATEGORY_BASELINES: Dict[str, float] = {
        "concert": 0.92,
        "sports": 0.88,
        "festival": 0.85,
        "conference": 0.78,
        "exhibition": 0.72,
        "seminar": 0.75,
        "general": 0.80,
    }

    def predict(self, event: EventInput) -> int:
        if event.registered_count <= 0:
            return 0

        # 1. Base category factor
        cat_key = (event.event_category or "general").strip().lower()
        base_rate = self.CATEGORY_BASELINES.get(cat_key, 0.80)

        # 2. Weather influence factor
        weather_factor = 1.0 + (max(0.0, min(1.0, event.weather_score)) - 1.0) * 0.10

        # 3. Day of week influence (weekend events baseline higher)
        dow_factor = 1.00 if event.day_of_week in (4, 5, 6) else 0.95

        # 4. VIP influence factor
        vip_factor = 1.0 + (max(0.0, event.vip_weight) - 1.0) * 0.025
        vip_factor = max(0.85, min(1.15, vip_factor))

        # Turnout calculation
        estimated = event.registered_count * base_rate * weather_factor * dow_factor * vip_factor

        # Guardrails: turnout between 10% and 120% of registered count
        min_bound = int(event.registered_count * 0.10)
        max_bound = int(event.registered_count * 1.20)
        clamped = max(min_bound, min(max_bound, round(estimated)))

        return clamped


class RandomForestTurnoutPredictor(BaseTurnoutPredictor):
    def __init__(self, model_path: Optional[str] = None):
        self.model = None
        self.fallback = HeuristicTurnoutPredictor()

        if model_path:
            try:
                import joblib
                self.model = joblib.load(model_path)
                logger.info(f"Loaded trained RandomForest turnout model from {model_path}")
            except Exception as e:
                logger.warning(f"Could not load ML model from {model_path}: {e}. Using fallback.")

    def predict(self, event: EventInput) -> int:
        if self.model is not None:
            try:
                import numpy as np
                features = np.array([[
                    event.registered_count,
                    event.vip_weight,
                    event.day_of_week,
                    event.weather_score,
                ]])
                prediction = self.model.predict(features)[0]
                return max(0, round(float(prediction)))
            except Exception as e:
                logger.error(f"RandomForest inference failed: {e}. Reverting to fallback.")

        return self.fallback.predict(event)


# Default predictor instance
_DEFAULT_PREDICTOR: BaseTurnoutPredictor = HeuristicTurnoutPredictor()


def get_turnout_predictor() -> BaseTurnoutPredictor:
    """Retrieve active turnout predictor."""
    return _DEFAULT_PREDICTOR


def set_turnout_predictor(predictor: BaseTurnoutPredictor) -> None:
    """Set custom turnout predictor."""
    global _DEFAULT_PREDICTOR
    _DEFAULT_PREDICTOR = predictor


def predict_turnout(event: EventInput) -> int:
    """Predict total turnout for an event."""
    return _DEFAULT_PREDICTOR.predict(event)


def normalize_zone_weights(zones: List[ZoneInput]) -> List[Tuple[ZoneInput, float]]:
    """Normalize zone weights to sum to 1.0."""
    if not zones:
        return []

    has_custom_weights = any(z.weight is not None and z.weight > 0 for z in zones)

    if has_custom_weights:
        total_weight = sum((z.weight or 0.0) for z in zones)
        if total_weight > 0:
            return [(z, (z.weight or 0.0) / total_weight) for z in zones]

    # Fallback: distribute weights proportionally to zone surface area
    total_area = sum(z.area_m2 for z in zones if z.area_m2 > 0)
    if total_area > 0:
        return [(z, z.area_m2 / total_area) for z in zones]

    # Uniform fallback
    uniform_weight = 1.0 / len(zones)
    return [(z, uniform_weight) for z in zones]


def calculate_spatial_density(
    predicted_turnout: int,
    zones: List[ZoneInput]
) -> Tuple[List[ZoneOutput], float]:
    """Computes zone-level crowd population, normalized density, and peak density."""
    if not zones:
        return [], 0.0

    normalized_zones = normalize_zone_weights(zones)
    zone_outputs: List[ZoneOutput] = []
    peak_density = 0.0

    for zone, weight in normalized_zones:
        population = round(predicted_turnout * weight)
        area = max(0.001, zone.area_m2)  # Avoid division by zero
        density = population / area

        if density > peak_density:
            peak_density = density

        capacity_utilization_pct = None
        is_overloaded = False

        if zone.max_capacity is not None and zone.max_capacity > 0:
            capacity_utilization_pct = round(
                (population / zone.max_capacity) * 100.0,
                2
            )
            is_overloaded = population > zone.max_capacity

        zone_outputs.append(
            ZoneOutput(
                zone_id=zone.zone_id,
                name=zone.name,
                area_m2=round(zone.area_m2, 2),
                population=population,
                weight=round(weight, 4),
                density_people_per_m2=round(density, 3),
                max_capacity=zone.max_capacity,
                capacity_utilization_pct=capacity_utilization_pct,
                is_overloaded=is_overloaded,
            )
        )

    return zone_outputs, round(peak_density, 3)


def calculate_gate_flow(
    predicted_turnout: int,
    gates: List[GateInput],
    arrival_window_minutes: float
) -> Tuple[List[GateOutput], float, float, float, bool]:
    """Calculates aggregate gate capacity, peak arrival rate, gate utilization and bottlenecks."""
    gate_outputs: List[GateOutput] = []
    total_gate_capacity = 0.0

    for gate in gates:
        if gate.is_active and gate.width_m > 0:
            capacity = gate.width_m * FLOW_RATE_PER_METER_PER_MIN
        else:
            capacity = 0.0

        total_gate_capacity += capacity
        gate_outputs.append(
            GateOutput(
                gate_id=gate.gate_id,
                width_m=round(gate.width_m, 2),
                capacity_pmin=round(capacity, 2),
                is_active=gate.is_active,
            )
        )

    safe_window = max(1.0, arrival_window_minutes)
    peak_arrival_rate = (predicted_turnout * PEAK_ARRIVAL_FACTOR) / safe_window

    if total_gate_capacity > 0:
        gate_utilization = (peak_arrival_rate / total_gate_capacity) * 100.0
    else:
        gate_utilization = 100.0 if peak_arrival_rate > 0 else 0.0

    is_bottleneck = peak_arrival_rate > total_gate_capacity

    return (
        gate_outputs,
        round(total_gate_capacity, 2),
        round(peak_arrival_rate, 2),
        round(gate_utilization, 2),
        is_bottleneck,
    )


def calculate_queue_dynamics(
    peak_arrival_rate: float,
    total_gate_capacity: float,
    arrival_window_minutes: float,
    is_bottleneck: bool
) -> QueueOutput:
    """Estimates queue size and waiting times during peak ingress."""
    if is_bottleneck and total_gate_capacity > 0:
        excess_rate = peak_arrival_rate - total_gate_capacity
        safe_window = max(1.0, arrival_window_minutes)
        max_queue = max(0, round(excess_rate * safe_window))
        wait_time = round(max_queue / total_gate_capacity, 2)
    elif is_bottleneck and total_gate_capacity <= 0:
        safe_window = max(1.0, arrival_window_minutes)
        max_queue = max(0, round(peak_arrival_rate * safe_window))
        wait_time = round(safe_window, 2)
    else:
        max_queue = 0
        wait_time = 0.0

    return QueueOutput(
        max_queue_persons=max_queue,
        est_wait_time_minutes=wait_time,
    )


def calculate_crowd_risk(
    peak_density_psqm: float,
    peak_arrival_rate: float,
    total_gate_capacity: float,
    is_bottleneck: bool
) -> Tuple[float, str]:
    """Calculates composite crowd stampede risk score and classification level."""
    density_risk = min(100.0, (max(0.0, peak_density_psqm) / DENSITY_CRITICAL_LIMIT) * 100.0)

    if total_gate_capacity > 0:
        gate_stress = min(100.0, (max(0.0, peak_arrival_rate) / total_gate_capacity) * 100.0)
    else:
        gate_stress = 100.0 if peak_arrival_rate > 0 else 0.0

    raw_score = (WEIGHT_DENSITY_RISK * density_risk) + (WEIGHT_GATE_STRESS * gate_stress)
    stampede_risk_score = round(max(0.0, min(100.0, raw_score)), 1)

    if stampede_risk_score >= RISK_THRESHOLD_RED or peak_density_psqm >= DENSITY_RED_TRIGGER:
        risk_level = "RED"
    elif (
        stampede_risk_score >= RISK_THRESHOLD_AMBER
        or peak_density_psqm >= DENSITY_AMBER_TRIGGER
        or is_bottleneck
    ):
        risk_level = "AMBER"
    else:
        risk_level = "GREEN"

    return stampede_risk_score, risk_level


def generate_recommendation(
    risk_level: str,
    is_bottleneck: bool,
    peak_density_psqm: float,
    queue: QueueOutput,
    zones: List[ZoneOutput],
) -> RecommendationOutput:
    """Generates actionable operational guidance based on crowd dynamics and risk level."""
    overloaded_zones = [zone for zone in zones if zone.is_overloaded]

    if overloaded_zones:
        overload_details = []
        for zone in overloaded_zones:
            overflow = zone.population - (zone.max_capacity or 0)
            utilization = zone.capacity_utilization_pct or 0.0
            overload_details.append(
                f"{zone.name}: {zone.population}/{zone.max_capacity} people "
                f"({utilization:.1f}% capacity, {overflow} above capacity)"
            )

        message = (
            f"{len(overloaded_zones)} zone(s) projected to exceed capacity: "
            + "; ".join(overload_details)
            + ". Prepare alternate staging areas or redistribute expected demand."
        )

        return RecommendationOutput(
            severity="WARNING",
            action="PREPARE_ALTERNATE_CAPACITY",
            message=message,
        )

    if risk_level == "RED":
        if is_bottleneck:
            msg = (
                f"Critical crowd conditions detected. Ingress bottleneck with ~{queue.max_queue_persons} "
                f"queuing persons ({queue.est_wait_time_minutes} min wait). Peak density is "
                f"{peak_density_psqm:.2f} p/m². Activate emergency gate diversions and crowd metering."
            )
        else:
            msg = (
                f"Critical spatial crowd density detected ({peak_density_psqm:.2f} p/m²). "
                f"Activate emergency crowd control, restrict zone entry, and open overflow areas."
            )

        return RecommendationOutput(
            severity="CRITICAL",
            action="EMERGENCY_REROUTING",
            message=msg,
        )

    elif risk_level == "AMBER":
        if is_bottleneck:
            msg = (
                f"Gate congestion detected. Peak arrival exceeds gate capacity. "
                f"Estimated queue: {queue.max_queue_persons} persons. Open secondary gates and monitor ingress."
            )
        else:
            msg = (
                f"Moderate crowd density detected ({peak_density_psqm:.2f} p/m²). "
                f"Monitor zone flows and prepare staff for directional rerouting."
            )

        return RecommendationOutput(
            severity="WARNING",
            action="MONITOR_AND_REROUTE",
            message=msg,
        )

    else:
        return RecommendationOutput(
            severity="INFO",
            action="NORMAL_MONITORING",
            message="Gate flow, spatial density, and projected zone capacities remain within nominal safety parameters.",
        )


def build_member5_payload(predicted_turnout: int) -> Member5Payload:
    """Builds the compact payload required by sustainability lead."""
    return Member5Payload(predicted_turnout=predicted_turnout)


def evaluate_crowd_dynamics(
    event_data: EventInput,
    gis_data: GISInput
) -> CrowdEvaluationResponse:
    """Master evaluation pipeline for full crowd dynamics assessment."""
    # 1. Turnout Prediction
    turnout = predict_turnout(event_data)

    # 2. GIS Spatial Density
    zone_outputs, peak_density = calculate_spatial_density(turnout, gis_data.zones)

    # 3. Gate Capacity & Flow
    (
        gate_outputs,
        total_gate_capacity,
        peak_arrival_rate,
        gate_utilization,
        is_bottleneck,
    ) = calculate_gate_flow(turnout, gis_data.gates, event_data.arrival_window_minutes)

    # 4. Queue / Bottleneck Dynamics
    queue_output = calculate_queue_dynamics(
        peak_arrival_rate,
        total_gate_capacity,
        event_data.arrival_window_minutes,
        is_bottleneck,
    )

    # 5. Hybrid Crowd Risk Scoring
    risk_score, risk_level = calculate_crowd_risk(
        peak_density,
        peak_arrival_rate,
        total_gate_capacity,
        is_bottleneck,
    )

    # 6. Recommendation Engine
    recommendation = generate_recommendation(
        risk_level,
        is_bottleneck,
        peak_density,
        queue_output,
        zone_outputs,
    )

    spatial_output = SpatialOutput(
        peak_density_psqm=round(peak_density, 2),
        stampede_risk_score=risk_score,
        risk_level=risk_level,
        zones=zone_outputs,
    )

    gate_flow_output = GateFlowOutput(
        total_gate_capacity_pmin=total_gate_capacity,
        peak_arrival_rate_pmin=peak_arrival_rate,
        gate_utilization_pct=gate_utilization,
        is_bottleneck_detected=is_bottleneck,
        gates=gate_outputs,
    )

    return CrowdEvaluationResponse(
        predicted_turnout=turnout,
        spatial=spatial_output,
        gate_flow=gate_flow_output,
        queue=queue_output,
        recommendation=recommendation,
    )
