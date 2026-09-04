/**
 * Simulation API Module — Connects frontend controls to backend ML & Sustainability engines.
 */

import apiClient from './client';

// Baseline campus event zones for simulation evaluation
const DEFAULT_CAMPUS_ZONES = [
  { zone_id: 'Z001', name: 'Anugoonj Main Event Ground', area_m2: 8208.06, weight: 0.35, zone_type: 'VENUE_GROUND', max_capacity: 16416, current_occupancy: 1200 },
  { zone_id: 'Z002', name: 'Old Convocation Ground', area_m2: 3902.13, weight: 0.15, zone_type: 'VENUE_GROUND', max_capacity: 7804, current_occupancy: 650 },
  { zone_id: 'Z003', name: 'Campus Amphitheatre', area_m2: 1586.52, weight: 0.10, zone_type: 'SEATING', max_capacity: 2380, current_occupancy: 320 },
  { zone_id: 'Z004', name: 'New Auditorium & Open Theater', area_m2: 2337.80, weight: 0.10, zone_type: 'AUDITORIUM', max_capacity: 3507, current_occupancy: 450 },
  { zone_id: 'Z005', name: 'Main Auditorium', area_m2: 2603.94, weight: 0.10, zone_type: 'AUDITORIUM', max_capacity: 3906, current_occupancy: 500 },
  { zone_id: 'Z006', name: 'USICT Seminar & Hackathon Hall', area_m2: 1586.53, weight: 0.05, zone_type: 'AUDITORIUM', max_capacity: 2380, current_occupancy: 210 },
  { zone_id: 'Z007', name: 'Main Food Plaza & Canteen', area_m2: 2083.15, weight: 0.10, zone_type: 'FOOD_PLAZA', max_capacity: 2083, current_occupancy: 480 },
  { zone_id: 'Z008', name: 'Students Sitting Zone', area_m2: 1173.68, weight: 0.03, zone_type: 'SEATING', max_capacity: 822, current_occupancy: 150 },
  { zone_id: 'Z009', name: 'Block A Park & Garden', area_m2: 2083.12, weight: 0.02, zone_type: 'SEATING', max_capacity: 1458, current_occupancy: 110 }
];

/**
 * Normalizes backend ComprehensiveEvaluationResponse to the UI metric structure
 * @param {Object} rawData - Response from /api/v1/evaluate/comprehensive
 * @param {number} registeredCount - Initial input registered attendees
 * @returns {Object} Clean mapped frontend model
 */
export function normalizeSimulationResponse(rawData, registeredCount = 45200) {
  const crowd = rawData.crowd_dynamics || {};
  const spatial = crowd.spatial || {};
  const sustain = rawData.sustainability || {};
  const zoneReports = sustain.zone_reports || [];

  const predictedTurnout = crowd.predicted_turnout || registeredCount;
  const stampedeRisk = Number((spatial.stampede_risk_score ?? 25.0).toFixed(1));
  
  let riskLevel = 'safe';
  const rawRisk = (spatial.risk_level || '').toUpperCase();
  if (rawRisk === 'RED' || stampedeRisk >= 70) {
    riskLevel = 'critical';
  } else if (rawRisk === 'AMBER' || stampedeRisk >= 30) {
    riskLevel = 'caution';
  }

  // Aggregate multi-zone resource demands
  let totalWater = 0;
  let totalWaste = 0;
  let totalPower = 0;
  let totalToiletsReq = 0;

  for (const zr of zoneReports) {
    const req = zr.required || {};
    totalWater += (req.water_liters_required || 0);
    totalWaste += (req.waste_kg_required || 0);
    totalPower += (req.power_kw_required || 0);
    totalToiletsReq += (req.toilets_required || 0);
  }

  // Fallbacks if multi-zone report had empty zones
  if (totalWater === 0) totalWater = predictedTurnout * 5.0;
  if (totalWaste === 0) totalWaste = predictedTurnout * 0.15;
  if (totalPower === 0) totalPower = 10.0 + (predictedTurnout * 0.05);
  if (totalToiletsReq === 0) totalToiletsReq = Math.ceil(predictedTurnout / 200);

  const sustainabilityScore = Math.min(100, Math.max(0, Math.round(sustain.overall_sustainability_score ?? 78)));

  const availableWashrooms = 380;
  const washroomCoveragePct = totalToiletsReq > 0
    ? Math.min(100, Math.round((availableWashrooms / totalToiletsReq) * 100))
    : 100;

  const wasteBinDensity = sustainabilityScore >= 80
    ? 'Optimal - 12m'
    : sustainabilityScore >= 60
    ? 'Standard - 18m'
    : 'Deficit - 28m';

  return {
    stampedeRisk,
    riskLevel,
    predictedTurnout,
    turnoutVariance: predictedTurnout - registeredCount,
    waterRequiredLiters: Math.round(totalWater),
    wasteGeneratedKg: Math.round(totalWaste),
    powerDrawKw: Math.round(totalPower),
    sustainabilityScore,
    washroomCoveragePct,
    wasteBinDensity,
    recommendation: crowd.recommendation || null,
    gateFlow: crowd.gate_flow || null,
    spatialZones: spatial.zones || [],
    zoneReports,
    timestamp: new Date().toISOString()
  };
}

/**
 * Runs a full event simulation against the backend evaluate/comprehensive API.
 * Preserves the exact signature expected by the dashboard and report screens.
 * 
 * @param {Object} params - UI parameter inputs
 * @returns {Promise<Object>} Normalized simulation result
 */
export async function runSimulation({
  attendees = 45200,
  vipWeight = 0.85,
  activeGates = 12,
  barriers = 45,
  emergencyExits = 8,
  medicalStations = 3,
  waterPoints = 24,
  staffDensity = 'High',
  trafficDirection = 'One-Way',
  parkingSpots = 1200,
  highDensityToggle = true,
  bottleneckToggle = true,
  evacuationSpeed = 1.2,
  computeEfficiency = 2,
  sustainabilityTarget = 'LEED Gold'
} = {}) {
  // Translate UI parameters into backend EvaluationRequest schema
  const gateWidthTotal = (activeGates * 2.5) + (emergencyExits * 1.5);
  const gate1Width = Math.max(3.0, Number((gateWidthTotal * 0.6).toFixed(1)));
  const gate2Width = Math.max(2.0, Number((gateWidthTotal * 0.4).toFixed(1)));

  const payload = {
    event: {
      registered_count: Math.max(0, parseInt(attendees, 10)),
      vip_weight: Math.max(0.1, parseFloat(vipWeight)),
      event_category: 'festival',
      day_of_week: 6,
      weather_score: highDensityToggle ? 0.90 : 1.0,
      event_duration_hours: 4.0,
      arrival_window_minutes: Math.max(20.0, Number((60.0 * (1.2 / Math.max(0.2, evacuationSpeed))).toFixed(1)))
    },
    gis: {
      zones: DEFAULT_CAMPUS_ZONES,
      gates: [
        { gate_id: 'G1', name: 'Main Entrance (Gate 1)', width_m: gate1Width, is_active: true },
        { gate_id: 'G2', name: 'Gate 2 Corridor', width_m: gate2Width, is_active: bottleneckToggle }
      ],
      corridors: []
    }
  };

  const rawResponse = await apiClient('/api/v1/evaluate/comprehensive', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  return normalizeSimulationResponse(rawResponse, attendees);
}

export default { runSimulation, normalizeSimulationResponse };
