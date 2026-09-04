/**
 * Campus GeoJSON Data & Tactical Spatial Markers
 * Synchronized with Sanchalan Backend GIS Engine (GGSIPU Campus).
 */

import campusZonesRaw from './campus-zones.json';

export const CAMPUS_CENTER = [28.5948, 77.0192]; // [lat, lng] - GGSIPU Dwarka Campus Center
export const DEFAULT_ZOOM = 16.5;

// Initial capacity and metadata lookup
const ZONE_METADATA = {
  Z001: { capacity: 16416, description: "Primary festival arena with wide perimeter crowd channels." },
  Z002: { capacity: 7804, description: "Secondary open venue ground for large assembly and exhibitions." },
  Z003: { capacity: 2380, description: "Tiered seating outdoor amphitheatre." },
  Z004: { capacity: 3507, description: "New auditorium complex with open courtyard staging." },
  Z005: { capacity: 3906, description: "Main enclosed auditorium building and entrance foyer." },
  Z006: { capacity: 2380, description: "USICT hackathon and technical seminar facility." },
  Z007: { capacity: 2083, description: "Central food court, canteens, and dining plazas." },
  Z008: { capacity: 822, description: "Student recreation and open-air seating area." },
  Z009: { capacity: 1458, description: "Perimeter green buffer and park area." },
  P001: { capacity: 120, description: "D-Block faculty and attendee parking." },
  P002: { capacity: 100, description: "B-Block transit vehicle parking." },
  P003: { capacity: 100, description: "C-Block auxiliary parking bay." },
  P004: { capacity: 120, description: "Block A main parking zone." },
  P005: { capacity: 90, description: "Dedicated visitor vehicle parking." },
  P006: { capacity: 30, description: "Secured VVIP & dignitary parking." },
  P007: { capacity: 200, description: "Main student 2-wheeler and 4-wheeler parking lot." },
  P008: { capacity: 150, description: "Motorcycle designated parking bay." }
};

export const CAMPUS_GEOJSON = {
  type: "FeatureCollection",
  features: (campusZonesRaw.features || []).map((feature) => {
    const zid = feature.properties.zone_id;
    const meta = ZONE_METADATA[zid] || { capacity: 1000, description: "Operational monitoring sector" };
    return {
      type: "Feature",
      id: zid,
      properties: {
        id: zid,
        name: feature.properties.zone_name,
        zone_type: feature.properties.zone_type,
        riskScore: 20,
        density: 1.1,
        headcount: Math.round(meta.capacity * 0.25),
        capacity: meta.capacity,
        status: "safe",
        description: meta.description
      },
      geometry: feature.geometry
    };
  })
};

export const CAMPUS_MARKERS = [
  {
    id: "marker-gate-1",
    name: "GATE 1 (MAIN)",
    position: [28.593425, 77.022147],
    status: "safe",
    type: "gate"
  },
  {
    id: "marker-gate-2",
    name: "GATE 2",
    position: [28.595000, 77.021916],
    status: "caution",
    type: "gate"
  },
  {
    id: "marker-health-centre",
    name: "HEALTH CENTRE (TRIAGE)",
    position: [28.594456, 77.019555],
    status: "safe",
    type: "emergency"
  },
  {
    id: "marker-generator",
    name: "BACKUP GENERATOR",
    position: [28.593384, 77.019147],
    status: "safe",
    type: "infrastructure"
  },
  {
    id: "marker-main-audi",
    name: "MAIN AUDITORIUM",
    position: [28.594729, 77.014694],
    status: "critical",
    type: "venue"
  }
];
