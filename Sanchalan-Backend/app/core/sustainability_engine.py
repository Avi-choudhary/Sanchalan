"""Sustainability, Utilities & Resource Optimization Engine."""

import math
from dataclasses import dataclass, asdict
from typing import Optional, List, Dict, Tuple, Any

# Sustainability Resource Configuration Norms (CPHEEO / NDMA / IS Standards)
WATER_LITERS_PER_PERSON: float = 5.0
PEOPLE_PER_TOILET: int = 200
WATER_LITERS_PER_TOILET_USE: float = 8.0
TOILET_USES_PER_PERSON: float = 1.5
POWER_KW_PER_PERSON: float = 0.05
POWER_BASE_LOAD_KW: float = 10.0
WASTE_KG_PER_PERSON: float = 0.15
WASTE_BIN_CAPACITY_KG: float = 50.0

SCORE_WEIGHTS: Dict[str, float] = {
    "water": 0.25,
    "sanitation": 0.25,
    "power": 0.25,
    "waste": 0.25,
}


@dataclass
class ResourceRequirement:
    zone_id: str
    predicted_turnout: int
    water_liters_required: float
    toilets_required: int
    power_kw_required: float
    waste_kg_required: float
    waste_bins_required: int

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class ZoneCapacity:
    zone_id: str
    water_liters_available: float = 0.0
    toilets_available: int = 0
    power_kw_available: float = 0.0
    waste_bins_available: int = 0

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class SustainabilityReport:
    zone_id: str
    predicted_turnout: int
    required: ResourceRequirement
    capacity: Optional[ZoneCapacity]
    water_gap: Optional[float]          # liters short (positive = shortage, negative = surplus)
    toilet_gap: Optional[int]
    power_gap: Optional[float]          # kW short
    waste_bin_gap: Optional[int]
    sustainability_score: float         # 0-100, higher = healthier
    risk_flags: List[str]
    capacity_warning: bool = False
    zone_name: Optional[str] = None
    zone_type: Optional[str] = None
    area_m2: Optional[float] = None
    max_capacity: Optional[int] = None
    current_occupancy: Optional[int] = None

    def to_dict(self) -> Dict[str, Any]:
        d = asdict(self)
        d["required"] = self.required.to_dict()
        d["capacity"] = asdict(self.capacity) if self.capacity else None
        return d


def calculate_requirements(zone_id: str, predicted_turnout: int) -> ResourceRequirement:
    """Calculates specific resource requirements for a designated headcount."""
    if predicted_turnout < 0:
        raise ValueError("predicted_turnout cannot be negative")

    water_liters = predicted_turnout * WATER_LITERS_PER_PERSON
    toilets = math.ceil(predicted_turnout / PEOPLE_PER_TOILET) if predicted_turnout > 0 else 0
    power_kw = POWER_BASE_LOAD_KW + (predicted_turnout * POWER_KW_PER_PERSON)
    waste_kg = predicted_turnout * WASTE_KG_PER_PERSON
    waste_bins = math.ceil(waste_kg / WASTE_BIN_CAPACITY_KG) if waste_kg > 0 else 0

    return ResourceRequirement(
        zone_id=zone_id,
        predicted_turnout=predicted_turnout,
        water_liters_required=round(water_liters, 2),
        toilets_required=toilets,
        power_kw_required=round(power_kw, 2),
        waste_kg_required=round(waste_kg, 2),
        waste_bins_required=waste_bins,
    )


def _pct_deficit(required: float, available: float) -> float:
    """Calculates unmet requirement fraction between 0.0 and 1.0."""
    if required <= 0:
        return 0.0
    if available >= required:
        return 0.0
    return min(1.0, (required - available) / required)


def calculate_sustainability_score(
    required: ResourceRequirement,
    capacity: Optional[ZoneCapacity]
) -> Tuple[float, List[str]]:
    """
    Computes sustainability scorecard (0-100) and active risk warnings.
    If capacity baseline is unavailable, evaluates based on resource demand intensity.
    """
    risk_flags: List[str] = []

    if capacity is None:
        water_penalty = min(1.0, required.water_liters_required / 100000.0)
        toilet_penalty = min(1.0, required.toilets_required / 50.0)
        power_penalty = min(1.0, required.power_kw_required / 500.0)
        waste_penalty = min(1.0, required.waste_kg_required / 5000.0)
    else:
        water_penalty = _pct_deficit(required.water_liters_required, capacity.water_liters_available)
        toilet_penalty = _pct_deficit(float(required.toilets_required), float(capacity.toilets_available))
        power_penalty = _pct_deficit(required.power_kw_required, capacity.power_kw_available)
        waste_penalty = _pct_deficit(float(required.waste_bins_required), float(capacity.waste_bins_available))

        if water_penalty > 0:
            shortage = round(required.water_liters_required - capacity.water_liters_available, 1)
            risk_flags.append(f"Water shortfall in zone {required.zone_id} ({shortage} L deficit)")
        if toilet_penalty > 0:
            shortage = required.toilets_required - capacity.toilets_available
            risk_flags.append(f"Insufficient toilets in zone {required.zone_id} ({shortage} stalls needed)")
        if power_penalty > 0:
            shortage = round(required.power_kw_required - capacity.power_kw_available, 1)
            risk_flags.append(f"Power capacity exceeded in zone {required.zone_id} ({shortage} kW deficit)")
        if waste_penalty > 0:
            shortage = required.waste_bins_required - capacity.waste_bins_available
            risk_flags.append(f"Waste bin shortage in zone {required.zone_id} ({shortage} bins needed)")

    total_penalty = (
        water_penalty * SCORE_WEIGHTS["water"]
        + toilet_penalty * SCORE_WEIGHTS["sanitation"]
        + power_penalty * SCORE_WEIGHTS["power"]
        + waste_penalty * SCORE_WEIGHTS["waste"]
    )

    score = round(max(0.0, 100.0 * (1.0 - total_penalty)), 1)
    return score, risk_flags


def generate_single_zone_report(
    zone_id: str,
    predicted_turnout: int,
    capacity: Optional[ZoneCapacity] = None
) -> SustainabilityReport:
    """Generates a complete sustainability report for a single zone."""
    required = calculate_requirements(zone_id, predicted_turnout)
    score, flags = calculate_sustainability_score(required, capacity)

    water_gap = None
    toilet_gap = None
    power_gap = None
    waste_bin_gap = None

    if capacity is not None:
        water_gap = round(required.water_liters_required - capacity.water_liters_available, 2)
        toilet_gap = required.toilets_required - capacity.toilets_available
        power_gap = round(required.power_kw_required - capacity.power_kw_available, 2)
        waste_bin_gap = required.waste_bins_required - capacity.waste_bins_available

    return SustainabilityReport(
        zone_id=zone_id,
        predicted_turnout=predicted_turnout,
        required=required,
        capacity=capacity,
        water_gap=water_gap,
        toilet_gap=toilet_gap,
        power_gap=power_gap,
        waste_bin_gap=waste_bin_gap,
        sustainability_score=score,
        risk_flags=flags,
    )


def distribute_turnout_across_zones(
    total_predicted_turnout: int,
    zones: List[Dict[str, Any]]
) -> Dict[str, int]:
    """Distributes total predicted turnout across zones based on their weights or areas."""
    if not zones:
        return {}

    total_weight = sum(z.get("weight", 0.0) for z in zones)
    if total_weight > 0:
        return {
            z["zone_id"]: round(total_predicted_turnout * (z.get("weight", 0.0) / total_weight))
            for z in zones
        }

    total_area = sum(z.get("area_m2", 0.0) for z in zones)
    if total_area > 0:
        return {
            z["zone_id"]: round(total_predicted_turnout * (z.get("area_m2", 0.0) / total_area))
            for z in zones
        }

    # Uniform fallback
    n = len(zones)
    return {z["zone_id"]: round(total_predicted_turnout / n) for z in zones}


def generate_multi_zone_reports(
    total_predicted_turnout: int,
    zones: List[Dict[str, Any]],
    capacities: Optional[Dict[str, ZoneCapacity]] = None
) -> Tuple[List[SustainabilityReport], float]:
    """
    Distributes event turnout across multiple zones and computes sustainability metrics per zone.
    Returns (list of zone reports, overall average sustainability score).
    """
    turnout_per_zone = distribute_turnout_across_zones(total_predicted_turnout, zones)
    reports: List[SustainabilityReport] = []
    total_score = 0.0

    for z in zones:
        zone_id = z["zone_id"]
        zone_turnout = turnout_per_zone.get(zone_id, 0)
        capacity_obj = capacities.get(zone_id) if capacities else None

        report = generate_single_zone_report(zone_id, zone_turnout, capacity_obj)
        report.zone_name = z.get("name") or z.get("zone_name") or zone_id
        report.zone_type = z.get("zone_type", "VENUE_GROUND")
        report.area_m2 = z.get("area_m2", 0.0)
        report.max_capacity = z.get("max_capacity") or z.get("capacity")
        report.current_occupancy = z.get("current_occupancy", 0)

        # Cross-check capacity overload
        if report.max_capacity and report.max_capacity > 0:
            if zone_turnout > report.max_capacity:
                report.capacity_warning = True
                overflow = zone_turnout - report.max_capacity
                report.risk_flags.append(
                    f"{report.zone_name}: estimated turnout ({zone_turnout}) exceeds "
                    f"max capacity ({report.max_capacity}) by {overflow} attendees."
                )

        reports.append(report)
        total_score += report.sustainability_score

    overall_score = round(total_score / len(reports), 1) if reports else 100.0
    return reports, overall_score
