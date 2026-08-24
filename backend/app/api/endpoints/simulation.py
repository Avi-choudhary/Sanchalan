"""
What-if scenario simulation logic.
"""

from fastapi import APIRouter, HTTPException, status
from app.schemas.event import (
    EvaluationRequest,
    CrowdEvaluationResponse,
)
from app.core.ml_engine import evaluate_crowd_dynamics

router = APIRouter()


@router.post("/run", response_model=CrowdEvaluationResponse, summary="Run What-If Crowd Simulation")
async def run_simulation(request: EvaluationRequest) -> CrowdEvaluationResponse:
    """
    Endpoint to trigger what-if scenario simulations.
    Evaluates crowd dynamics under alternative configurations (e.g. gate width changes,
    opening secondary gates, or attendance surges).
    """
    if request.event is None or request.gis is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Both event metadata and GIS data are required for scenario simulation.",
        )

    try:
        return evaluate_crowd_dynamics(request.event, request.gis)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Simulation failed: {str(e)}",
        )

