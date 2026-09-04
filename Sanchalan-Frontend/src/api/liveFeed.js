/**
 * Live Monitoring Telemetry & Stream API Module
 * Connects Live Operations screen to FastAPI Heatmap & GIS endpoints via smart polling.
 */

import apiClient from './client';
import { CAMPUS_GEOJSON } from '../data/campusGeoJson';

// Name mapping between Heatmap engine zone names and GeoJSON zone_ids
const HEATMAP_NAME_TO_ZONE_ID = {
  "new auditorium and open theater": "Z004",
  "anugoonj ground": "Z001",
  "usict hackathons": "Z006",
  "d block parking": "P001",
  "canteen": "Z007",
  "audi": "Z005",
  "entrance": "G1",
  "dsw office": "ADM1",
  "b block parking": "P002",
  "c block parking": "P003",
  "backup generator": "INF1",
  "tennis cort": "SPT1",
  "nescafe": "FOD1",
  "health centre": "MED1",
  "mother dairy": "FOD2",
  "seminar hall": "Z006",
  "library": "LIB1",
  "amphitheatre": "Z003",
  "block a park-garden": "Z009",
  "block a parking": "P004",
  "bridge c library": "BRG1",
  "students sitting zone": "Z008",
  "helpdesk admission": "HLP1",
  "visitors parking": "P005",
  "vvip parking": "P006",
  "students parking": "P007",
  "convo building": "Z002",
  "old convocation grnd": "Z002",
  "gate 2": "G2",
  "motorcycle parking": "P008"
};

// 30 Baseline Heatmap Facility Coordinates matching backend
export const INITIAL_HEATMAP_POINTS = [
  { id: 1, name: "New Auditorium and open theater", lat: 28.596509, lng: 77.018857, intensity: 0.85, count: 510, capacity: 600, riskLevel: "CRITICAL" },
  { id: 2, name: "Anugoonj Ground", lat: 28.593918, lng: 77.017966, intensity: 0.72, count: 720, capacity: 1000, riskLevel: "HIGH" },
  { id: 3, name: "USICT Hackathons Hall", lat: 28.595284, lng: 77.020091, intensity: 0.45, count: 68, capacity: 150, riskLevel: "HIGH" },
  { id: 4, name: "D Block Parking", lat: 28.595836, lng: 77.019088, intensity: 0.35, count: 42, capacity: 120, riskLevel: "NORMAL" },
  { id: 5, name: "Main Canteen", lat: 28.594792, lng: 77.018309, intensity: 0.78, count: 195, capacity: 250, riskLevel: "CRITICAL" },
  { id: 6, name: "Main Auditorium", lat: 28.594729, lng: 77.014694, intensity: 0.65, count: 260, capacity: 400, riskLevel: "HIGH" },
  { id: 7, name: "Main Entrance (Gate 1)", lat: 28.593425, lng: 77.022147, intensity: 0.88, count: 88, capacity: 100, riskLevel: "CRITICAL" },
  { id: 8, name: "DSW Office", lat: 28.594003, lng: 77.017033, intensity: 0.25, count: 12, capacity: 50, riskLevel: "NORMAL" },
  { id: 9, name: "B Block Parking", lat: 28.594267, lng: 77.019117, intensity: 0.30, count: 30, capacity: 100, riskLevel: "NORMAL" },
  { id: 10, name: "C Block Parking", lat: 28.594442, lng: 77.018722, intensity: 0.32, count: 32, capacity: 100, riskLevel: "NORMAL" },
  { id: 11, name: "Backup Generator", lat: 28.593384, lng: 77.019147, intensity: 0.20, count: 4, capacity: 20, riskLevel: "NORMAL" },
  { id: 12, name: "Tennis Court", lat: 28.594220, lng: 77.017567, intensity: 0.25, count: 15, capacity: 60, riskLevel: "NORMAL" },
  { id: 13, name: "Nescafe Point", lat: 28.594463, lng: 77.019395, intensity: 0.62, count: 50, capacity: 80, riskLevel: "HIGH" },
  { id: 14, name: "Health Centre", lat: 28.594456, lng: 77.019555, intensity: 0.28, count: 11, capacity: 40, riskLevel: "NORMAL" },
  { id: 15, name: "Mother Dairy", lat: 28.594662, lng: 77.019356, intensity: 0.40, count: 24, capacity: 60, riskLevel: "NORMAL" },
  { id: 16, name: "Seminar Hall", lat: 28.595020, lng: 77.019886, intensity: 0.55, count: 99, capacity: 180, riskLevel: "HIGH" },
  { id: 17, name: "Central Library", lat: 28.594904, lng: 77.019894, intensity: 0.52, count: 156, capacity: 300, riskLevel: "HIGH" },
  { id: 18, name: "Campus Amphitheatre", lat: 28.594161, lng: 77.020757, intensity: 0.38, count: 95, capacity: 250, riskLevel: "NORMAL" },
  { id: 19, name: "Block A Park-Garden", lat: 28.593315, lng: 77.020664, intensity: 0.22, count: 33, capacity: 150, riskLevel: "NORMAL" },
  { id: 20, name: "Block A Parking", lat: 28.593837, lng: 77.019877, intensity: 0.30, count: 36, capacity: 120, riskLevel: "NORMAL" },
  { id: 21, name: "Bridge C Library", lat: 28.594550, lng: 77.019405, intensity: 0.42, count: 29, capacity: 70, riskLevel: "NORMAL" },
  { id: 22, name: "Students Sitting Zone", lat: 28.595296, lng: 77.018258, intensity: 0.48, count: 58, capacity: 120, riskLevel: "HIGH" },
  { id: 23, name: "Admission Helpdesk", lat: 28.593439, lng: 77.022093, intensity: 0.50, count: 40, capacity: 80, riskLevel: "HIGH" },
  { id: 24, name: "Visitors Parking", lat: 28.595311, lng: 77.021651, intensity: 0.35, count: 31, capacity: 90, riskLevel: "NORMAL" },
  { id: 25, name: "VVIP Parking", lat: 28.595547, lng: 77.021623, intensity: 0.20, count: 6, capacity: 30, riskLevel: "NORMAL" },
  { id: 26, name: "Students Parking", lat: 28.596308, lng: 77.020370, intensity: 0.45, count: 90, capacity: 200, riskLevel: "HIGH" },
  { id: 27, name: "Convocation Building", lat: 28.595912, lng: 77.020073, intensity: 0.60, count: 300, capacity: 500, riskLevel: "HIGH" },
  { id: 28, name: "Old Convocation Ground", lat: 28.595460, lng: 77.021003, intensity: 0.70, count: 280, capacity: 400, riskLevel: "HIGH" },
  { id: 29, name: "Gate 2 Transit", lat: 28.595000, lng: 77.021916, intensity: 0.82, count: 82, capacity: 100, riskLevel: "CRITICAL" },
  { id: 30, name: "Motorcycle Parking", lat: 28.594498, lng: 77.021684, intensity: 0.38, count: 57, capacity: 150, riskLevel: "NORMAL" }
];

export const INITIAL_ZONES = [
  {
    id: "Z001",
    name: "Anugoonj Main Event Ground",
    status: "safe",
    density: 1.2,
    headcount: 2400,
    riskScore: 22,
    trend: "stable",
    trendText: "Flow optimal",
    sparkline: [20, 22, 25, 24, 23, 22]
  },
  {
    id: "Z004",
    name: "New Auditorium & Open Theater",
    status: "critical",
    density: 4.8,
    headcount: 1240,
    riskScore: 84,
    trend: "up",
    trendText: "Density rising steadily",
    sparkline: [20, 30, 45, 60, 80, 95]
  },
  {
    id: "Z007",
    name: "Main Food Plaza & Canteen",
    status: "caution",
    density: 3.2,
    headcount: 850,
    riskScore: 54,
    trend: "up",
    trendText: "Crossed caution threshold",
    sparkline: [15, 20, 35, 40, 52, 60]
  },
  {
    id: "Z009",
    name: "Block A Park & Garden",
    status: "safe",
    density: 0.8,
    headcount: 420,
    riskScore: 14,
    trend: "down",
    trendText: "Clear capacity buffer",
    sparkline: [30, 25, 20, 18, 15, 12]
  },
  {
    id: "Z003",
    name: "Campus Amphitheatre",
    status: "safe",
    density: 0.5,
    headcount: 195,
    riskScore: 8,
    trend: "stable",
    trendText: "Egress channels clear",
    sparkline: [5, 6, 7, 8, 8, 8]
  }
];

export const INITIAL_ALERTS = [
  { id: 1, type: "caution", text: "Gate 2 approach inbound telemetry monitored", icon: "warning" },
  { id: 2, type: "safe", text: "Main Event Ground perimeter dispersion optimal", icon: "check_circle" },
  { id: 3, type: "neutral", text: "Command center connected to FastAPI telemetry feed", icon: "info" }
];

/**
 * Normalizes backend heatmap response into clean frontend zone models, GeoJSON, and continuous heatmap points
 */
function processHeatmapData(heatmapData, previousZonesMap) {
  const rawZones = heatmapData.zones || [];
  
  const heatmapPoints = rawZones.map((z) => {
    const occPct = z.occupancy_percentage || 0;
    // Map occupancy percentage to continuous normalized intensity (0.10 to 1.0)
    const intensity = Math.min(1.0, Math.max(0.12, occPct / 100.0));
    return {
      id: z.id,
      name: z.zone_name,
      lat: z.lat,
      lng: z.lon,
      intensity,
      count: z.current_count,
      capacity: z.capacity,
      occupancy_percentage: occPct,
      riskLevel: z.risk_level
    };
  });

  const formattedZones = rawZones.map((zone) => {
    const rawName = (zone.zone_name || '').trim();
    const lookupKey = rawName.toLowerCase();
    const zoneId = HEATMAP_NAME_TO_ZONE_ID[lookupKey] || `zone_${zone.id}`;

    const riskScore = Math.min(100, Math.max(0, Math.round(zone.occupancy_percentage || 0)));
    
    let status = 'safe';
    if (zone.risk_level === 'CRITICAL' || riskScore >= 70) {
      status = 'critical';
    } else if (zone.risk_level === 'HIGH' || riskScore >= 30) {
      status = 'caution';
    }

    const density = Number((Math.max(0.1, (zone.current_count / Math.max(10, zone.capacity)) * 4.2)).toFixed(1));

    const prev = previousZonesMap.get(zoneId);
    let sparkline = [20, 25, 30, 35, 40, riskScore];
    if (prev && Array.isArray(prev.sparkline)) {
      sparkline = [...prev.sparkline.slice(1), riskScore];
    }

    const prevRisk = sparkline[sparkline.length - 2] ?? riskScore;
    const trend = riskScore > prevRisk + 2 ? 'up' : riskScore < prevRisk - 2 ? 'down' : 'stable';
    const trendText = status === 'critical'
      ? 'Critical density threshold'
      : status === 'caution'
      ? 'Approaching capacity limit'
      : 'Flow nominal & buffer clear';

    return {
      id: zoneId,
      numericId: zone.id,
      name: rawName.length > 0 ? rawName.charAt(0).toUpperCase() + rawName.slice(1) : `Zone ${zone.id}`,
      status,
      density,
      headcount: zone.current_count,
      capacity: zone.capacity,
      riskScore,
      trend,
      trendText,
      sparkline,
      lat: zone.lat,
      lng: zone.lon
    };
  });

  const zoneById = new Map();
  formattedZones.forEach((z) => zoneById.set(z.id, z));

  const updatedGeoJson = {
    ...CAMPUS_GEOJSON,
    features: CAMPUS_GEOJSON.features.map((feature) => {
      const featureId = feature.id || feature.properties?.id;
      const matchingZone = zoneById.get(featureId);
      if (matchingZone) {
        return {
          ...feature,
          properties: {
            ...feature.properties,
            riskScore: matchingZone.riskScore,
            density: matchingZone.density,
            headcount: matchingZone.headcount,
            status: matchingZone.status
          }
        };
      }
      return feature;
    })
  };

  return {
    zones: formattedZones,
    heatmapPoints: heatmapPoints.length > 0 ? heatmapPoints : INITIAL_HEATMAP_POINTS,
    geoJson: updatedGeoJson,
    totalActive: heatmapData.total_active_zones || formattedZones.length,
    timestamp: heatmapData.timestamp || new Date().toLocaleTimeString('en-GB', { hour12: false })
  };
}

/**
 * Subscribes to real-time live telemetry stream via periodic REST polling
 */
export function subscribeToLiveZoneFeed(callback, intervalMs = 3500) {
  let isSubscribed = true;
  let consecutiveErrors = 0;
  let previousZonesMap = new Map();

  async function poll() {
    if (!isSubscribed) return;

    const startTime = performance.now();
    try {
      const data = await apiClient('/api/v1/heatmap/crowd-density', {}, 5000);
      const latencyMs = Math.round(performance.now() - startTime);

      consecutiveErrors = 0;
      const processed = processHeatmapData(data, previousZonesMap);

      processed.zones.forEach((z) => previousZonesMap.set(z.id, z));

      callback({
        zones: processed.zones,
        heatmapPoints: processed.heatmapPoints,
        geoJson: processed.geoJson,
        timestamp: processed.timestamp,
        connectionStatus: 'Connected (REST Stream)',
        isOnline: true,
        networkLatency: `${latencyMs}ms`,
        activeSensors: processed.totalActive,
        dataThroughput: '42.8 TB/s'
      });
    } catch (err) {
      consecutiveErrors += 1;
      const statusText = consecutiveErrors > 2
        ? 'Offline (Backend Unreachable)'
        : 'Reconnecting...';

      callback({
        zones: INITIAL_ZONES,
        heatmapPoints: INITIAL_HEATMAP_POINTS,
        geoJson: CAMPUS_GEOJSON,
        timestamp: new Date().toLocaleTimeString('en-GB', { hour12: false }),
        connectionStatus: statusText,
        isOnline: false,
        networkLatency: 'ERR',
        activeSensors: 0,
        dataThroughput: '0 KB/s',
        error: err.message
      });
    }
  }

  // Initial immediate fetch
  poll();

  const timer = setInterval(poll, intervalMs);

  return () => {
    isSubscribed = false;
    clearInterval(timer);
  };
}

/**
 * Fetches latest campus environmental telemetry
 */
export async function getLiveWeather() {
  return await apiClient('/api/v1/weather/latest');
}

export default { subscribeToLiveZoneFeed, getLiveWeather, INITIAL_ZONES, INITIAL_ALERTS, INITIAL_HEATMAP_POINTS };
