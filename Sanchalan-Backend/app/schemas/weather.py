"""Weather and environmental monitoring Pydantic schemas."""

from typing import Optional
from pydantic import BaseModel, Field


class WeatherObservation(BaseModel):
    temperature_c: float = Field(..., description="Temperature in Celsius")
    humidity_percent: int = Field(..., description="Relative humidity percentage")
    weather_condition: str = Field(..., description="Main weather condition (Clear, Clouds, Rain, etc.)")
    description: str = Field(..., description="Detailed weather condition description")
    timestamp: Optional[str] = Field(None, description="Observation timestamp")
    is_simulated: bool = Field(False, description="Flag indicating if the reading is simulated")


class WeatherInjectionRequest(BaseModel):
    temperature_c: Optional[float] = Field(32.0, description="Injected temperature in Celsius")
    humidity_percent: Optional[int] = Field(65, description="Injected humidity percentage")
    weather_condition: Optional[str] = Field("Rain", description="Injected weather condition, e.g., 'Rain', 'Thunderstorm'")
    description: Optional[str] = Field("Simulated thunderstorm event", description="Detailed description")
