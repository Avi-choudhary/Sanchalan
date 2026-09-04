"""Event evaluation and crowd dynamics API endpoints."""

from fastapi import APIRouter, HTTPException, status

from app.schemas.event import (
    EvaluationRequest,
    CrowdEvaluationResponse,
    Member5Payload,
    ComprehensiveEvaluationResponse,
)
from app.core.ml_engine import (
    evaluate_crowd_dynamics,
    build_member5_payload,
)
from app.core.sustainability_engine import generate_multi_zone_reports

router = APIRouter()


@router.post("/", response_model=CrowdEvaluationResponse, summary="Evaluate Crowd Dynamics")
async def evaluate_event(request: EvaluationRequest) -> CrowdEvaluationResponse:
    """
    Evaluates crowd dynamics for a planned campus event.
    Calculates ML turnout prediction, spatial density distribution,
    gate ingress throughput, queue wait times, and stampede risk level.
    """
    if request.event is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Event parameters (registered_count, event_category, etc.) must be provided.",
        )
    if request.gis is None or not request.gis.zones:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="GIS spatial data (zones, gates) must be provided.",
        )

    try:
        response = evaluate_crowd_dynamics(request.event, request.gis)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Crowd evaluation failed: {str(e)}",
        )


@router.post("/member5", response_model=Member5Payload, summary="Get Compact Turnout Payload for Sustainability")
async def get_resource_payload(request: EvaluationRequest) -> Member5Payload:
    """
    Provides the compact turnout payload specifically structured for the Sustainability Lead.
    """
    if request.event is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Event data is required.",
        )

    try:
        from app.core.ml_engine import predict_turnout
        turnout = predict_turnout(request.event)
        return build_member5_payload(predicted_turnout=turnout)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate turnout payload: {str(e)}",
        )


@router.post("/comprehensive", response_model=ComprehensiveEvaluationResponse, summary="Comprehensive Crowd & Sustainability Assessment")
async def evaluate_comprehensive(request: EvaluationRequest) -> ComprehensiveEvaluationResponse:
    """
    Unified end-to-end evaluation: performs ML turnout prediction,
    spatial density risk assessment, gate flow calculations, and
    calculates multi-zone utility requirements (water, power, sanitation, waste).
    """
    if request.event is None or request.gis is None or not request.gis.zones:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Both Event metadata and GIS spatial zones must be provided.",
        )

    try:
        crowd_eval = evaluate_crowd_dynamics(request.event, request.gis)
        raw_zones = [z.model_dump() for z in request.gis.zones]
        reports, avg_score = generate_multi_zone_reports(crowd_eval.predicted_turnout, raw_zones)

        sustainability_summary = {
            "total_predicted_turnout": crowd_eval.predicted_turnout,
            "overall_sustainability_score": avg_score,
            "zone_reports": [r.to_dict() for r in reports],
        }

        return ComprehensiveEvaluationResponse(
            crowd_dynamics=crowd_eval,
            sustainability=sustainability_summary,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Comprehensive evaluation failed: {str(e)}",
        )
