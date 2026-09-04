"""Sustainability and utility scorecard API endpoints."""

from fastapi import APIRouter, HTTPException, status

from app.schemas.sustainability import (
    SingleZoneTurnoutInput,
    MultiZoneSustainabilityInput,
    SustainabilityReportOutput,
    MultiZoneReportResponse,
)
from app.core.sustainability_engine import (
    generate_single_zone_report,
    generate_multi_zone_reports,
    ZoneCapacity,
)

router = APIRouter()


@router.post("/report", response_model=SustainabilityReportOutput, summary="Single-Zone Sustainability Report")
async def get_single_zone_sustainability_report(payload: SingleZoneTurnoutInput) -> SustainabilityReportOutput:
    """
    Computes resource requirements (potable water, sanitation, power, waste bins)
    and generates a 0-100 sustainability scorecard for a specific campus zone.
    """
    capacity_obj = None
    if payload.capacity is not None:
        capacity_obj = ZoneCapacity(
            zone_id=payload.zone_id,
            water_liters_available=payload.capacity.water_liters_available,
            toilets_available=payload.capacity.toilets_available,
            power_kw_available=payload.capacity.power_kw_available,
            waste_bins_available=payload.capacity.waste_bins_available,
        )

    try:
        report = generate_single_zone_report(
            zone_id=payload.zone_id,
            predicted_turnout=payload.predicted_turnout,
            capacity=capacity_obj,
        )
        return SustainabilityReportOutput(**report.to_dict())
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Sustainability calculation failed: {str(e)}",
        )


@router.post("/report/multi-zone", response_model=MultiZoneReportResponse, summary="Multi-Zone Sustainability Allocation & Report")
async def get_multi_zone_sustainability_report(payload: MultiZoneSustainabilityInput) -> MultiZoneReportResponse:
    """
    Splits total event turnout across all event zones proportionally, calculates per-zone
    utility requirements, identifies resource gaps, and computes an overall sustainability score.
    """
    raw_zones = [z.model_dump() for z in payload.zones]
    capacity_objs = {}
    if payload.capacities:
        for zid, cap in payload.capacities.items():
            capacity_objs[zid] = ZoneCapacity(
                zone_id=zid,
                water_liters_available=cap.water_liters_available,
                toilets_available=cap.toilets_available,
                power_kw_available=cap.power_kw_available,
                waste_bins_available=cap.waste_bins_available,
            )

    try:
        reports, avg_score = generate_multi_zone_reports(
            total_predicted_turnout=payload.predicted_turnout,
            zones=raw_zones,
            capacities=capacity_objs if capacity_objs else None,
        )

        return MultiZoneReportResponse(
            total_predicted_turnout=payload.predicted_turnout,
            zone_reports=[SustainabilityReportOutput(**r.to_dict()) for r in reports],
            overall_sustainability_score=avg_score,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Multi-zone sustainability calculation failed: {str(e)}",
        )
