"""Application configuration and environment settings."""

import os
from pathlib import Path
from typing import List
from dotenv import load_dotenv

# Base directory for the project
BASE_DIR = Path(__file__).resolve().parent.parent
APP_DIR = Path(__file__).resolve().parent
DATA_DIR = APP_DIR / "data"

# Load .env file from the root directory
load_dotenv(BASE_DIR / ".env")

# Project Metadata
PROJECT_NAME: str = os.getenv("PROJECT_NAME", "Campus Event Command Center & Sustainability API")
VERSION: str = os.getenv("VERSION", "1.0.0")
DESCRIPTION: str = (
    "Integrated API platform for crowd dynamics estimation, spatial GIS metrics, "
    "real-time heatmaps, and resource sustainability optimization (SIH GGSIPU2612)."
)
API_PREFIX: str = os.getenv("API_PREFIX", "/api/v1")
DEBUG: bool = os.getenv("DEBUG", "False").lower() in ("true", "1", "yes")

# Server Configuration
SERVER_HOST: str = os.getenv("SERVER_HOST", "0.0.0.0")
SERVER_PORT: int = int(os.getenv("SERVER_PORT", "8000"))

# CORS Configuration
_cors_raw = os.getenv("CORS_ORIGINS", "*")
if _cors_raw == "*":
    CORS_ORIGINS: List[str] = ["*"]
else:
    CORS_ORIGINS: List[str] = [origin.strip() for origin in _cors_raw.split(",") if origin.strip()]

# Database Configuration
DB_USER: str = os.getenv("DB_USER", "postgres")
DB_PASSWORD: str = os.getenv("DB_PASSWORD", "postgres")
DB_HOST: str = os.getenv("DB_HOST", "localhost")
DB_PORT: str = os.getenv("DB_PORT", "5432")
DB_NAME: str = os.getenv("DB_NAME", "campus_gis")

# Construct DATABASE_URL or read directly
DATABASE_URL: str = os.getenv(
    "DATABASE_URL",
    f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)

# OpenWeatherMap API Configuration
OPENWEATHER_API_KEY: str = os.getenv("OPENWEATHER_API_KEY", "")
OPENWEATHER_CITY: str = os.getenv("OPENWEATHER_CITY", "Delhi")

# ML Model Configuration
ML_MODEL_PATH: str = os.getenv("ML_MODEL_PATH", "")
