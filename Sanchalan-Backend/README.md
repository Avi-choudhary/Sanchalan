# 🏛️ Campus Event Command Center & Sustainability Backend

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?style=flat&logo=FastAPI&logoColor=white)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.11%20%7C%203.12%20%7C%203.13-blue.svg?logo=python&logoColor=white)](https://www.python.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg?logo=docker&logoColor=white)](https://www.docker.com/)

A unified, high-performance, production-ready backend for the **Campus Event Command Center & Smart Urban Sustainability Platform (SIH GGSIPU2612)**.

This platform unifies:
1. 🧠 **ML Turnout & Stampede Risk Engine**: Turnout prediction, spatial density modeling, gate ingress throughput, queue wait estimation, and recommendation actions.
2. 🗺️ **Campus GIS & Spatial Layer**: Digitized campus zones, geodesic boundary polygons, entrance gates, and facility landmarks (with PostGIS & zero-config GeoJSON fallback).
3. 🌡️ **Live Heatmap & Crowd Density API**: Real-time dynamic occupancy simulation across 30 campus zones with diurnal modeling.
4. 🌱 **Sustainability & Resource Optimization**: Per-capita resource calculator (potable water, sanitation stalls, electrical load, solid waste bins) and a 0–100 Sustainability Scorecard.
5. ⛅ **Weather Telemetry & Scenario Injector**: Live weather ingestion from OpenWeatherMap API and demo event simulation.

---

## 📐 Architecture Overview

```mermaid
graph TD
    Client[Frontend Dashboard / Heatmap / Mobile App] -->|HTTP / JSON (CORS Enabled)| App[FastAPI Application (app/main.py)]
    
    subgraph Master Router [/api/v1]
        App --> EvalRoute[Crowd Evaluation & ML (/evaluate)]
        App --> SimRoute[Scenario Simulation (/simulation)]
        App --> GisRoute[GIS & Spatial Data (/gis)]
        App --> HeatRoute[Live Heatmap (/heatmap)]
        App --> SustRoute[Sustainability & Utilities (/sustainability)]
        App --> WeathRoute[Weather Telemetry (/weather)]
    end

    subgraph Computational Core
        EvalRoute --> MLEngine[ML Engine (Turnout, Density, Gates, Risk)]
        SimRoute --> MLEngine
        GisRoute --> GISEngine[GIS Engine (PostGIS & GeoJSON Provider)]
        HeatRoute --> HeatmapEngine[Heatmap Engine (30-Zone Dynamic Occupancy)]
        SustRoute --> SustEngine[Sustainability Engine (Water, Power, Sanitation, Waste)]
        WeathRoute --> WeatherEngine[Weather Engine (Live & Scenario Injector)]
    end

    subgraph Data & Storage
        GISEngine --> DB[(PostgreSQL + PostGIS)]
        GISEngine --> GeoFiles[GeoJSON Datasets (app/data/)]
    end
```

---

## 📁 Project Structure

```
├── app/
│   ├── __init__.py
│   ├── main.py                     # FastAPI entry point, CORS, health checks, route aliases
│   ├── config.py                   # Central settings, environment variables & paths
│   ├── api/
│   │   ├── __init__.py
│   │   ├── router.py               # Master API Router (/api/v1)
│   │   └── endpoints/
│   │       ├── evaluate.py         # Crowd evaluation & comprehensive assessments
│   │       ├── simulation.py       # What-if scenario testing
│   │       ├── gis.py              # Geospatial locations, zones & boundaries
│   │       ├── heatmap.py          # Real-time crowd density heatmap
│   │       ├── sustainability.py   # Resource calculations & sustainability scorecard
│   │       └── weather.py          # Weather observation & demo injection
│   ├── core/
│   │   ├── ml_engine.py            # ML crowd prediction, gate flow, queue & stampede risk
│   │   ├── sustainability_engine.py# Water, sanitation, power & waste formulas + scorecard
│   │   ├── gis_engine.py           # GeoJSON data provider & PostGIS interface
│   │   ├── heatmap_engine.py       # 30-zone dynamic crowd model & risk classification
│   │   └── weather_engine.py       # OpenWeatherMap client & scenario injector
│   ├── db/
│   │   ├── session.py              # SQLAlchemy connection pool with automatic fallback
│   │   └── schema.sql              # PostgreSQL / PostGIS database schema
│   ├── schemas/
│   │   ├── event.py                # Pydantic models for events, crowd, gates & risk
│   │   ├── gis.py                  # Pydantic models for spatial locations & zones
│   │   ├── heatmap.py              # Pydantic models for heatmap status
│   │   ├── sustainability.py       # Pydantic models for utility reports & scorecards
│   │   └── weather.py              # Pydantic models for weather observations
│   └── data/
│       ├── campus.geojson          # Campus spatial boundary polygons
│       ├── campus_locations.geojson# 30+ mapped campus facilities & gates
│       ├── campus_locations.csv    # Tabular campus points
│       ├── zone_polygons.geojson   # Digitized event zone boundaries
│       └── simulation_input.json   # Simulation baseline template
├── scripts/                        # Data processing and verification utilities
├── tests/                          # Comprehensive unit and integration test suite
│   ├── test_api_endpoints.py
│   ├── test_ml_engine.py
│   └── test_sustainability.py
├── .env.example                    # Environment variable template
├── .gitignore                      # Git ignore rules
├── Dockerfile                      # Production Docker container definition
├── docker-compose.yml              # Complete container stack (FastAPI + PostGIS)
├── requirements.txt                # Python package dependencies
├── run.py                          # Local server launcher
└── README.md                       # Documentation & frontend connection guide
```

---

## 🚀 Quickstart & Installation

### Option 1: Standalone Local Setup (No DB Required)

The backend features an **automatic standalone fallback mode** — it operates out of the box using bundled GeoJSON datasets without needing PostgreSQL/PostGIS installed!

1. **Clone the repository and enter the directory**:
   ```bash
   git clone <your-repo-url>
   cd final-backend
   ```

2. **Create and activate a virtual environment**:
   ```bash
   # Windows (PowerShell)
   python -m venv venv
   .\venv\Scripts\Activate.ps1

   # Linux / macOS
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Start the API server**:
   ```bash
   python run.py
   # OR
   uvicorn app.main:app --reload --port 8000
   ```

5. **Open interactive Swagger documentation**:
   - 📖 **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
   - 📑 **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

### Option 2: Docker & Docker Compose (Full Stack with PostGIS)

To run the backend alongside a dedicated PostgreSQL + PostGIS database:

```bash
docker-compose up --build -d
```

The containerized FastAPI application will start on `http://localhost:8000` with PostGIS on port `5432`.

---

## 🧪 Running Tests

Run the complete automated test suite (26 unit and endpoint integration tests):

```bash
python -m unittest discover -s tests -p "test_*.py" -v
```

---

## 📚 API Endpoints Reference

### 1. Crowd Dynamics & ML Evaluation (`/api/v1/evaluate`)
| Method | Path | Description |
|---|---|---|
| `POST` | `/api/v1/evaluate/` | Complete crowd evaluation: predicted turnout, spatial density, gate flow, queue dynamics, stampede risk, and recommendation action. |
| `POST` | `/api/v1/evaluate/member5` | Compact turnout payload (`{"predicted_turnout": int}`) for the sustainability module. |
| `POST` | `/api/v1/evaluate/comprehensive` | Unified evaluation combining both crowd dynamics AND multi-zone sustainability calculations in a single call. |

### 2. Scenario Simulation (`/api/v1/simulation`)
| Method | Path | Description |
|---|---|---|
| `POST` | `/api/v1/simulation/run` | Run what-if scenario testing (gate closures, surge turnouts, weather shifts). |

### 3. Campus GIS & Spatial Data (`/api/v1/gis`)
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/gis/locations` | All mapped campus landmarks (gates, canteens, parking lots, halls) with coordinates. |
| `GET` | `/api/v1/gis/zones` | Campus event zones with geodesic area ($m^2$), crowd capacity, weights, and GeoJSON polygon geometry. |
| `GET` | `/api/v1/gis/boundaries` | Complete campus boundary GeoJSON collection. |
| `GET` | `/api/v1/gis/simulation-input` | Precomputed baseline simulation input template. |

### 4. Real-Time Crowd Heatmap (`/api/v1/heatmap` or `/api/crowd-density`)
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/heatmap/crowd-density` | Live dynamic crowd density across 30 campus facilities with occupancy % and risk status (`NORMAL`, `HIGH`, `CRITICAL`). |
| `GET` | `/api/crowd-density` | Direct compatibility alias for legacy/direct frontend heatmap clients. |

### 5. Sustainability & Resource Optimization (`/api/v1/sustainability`)
| Method | Path | Description |
|---|---|---|
| `POST` | `/api/v1/sustainability/report` | Single-zone sustainability scorecard & resource requirement breakdown (water, toilets, power, waste bins). |
| `POST` | `/api/v1/sustainability/report/multi-zone` | Multi-zone crowd footfall distribution, resource gap analysis, and overall campus sustainability scorecard (0–100). |

### 6. Weather & Sensor Telemetry (`/api/v1/weather`)
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/weather/latest` | Current weather observation for campus. |
| `POST` | `/api/v1/weather/inject` | Inject simulated weather condition (e.g. heavy rain) for live scenario demonstration. |
| `POST` | `/api/v1/weather/reset` | Clear simulation override and restore live observation. |

---

## 🔌 Frontend Connection Guide

This backend has **CORS enabled by default** for all origins (`*`) and supports both standard JSON payloads and query parameters.

### Example 1: Fetching Live Heatmap Data (React / Leaflet / Mapbox)

```javascript
// Fetch 30-zone dynamic crowd density
async function fetchHeatmapData() {
  const response = await fetch("http://localhost:8000/api/v1/heatmap/crowd-density");
  const data = await response.json();
  
  console.log(`Updated at: ${data.timestamp}, Total zones: ${data.total_active_zones}`);
  data.zones.forEach((zone) => {
    console.log(`${zone.zone_name}: ${zone.occupancy_percentage}% (${zone.risk_level})`);
  });
  return data.zones;
}
```

### Example 2: Evaluating a Planned Event

```javascript
async function evaluateCampusEvent() {
  const payload = {
    event: {
      registered_count: 10000,
      vip_weight: 1.0,
      event_category: "festival",
      day_of_week: 6,
      weather_score: 0.9,
      event_duration_hours: 4.0,
      arrival_window_minutes: 60.0
    },
    gis: {
      zones: [
        {
          zone_id: "Z001",
          name: "Anugoonj Main Event Ground",
          area_m2: 8208.06,
          weight: 0.7,
          max_capacity: 16416
        },
        {
          zone_id: "Z002",
          name: "Old Convocation Ground",
          area_m2: 3902.13,
          weight: 0.3,
          max_capacity: 7804
        }
      ],
      gates: [
        { gate_id: "G1", width_m: 6.0, is_active: true },
        { gate_id: "G2", width_m: 4.0, is_active: true }
      ],
      corridors: []
    }
  };

  const response = await fetch("http://localhost:8000/api/v1/evaluate/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const evaluation = await response.json();
  console.log("Predicted Turnout:", evaluation.predicted_turnout);
  console.log("Stampede Risk Level:", evaluation.spatial.risk_level);
  console.log("Recommendation:", evaluation.recommendation.message);
}
```

### Example 3: Sustainability & Resource Optimization Calculation

```javascript
async function calculateSustainability(predictedTurnout, zones) {
  const payload = {
    predicted_turnout: predictedTurnout,
    zones: zones,
    capacities: {
      "Z001": {
        water_liters_available: 20000.0,
        toilets_available: 25,
        power_kw_available: 250.0,
        waste_bins_available: 15
      }
    }
  };

  const response = await fetch("http://localhost:8000/api/v1/sustainability/report/multi-zone", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const report = await response.json();
  console.log("Overall Sustainability Score:", report.overall_sustainability_score);
  return report.zone_reports;
}
```

---

## ⚙️ Environment Variables

Create a `.env` file in the project root:

```env
PROJECT_NAME="Campus Event Command Center & Sustainability API"
VERSION="1.0.0"
API_PREFIX="/api/v1"
DEBUG=True

SERVER_HOST="0.0.0.0"
SERVER_PORT=8000
CORS_ORIGINS="*"

# PostgreSQL & PostGIS (Optional for local development)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/campus_gis"

# OpenWeatherMap API Key (Optional)
OPENWEATHER_API_KEY=""
OPENWEATHER_CITY="Delhi"
```

---

## 🛡️ License

This project is licensed under the MIT License.
