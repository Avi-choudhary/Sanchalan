# Sanchalan Frontend — Campus Command Center & Sustainability Intelligence UI

> **Sanchalan (संचालन): Predict. Optimize. Sustain.**  
> High-performance command center web application for real-time crowd dynamics monitoring, spatial bottleneck evaluation, and predictive campus resource optimization.

---

## Overview

Sanchalan Frontend provides an interactive operations command console for campus authorities and event coordinators:
1. **Interactive Multi-Variable Simulation (Dashboard):** Fine-tune attendee turnout, gate widths, barrier routing, and staff deployment to simulate crowd stampede risks and utility requirements in real time.
2. **Live Monitoring Command Room:** Leaflet-powered GIS campus map featuring real GGSIPU Dwarka campus zone polygons (Z001–Z009), color-coded by live risk score (Sage `<30%`, Ochre `30–70%`, Clay `>70%`), with reactive sidebars for incident logs and zone health metrics.
3. **Sustainability & Safety Audit Report:** Multi-zone utility demand projections (potable water, sanitation stalls, electrical load, waste bins) with 0–100 sustainability scorecard.

---

## Tech Stack

- **Framework:** React 18 (Vite 5)
- **Routing:** React Router v6
- **Styling:** Tailwind CSS + Vanilla CSS Tokens (Dark Command Center Design System)
- **Mapping & GIS:** Leaflet & React-Leaflet with CARTO Dark basemaps and GeoJSON polygon vectors
- **Animations:** Framer Motion
- **Icons & Typography:** Google Fonts (Outfit, Inter, JetBrains Mono) & Google Material Symbols

---

## Project Structure

```
Sanchalan-Frontend/
├── .env.example              # Environment variables template
├── .gitignore                # Production git ignore rules
├── index.html                # Entry point HTML
├── package.json              # Project dependencies & scripts
├── vite.config.js            # Vite build configuration
└── src/
    ├── api/
    │   ├── client.js         # Central HTTP client with configurable base URL & timeout
    │   ├── simulation.js     # Simulation API integration & normalization
    │   └── liveFeed.js       # Live telemetry polling & GeoJSON property synchronization
    ├── components/
    │   ├── common/           # Universal UI primitives (TopNavBar, MetricCard, CircularGauge, etc.)
    │   ├── live/             # Live Monitoring components (CampusMap, ZoneCard, AlertsSidebar)
    │   ├── report/           # Audit report accordion components
    │   └── simulation/       # Simulation controls & SustainabilityScorecard
    ├── data/
    │   ├── campus-zones.geojson # Digitized GGSIPU Dwarka campus zone polygons
    │   └── campusGeoJson.js  # Campus coordinates, metadata, and tactical markers
    └── pages/
        ├── LandingPage.jsx   # Public overview with parallax blueprint
        ├── LoginPage.jsx     # Terminal authentication
        ├── SignupPage.jsx    # Terminal access request
        ├── DashboardPage.jsx # Multi-variable scenario simulation console
        ├── LiveMonitoringPage.jsx # Real-time Leaflet GIS monitoring room
        └── ReportPage.jsx    # Comprehensive safety & resource audit dossier
```

---

## Getting Started

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Sanchalan Backend**: FastAPI server running on `http://localhost:8000`

### 2. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Ensure `VITE_API_BASE_URL` points to your backend instance:
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_LIVE_POLL_INTERVAL_MS=3500
```

### 4. Development Server
Start the local development server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 5. Production Build
Compile optimized production bundle:
```bash
npm run build
```
Preview the production build:
```bash
npm run preview
```

---

## Connecting to Sanchalan Backend

The frontend communicates with the FastAPI backend through standardized endpoints:
- `POST /api/v1/evaluate/comprehensive`: Multi-variable simulation and crowd dynamics evaluation.
- `GET /api/v1/heatmap/crowd-density`: Real-time telemetry feed polled every 3.5s.
- `GET /api/v1/gis/zones` & `GET /api/v1/gis/boundaries`: Spatial campus polygons and boundary coordinates.
- `GET /api/v1/weather/latest`: Live environmental conditions.

If the backend goes offline, the UI displays non-intrusive operational status badges and automatically recovers once connectivity is restored.
