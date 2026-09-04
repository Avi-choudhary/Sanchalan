"""Heatmap and real-time crowd density API endpoints."""

from typing import Optional
from fastapi import APIRouter, Query
from app.schemas.heatmap import HeatmapResponse
from app.core.heatmap_engine import calculate_live_crowd_density

router = APIRouter()


@router.get("/crowd-density", response_model=HeatmapResponse, summary="Get Real-Time Crowd Density")
async def get_crowd_density(
    simulated_hour: Optional[float] = Query(
        None,
        ge=0.0,
        le=24.0,
        description="Optional simulated hour of day (0.0 to 24.0) to test time progression"
    )
) -> HeatmapResponse:
    """
    Computes real-time dynamic crowd density and risk classifications across 30 campus facilities.
    """
    data = calculate_live_crowd_density(simulated_hour)
    return HeatmapResponse(**data)
