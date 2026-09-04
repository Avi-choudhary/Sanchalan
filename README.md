# Sanchalan (संचालन): Predict. Optimize. Sustain.

> **AI-Powered Campus Crowd Dynamics & Sustainability Command Center**  
> An integrated spatial intelligence platform that combines predictive ML turnout models, GIS bottleneck detection, continuous thermal crowd density heatmaps, and CPHEEO multi-zone resource optimization for mega-campus events.

---

## 🏛️ Project Architecture

```
Sanchalan/
├── Sanchalan-Backend/          # FastAPI REST API & Geospatial ML Engine (Python 3.10+)
│   ├── app/
│   │   ├── api/routes/         # REST Endpoints (/evaluate, /heatmap, /gis, /weather)
│   │   ├── core/               # Spatial analysis, physics queue, ML algorithms
│   │   ├── data/               # Digitized GGSIPU Dwarka campus GeoJSON & facility data
│   │   ├── db/                 # PostgreSQL / PostGIS spatial database engine
│   │   ├── models/             # SQLAlchemy ORM models
│   │   └── schemas/            # Pydantic v2 request & response contracts
│   ├── tests/                  # Automated unit and integration test suite
│   ├── Dockerfile              # Backend containerization
│   └── run.py                  # Server runner
│
└── Sanchalan-Frontend/         # Command Center Web Application (React 18 + Vite 5)
    ├── src/
    │   ├── api/                # API client, live polling stream, simulation hooks
    │   ├── components/
    │   │   ├── common/         # Atomic UI primitives, navigation, gauges
    │   │   ├── live/           # Leaflet dynamic thermal canvas heatmap, sidebars
    │   │   ├── simulation/     # Parameter controls, 3D interactive model map
    │   │   └── report/         # Minimalist USICT schematic, expandable rows
    │   ├── data/               # Real GGSIPU Dwarka polygons (Z001-Z009, P001-P008)
    │   ├── pages/              # Landing, Login, Signup, Dashboard, Live, Report
    │   └── utils/              # jsPDF audit report generator
    ├── .env.example            # Environment variables template
    └── package.json            # Dependencies and build scripts
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Python:** 3.10 or higher
- **Node.js:** 18.0.0 or higher (`npm` v9+)

### 2. Backend Setup (FastAPI)
```bash
cd Sanchalan-Backend

# (Optional) Create virtual environment
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the API server
python run.py
```
> The backend server will start on `http://localhost:8000`.  
> Interactive Swagger API documentation: `http://localhost:8000/docs`.

### 3. Frontend Setup (React + Vite)
```bash
cd Sanchalan-Frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Launch dev server
npm run dev
```
> The command center web app will start on `http://localhost:3000`.

---

## 🛰️ Key Features

1. **Interactive 3D Simulation Console (`/dashboard`):**
   - Two-stage lifecycle: Static Blueprint Masterplan setup mode -> Interactive 3D Model generation on **"RUN SIMULATION"**.
   - Real-time simulation of turnout, gate capacities, barrier configurations, stampede risks, and utility demands.

2. **Live Monitoring Command Room (`/live`):**
   - High-performance continuous thermal crowd density heatmap on Leaflet.
   - Real-time telemetry streaming from FastAPI with live zone health scores, incident feeds, and sensor latency tracking.

3. **Event Safety & Resource Audit Dossier (`/report`):**
   - Minimalist CAD blueprint schematic of USICT / GGSIPU Sector 16-C.
   - Real **"DOWNLOAD AUDIT PDF"** generator creating publication-grade operational reports.

---

## 🧪 Testing & Verification

### Backend Tests
```bash
cd Sanchalan-Backend
python -m unittest discover tests
```
*Expected: 26/26 unit tests passed.*

### Frontend Production Build
```bash
cd Sanchalan-Frontend
npm run build
```
*Expected: Clean Vite production bundle compilation.*

---

## 🔒 Security & Deployment Notes
- All sensitive credentials and database connection strings use environment variables (`.env`).
- `.gitignore` files are pre-configured to exclude all node modules, build artifacts, environment files, and local logs.
- Standalone GeoJSON fallback mode is enabled so the platform runs seamlessly even without a live PostGIS instance.
