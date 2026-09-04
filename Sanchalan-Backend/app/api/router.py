"""Master API router aggregating all domain sub-routers."""

from fastapi import APIRouter

from app.api.endpoints import (
    evaluate,
    simulation,
    gis,
    heatmap,
    sustainability,
    weather,
)

api_router = APIRouter()

api_router.include_router(evaluate.router, prefix="/evaluate", tags=["Crowd Dynamics & ML Evaluation"])
api_router.include_router(simulation.router, prefix="/simulation", tags=["Scenario Simulation"])
api_router.include_router(gis.router, prefix="/gis", tags=["GIS & Spatial Campus Data"])
api_router.include_router(heatmap.router, prefix="/heatmap", tags=["Live Heatmap & Crowd Density"])
api_router.include_router(sustainability.router, prefix="/sustainability", tags=["Sustainability & Resource Optimization"])
api_router.include_router(weather.router, prefix="/weather", tags=["Weather & Environmental Telemetry"])
