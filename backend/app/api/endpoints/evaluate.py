"""
Main event evaluation endpoints (Member 3).
"""

from fastapi import APIRouter, HTTPException, status
from app.schemas.event import (
    EvaluationRequest,
    CrowdEvaluationResponse,
    Member5Payload,
)
from app.core.ml_engine import (
    evaluate_crowd_dynamics,
    build_member5_payload,
)

router = APIRouter()


@router.post("/", response_model=CrowdEvaluationResponse, summary="Evaluate Crowd Dynamics")
async def evaluate_event(request: EvaluationRequest) -> CrowdEvaluationResponse:
    """
    Main evaluation endpoint for crowd dynamics.
    Transforms event parameters + GIS spatial data into turnout prediction,
    zone-level density, gate flow, queue dynamics, risk score, and safety recommendation.
    """
    if request.event is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Event data (registered_count, category, etc.) must be provided.",
        )
    if request.gis is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="GIS data (zones, gates) must be provided.",
        )

    try:
        response = evaluate_crowd_dynamics(request.event, request.gis)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Crowd evaluation failed: {str(e)}",
        )


@router.post("/member5", response_model=Member5Payload, summary="Get Member 5 Resource Payload")
async def get_resource_payload(request: EvaluationRequest) -> Member5Payload:
    """
    Generates the compact crowd-derived payload specifically required by
    Member 5 (Sustainability & Resource Engine), avoiding internal gate/GIS/risk noise.
    """
    if request.event is None or request.gis is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Both event metadata and GIS data are required.",
        )

    try:
        evaluation = evaluate_crowd_dynamics(request.event, request.gis)
        return build_member5_payload(
            predicted_turnout=evaluation.predicted_turnout,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate Member 5 payload: {str(e)}",
        )

