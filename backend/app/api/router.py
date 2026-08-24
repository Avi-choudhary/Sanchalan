# Master API router aggregating sub-routes

from fastapi import APIRouter
from app.api.endpoints import evaluate, simulation, gis

api_router = APIRouter()

api_router.include_router(evaluate.router, prefix="/evaluate", tags=["Evaluation"])
api_router.include_router(simulation.router, prefix="/simulation", tags=["Simulation"])
api_router.include_router(gis.router, prefix="/gis", tags=["GIS"])
