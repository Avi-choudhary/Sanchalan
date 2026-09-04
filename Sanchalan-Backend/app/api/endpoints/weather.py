"""Weather and environmental monitoring API endpoints."""

from fastapi import APIRouter
from app.schemas.weather import WeatherObservation, WeatherInjectionRequest
from app.core.weather_engine import (
    get_current_weather,
    inject_simulated_weather,
    clear_weather_injection,
)

router = APIRouter()


@router.get("/latest", response_model=WeatherObservation, summary="Get Latest Weather Observation")
async def get_latest_weather() -> WeatherObservation:
    """Returns the latest live or simulated weather reading for the campus."""
    data = get_current_weather()
    return WeatherObservation(**data)


@router.post("/inject", response_model=WeatherObservation, summary="Inject Simulated Weather Event")
async def inject_weather(payload: WeatherInjectionRequest) -> WeatherObservation:
    """
    Sets a simulated weather reading (e.g. heavy rain, extreme heat) for testing and scenario demonstrations.
    """
    data = inject_simulated_weather(
        temperature_c=payload.temperature_c or 30.0,
        humidity_percent=payload.humidity_percent or 60,
        weather_condition=payload.weather_condition or "Rain",
        description=payload.description or "Simulated weather condition",
    )
    return WeatherObservation(**data)


@router.post("/reset", response_model=WeatherObservation, summary="Reset Weather to Live Observation")
async def reset_weather() -> WeatherObservation:
    """Clears simulated weather override and restores live weather observation."""
    clear_weather_injection()
    data = get_current_weather()
    return WeatherObservation(**data)
