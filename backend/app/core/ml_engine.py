"""
Member 3: ML & Crowd Dynamics Engine.

Transforms event metadata + GIS spatial information into:
1. Predicted total turnout (ML / Heuristic Predictor)
2. Zone-level crowd population and density
3. Peak arrival rate
4. Individual gate throughput
5. Gate utilization
6. Queue and bottleneck estimation
7. Crowd / stampede risk score
8. Risk level classification (GREEN / AMBER / RED)
9. Actionable structured recommendation
10. Compact Member 3 -> Member 5 payload for resource/sustainability engine.
"""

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

# ============================================================
# PHYSICAL & MATHEMATICAL CONSTANTS
# ============================================================

# Gate throughput: 1.2 persons/second/meter * 60 seconds = 72 persons/minute/meter
PERSONS_PER_SEC_PER_METER: float = 1.2
FLOW_RATE_PER_METER_PER_MIN: float = PERSONS_PER_SEC_PER_METER * 60.0  # 72.0

# Proportion of total turnout expected during the peak arrival window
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


# ============================================================
# ML TURNOUT PREDICTION INTERFACE & MODELS
# ============================================================

class BaseTurnoutPredictor(ABC):
    """
    Abstract interface for ML Turnout Prediction.
    Allows clean substitution of models (e.g. RandomForestRegressor,
    XGBoost, or custom neural models) without altering simulation dynamics.
    """

    @abstractmethod
    def predict(self, event: EventInput) -> int:
        """Predict total attendee turnout from event metadata."""
        pass


class HeuristicTurnoutPredictor(BaseTurnoutPredictor):
    """
    Explainable, domain-grounded baseline heuristic predictor.
    Calibrated for realistic event turnout rates based on category baselines,
    day-of-week attendance multipliers, weather suitability, and VIP interest.
    """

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

        # 2. Weather influence (score from 0.0 to 1.0)
        # Moderate weather scaling: weather_score=1.0 -> 1.0x, weather_score=0.95 -> 0.995x, 0.0 -> 0.90x
        weather_factor = 1.0 + (max(0.0, min(1.0, event.weather_score)) - 1.0) * 0.10

        # 3. Day of week influence (0=Monday ... 6=Sunday; weekend events baseline at 1.0, weekday at 0.95)
        dow_factor = 1.00 if event.day_of_week in (4, 5, 6) else 0.95

        # 4. VIP influence factor (subtle interest boost: +0.5% per 0.2 VIP weight)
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
    """
    RandomForestRegressor wrapper for turnout prediction.
    Loads a pre-trained scikit-learn model artifact if provided,
    otherwise falls back safely to HeuristicTurnoutPredictor.
    """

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
                # Prepare tabular features matching trained schema:
                # [registered_count, vip_weight, day_of_week, weather_score, ...]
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
    """Retrieve the active turnout predictor."""
    return _DEFAULT_PREDICTOR


def set_turnout_predictor(predictor: BaseTurnoutPredictor) -> None:
    """Set a custom turnout predictor."""
    global _DEFAULT_PREDICTOR
    _DEFAULT_PREDICTOR = predictor


def predict_turnout(event: EventInput) -> int:
    """Predict total turnout for an event."""
    return _DEFAULT_PREDICTOR.predict(event)


# ============================================================
# DETERMINISTIC CROWD SIMULATION LOGIC
# ============================================================

def normalize_zone_weights(zones: List[ZoneInput]) -> List[Tuple[ZoneInput, float]]:
    """
    Validates and normalizes zone weights so that they sum to 1.0.
    
    If Member 2 does not supply weights (or all weights are 0/None),
    falls back cleanly to area-proportional weights:
    weight_i = area_i / total_area
    """
    if not zones:
        return []

    has_custom_weights = any(z.weight is not None and z.weight > 0 for z in zones)

    if has_custom_weights:
        # Normalize existing weights
        total_weight = sum((z.weight or 0.0) for z in zones)
        if total_weight > 0:
            return [(z, (z.weight or 0.0) / total_weight) for z in zones]

    # Fallback: distribute weights proportionally to zone surface area
    total_area = sum(z.area_m2 for z in zones if z.area_m2 > 0)
    if total_area > 0:
        return [(z, z.area_m2 / total_area) for z in zones]

    # Uniform fallback if areas are missing/zero
    uniform_weight = 1.0 / len(zones)
    return [(z, uniform_weight) for z in zones]


def calculate_spatial_density(
    predicted_turnout: int,
    zones: List[ZoneInput]
) -> Tuple[List[ZoneOutput], float]:
    """
    Computes zone-level crowd population, normalized density, and peak density.

    zone_population = round(predicted_turnout * zone_weight)
    zone_density = zone_population / zone_area_m2
    peak_density_psqm = max(zone_density)
    """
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
            (population / zone.max_capacity) * 100,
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
    """
    Computes individual active gate capacities, total gate capacity,
    peak arrival rate, utilization, and bottleneck flag.

    Capacity formula:
    capacity_i = gate_width_i * 72 persons/minute (for active gates)
    total_gate_capacity = sum(capacity_i)
    peak_arrival_rate = (predicted_turnout * PEAK_ARRIVAL_FACTOR) / arrival_window_minutes
    gate_utilization_pct = peak_arrival_rate / total_gate_capacity
    """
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

    # Safe arrival window calculation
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
    """
    Lightweight queue accumulation and wait time estimation.

    If bottleneck detected:
    excess_arrival_rate = peak_arrival_rate - total_gate_capacity
    max_queue_persons = round(excess_arrival_rate * arrival_window_minutes)
    est_wait_time_minutes = max_queue_persons / total_gate_capacity
    """
    if is_bottleneck and total_gate_capacity > 0:
        excess_rate = peak_arrival_rate - total_gate_capacity
        safe_window = max(1.0, arrival_window_minutes)
        max_queue = max(0, round(excess_rate * safe_window))
        wait_time = round(max_queue / total_gate_capacity, 2)
    elif is_bottleneck and total_gate_capacity <= 0:
        # All gates closed during incoming crowd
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
    """
    Hybrid weighted risk scoring and classification:
    
    Density Risk:
    density_risk = min(100.0, (peak_density_psqm / 4.0) * 100.0)

    Gate Stress:
    gate_stress = min(100.0, (peak_arrival_rate / total_gate_capacity) * 100.0)

    Overall Risk Score:
    risk_score = 0.60 * density_risk + 0.40 * gate_stress (clamped to 0 - 100)
    """
    # Density risk component
    density_risk = min(100.0, (max(0.0, peak_density_psqm) / DENSITY_CRITICAL_LIMIT) * 100.0)

    # Gate stress component
    if total_gate_capacity > 0:
        gate_stress = min(100.0, (max(0.0, peak_arrival_rate) / total_gate_capacity) * 100.0)
    else:
        gate_stress = 100.0 if peak_arrival_rate > 0 else 0.0

    # Composite risk score
    raw_score = (WEIGHT_DENSITY_RISK * density_risk) + (WEIGHT_GATE_STRESS * gate_stress)
    stampede_risk_score = round(max(0.0, min(100.0, raw_score)), 1)

    # Risk level classification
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
    """Generates actionable structured recommendations for venue operators."""

    # ------------------------------------------------------------
    # PRE-EVENT CAPACITY CHECK
    # ------------------------------------------------------------
    overloaded_zones = [
        zone
        for zone in zones
        if zone.is_overloaded
    ]

    if overloaded_zones:
        overload_details = []

        for zone in overloaded_zones:
            overflow = (
                zone.population - zone.max_capacity
                if zone.max_capacity is not None
                else 0
            )

            utilization = (
                zone.capacity_utilization_pct
                if zone.capacity_utilization_pct is not None
                else 0.0
            )

            overload_details.append(
                f"{zone.name}: {zone.population}/{zone.max_capacity} "
                f"people ({utilization:.1f}% capacity, "
                f"{overflow} above capacity)"
            )

        message = (
            f"{len(overloaded_zones)} zone(s) are projected to exceed "
            f"capacity before the event. "
            + "; ".join(overload_details)
            + ". Prepare alternate capacity or redistribute expected "
              "demand before the event."
        )

        return RecommendationOutput(
            severity="WARNING",
            action="PREPARE_ALTERNATE_CAPACITY",
            message=message,
        )

    # ------------------------------------------------------------
    # CRITICAL RISK
    # ------------------------------------------------------------
    if risk_level == "RED":

        if is_bottleneck:
            msg = (
                f"Critical crowd conditions detected. Ingress bottleneck "
                f"with ~{queue.max_queue_persons} queuing persons "
                f"({queue.est_wait_time_minutes} min wait). "
                f"Peak density is {peak_density_psqm:.2f} p/m². "
                f"Activate emergency gate diversions and crowd metering."
            )
        else:
            msg = (
                f"Critical spatial crowd density detected "
                f"({peak_density_psqm:.2f} p/m²). "
                f"Activate emergency crowd control, restrict zone entry, "
                f"and open overflow areas."
            )

        return RecommendationOutput(
            severity="CRITICAL",
            action="EMERGENCY_REROUTING",
            message=msg,
        )

    # ------------------------------------------------------------
    # AMBER RISK
    # ------------------------------------------------------------
    elif risk_level == "AMBER":

        if is_bottleneck:
            msg = (
                f"Gate congestion detected. Peak arrival exceeds gate "
                f"capacity. Estimated queue: "
                f"{queue.max_queue_persons} persons. "
                f"Open secondary gates and monitor ingress."
            )
        else:
            msg = (
                f"Moderate crowd density detected "
                f"({peak_density_psqm:.2f} p/m²). "
                f"Monitor zone flows and prepare staff for directional "
                f"rerouting."
            )

        return RecommendationOutput(
            severity="WARNING",
            action="MONITOR_AND_REROUTE",
            message=msg,
        )

    # ------------------------------------------------------------
    # GREEN / NORMAL
    # ------------------------------------------------------------
    else:
        return RecommendationOutput(
            severity="INFO",
            action="NORMAL_MONITORING",
            message=(
                "Gate flow, spatial density, and projected zone "
                "capacities remain within nominal safety parameters."
            ),
        )
# ============================================================
# MEMBER 3 -> MEMBER 5 COMPACT PAYLOAD
# ============================================================

def build_member5_payload(predicted_turnout: int) -> Member5Payload:
    """Build the compact crowd payload required by Member 5."""
    return Member5Payload(
        predicted_turnout=predicted_turnout
    )


# ============================================================
# MASTER EVALUATION PIPELINE
# ============================================================

def evaluate_crowd_dynamics(
    event_data: EventInput,
    gis_data: GISInput
) -> CrowdEvaluationResponse:
    """
    Master pipeline orchestrating Member 3 logic:

    1. Predict total turnout via ML / Heuristic interface
    2. Calculate zone populations and spatial density
    3. Calculate gate capacities and arrival flow
    4. Estimate queue and bottleneck dynamics
    5. Compute stampede risk score and classify level
    6. Formulate actionable operator recommendation
    """

    # 1. ML Turnout Prediction
    turnout = predict_turnout(event_data)

    # 2. GIS Spatial Density
    zone_outputs, peak_density = calculate_spatial_density(
        turnout,
        gis_data.zones
    )

    # 3. Gate Capacity & Flow
    (
        gate_outputs,
        total_gate_capacity,
        peak_arrival_rate,
        gate_utilization,
        is_bottleneck,
    ) = calculate_gate_flow(
        turnout,
        gis_data.gates,
        event_data.arrival_window_minutes
    )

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

    # Assemble complete response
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