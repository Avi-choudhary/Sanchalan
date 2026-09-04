"""Weather ingestion, simulation and real-time monitoring engine."""

import logging
import os
import time
from typing import Dict, Any, Optional
import requests

from app.config import OPENWEATHER_API_KEY, OPENWEATHER_CITY
from app.db.session import get_db_connection

logger = logging.getLogger(__name__)

# In-memory storage for simulated weather injection
_INJECTED_WEATHER: Optional[Dict[str, Any]] = None


def fetch_live_weather(city: Optional[str] = None) -> Dict[str, Any]:
    """Fetches real-time weather from OpenWeatherMap API."""
    target_city = city or OPENWEATHER_CITY or "Delhi"
    api_key = OPENWEATHER_API_KEY

    if not api_key:
        logger.info("OPENWEATHER_API_KEY not configured. Generating realistic fallback observation.")
        return generate_realistic_fallback_weather(target_city)

    url = f"https://api.openweathermap.org/data/2.5/weather?q={target_city}&appid={api_key}&units=metric"
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            data = response.json()
            return {
                "temperature_c": round(data["main"]["temp"], 1),
                "humidity_percent": int(data["main"]["humidity"]),
                "weather_condition": data["weather"][0]["main"],
                "description": data["weather"][0]["description"],
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
                "is_simulated": False,
            }
        else:
            logger.warning(f"OpenWeatherMap returned {response.status_code}: {response.text}")
    except Exception as e:
        logger.warning(f"Failed to fetch live weather from API: {e}")

    return generate_realistic_fallback_weather(target_city)


def generate_realistic_fallback_weather(city: str) -> Dict[str, Any]:
    """Generates realistic weather observation when live API is unreachable."""
    hour = time.localtime().tm_hour
    # Diurnal temperature cycle
    temp = 24.0 + (10.0 if (12 <= hour <= 16) else (4.0 if (8 <= hour <= 20) else 0.0))
    humidity = 55 if (12 <= hour <= 16) else 70

    return {
        "temperature_c": round(temp, 1),
        "humidity_percent": humidity,
        "weather_condition": "Clear",
        "description": "Clear sky (baseline)",
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "is_simulated": True,
    }


def get_current_weather() -> Dict[str, Any]:
    """
    Retrieves the active weather observation.
    Prioritizes injected demo weather, then PostGIS DB latest entry, then live API.
    """
    global _INJECTED_WEATHER
    if _INJECTED_WEATHER:
        return _INJECTED_WEATHER

    # Check database if available
    conn = get_db_connection()
    if conn:
        try:
            from sqlalchemy import text
            with conn:
                result = conn.execute(text(
                    "SELECT temperature_c, humidity_percent, weather_condition, description, timestamp "
                    "FROM live_weather_log ORDER BY timestamp DESC LIMIT 1"
                ))
                row = result.fetchone()
                if row:
                    data = dict(row._mapping)
                    data["is_simulated"] = False
                    data["timestamp"] = str(data.get("timestamp", ""))
                    return data
        except Exception as e:
            logger.warning(f"Database query for weather log failed: {e}")

    return fetch_live_weather()


def inject_simulated_weather(
    temperature_c: float,
    humidity_percent: int,
    weather_condition: str,
    description: str
) -> Dict[str, Any]:
    """Sets a simulated weather condition for testing and demonstrations."""
    global _INJECTED_WEATHER
    _INJECTED_WEATHER = {
        "temperature_c": float(temperature_c),
        "humidity_percent": int(humidity_percent),
        "weather_condition": str(weather_condition),
        "description": str(description),
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "is_simulated": True,
    }

    # Record to DB if available
    conn = get_db_connection()
    if conn:
        try:
            from sqlalchemy import text
            with conn:
                conn.execute(text(
                    """
                    INSERT INTO live_weather_log (temperature_c, humidity_percent, weather_condition, description)
                    VALUES (:temp, :hum, :cond, :desc)
                    """
                ), {
                    "temp": temperature_c,
                    "hum": humidity_percent,
                    "cond": weather_condition,
                    "desc": description,
                })
        except Exception as e:
            logger.warning(f"Could not persist injected weather to DB: {e}")

    return _INJECTED_WEATHER


def clear_weather_injection() -> None:
    """Resets weather injection back to live/automatic observation."""
    global _INJECTED_WEATHER
    _INJECTED_WEATHER = None
