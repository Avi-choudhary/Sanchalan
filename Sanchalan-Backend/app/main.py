"""FastAPI Application Entry Point & Server Configuration."""

import logging
from contextlib import asynccontextmanager
from typing import Dict, Any, Optional
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import (
    PROJECT_NAME,
    VERSION,
    DESCRIPTION,
    API_PREFIX,
    CORS_ORIGINS,
    DEBUG,
)
from app.api.router import api_router
from app.core.heatmap_engine import calculate_live_crowd_density
from app.core.gis_engine import get_campus_locations, get_campus_zones
from app.core.weather_engine import get_current_weather
from app.db.session import is_database_connected

# Configure standard logging
logging.basicConfig(
    level=logging.INFO if not DEBUG else logging.DEBUG,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown event lifecycle."""
    logger.info(f"Starting {PROJECT_NAME} v{VERSION}...")
    db_status = is_database_connected()
    if db_status:
        logger.info("Database connection active.")
    else:
        logger.info("Operating in standalone GeoJSON fallback mode.")
    yield
    logger.info("Shutting down API server...")


app = FastAPI(
    title=PROJECT_NAME,
    version=VERSION,
    description=DESCRIPTION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

# CORS Middleware Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS if CORS_ORIGINS != ["*"] else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# ROOT & SYSTEM HEALTH ENDPOINTS
# ============================================================

@app.get("/", tags=["System"])
async def root() -> Dict[str, Any]:
    """Root metadata and API status overview."""
    return {
        "title": PROJECT_NAME,
        "version": VERSION,
        "status": "online",
        "docs_url": "/docs",
        "api_v1_prefix": API_PREFIX,
        "database_connected": is_database_connected(),
        "endpoints": {
            "crowd_evaluation": f"{API_PREFIX}/evaluate",
            "scenario_simulation": f"{API_PREFIX}/simulation/run",
            "campus_gis": f"{API_PREFIX}/gis",
            "heatmap": f"{API_PREFIX}/heatmap/crowd-density",
            "sustainability": f"{API_PREFIX}/sustainability/report/multi-zone",
            "weather": f"{API_PREFIX}/weather/latest",
        },
    }


@app.get("/health", tags=["System"])
@app.get(f"{API_PREFIX}/health", tags=["System"])
async def health_check() -> Dict[str, Any]:
    """Comprehensive health check probe."""
    return {
        "status": "healthy",
        "version": VERSION,
        "database_connected": is_database_connected(),
    }


# ============================================================
# COMPATIBILITY ROUTE ALIASES (For Direct Frontend Integration)
# ============================================================

@app.get("/api/crowd-density", tags=["Heatmap Compatibility"])
async def legacy_crowd_density(simulated_hour: Optional[float] = Query(None, ge=0.0, le=24.0)):
    """Direct compatibility route for heatmap UI clients requesting /api/crowd-density."""
    return calculate_live_crowd_density(simulated_hour)


@app.get("/locations", tags=["GIS Compatibility"])
async def legacy_locations():
    """Direct compatibility route for GIS clients requesting /locations."""
    return get_campus_locations()


@app.get("/zones", tags=["GIS Compatibility"])
async def legacy_zones():
    """Direct compatibility route for GIS clients requesting /zones."""
    return get_campus_zones()


@app.get("/weather/latest", tags=["Weather Compatibility"])
async def legacy_weather():
    """Direct compatibility route for weather clients requesting /weather/latest."""
    return get_current_weather()


# ============================================================
# MASTER VERSIONED API ROUTER MOUNT
# ============================================================

app.include_router(api_router, prefix=API_PREFIX)
