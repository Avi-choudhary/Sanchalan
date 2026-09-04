import React, { useEffect, useRef, useState, useMemo } from 'react';
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import HeatmapLayer from '../live/HeatmapLayer';
import { CAMPUS_CENTER, DEFAULT_ZOOM, CAMPUS_MARKERS, CAMPUS_GEOJSON } from '../../data/campusGeoJson';

// Fix standard Leaflet default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function MapController({ selectedZone, geoJsonData, is3D }) {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize({ animate: true });
    }, 150);
    return () => clearTimeout(timer);
  }, [map, is3D]);

  useEffect(() => {
    if (!selectedZone || !geoJsonData) return;

    const feature = geoJsonData.features?.find(
      (f) => (f.properties?.id === selectedZone.id || f.id === selectedZone.id)
    );

    if (feature && feature.geometry && feature.geometry.type === 'Polygon') {
      const coords = feature.geometry.coordinates[0];
      const avgLng = coords.reduce((sum, c) => sum + c[0], 0) / coords.length;
      const avgLat = coords.reduce((sum, c) => sum + c[1], 0) / coords.length;
      map.flyTo([avgLat, avgLng], 17.2, { duration: 0.8 });
    }
  }, [selectedZone, geoJsonData, map]);

  return null;
}

function CoordinatesTracker({ onMove }) {
  useMapEvents({
    move() {
      const center = this.getCenter();
      onMove({ lat: center.lat.toFixed(4), lng: center.lng.toFixed(4) });
    }
  });
  return null;
}

// Zone base capacities for simulation scaling
const ZONE_CAPACITIES = {
  Z001: 16416,
  Z002: 7804,
  Z003: 2380,
  Z004: 3507,
  Z005: 3906,
  Z006: 2380,
  Z007: 2083,
  Z008: 822,
  Z009: 1458,
  P001: 120,
  P002: 100,
  P003: 100,
  P004: 120,
  P005: 90,
  P006: 30,
  P007: 200,
  P008: 150
};

// Facility point coordinates for simulated thermal distribution
const SIMULATION_NODES = [
  { id: 'gate_1', name: 'Main Entrance (Gate 1)', lat: 28.593425, lng: 77.022147, weight: 0.22, isGate: true },
  { id: 'gate_2', name: 'Gate 2 Pedestrian Ingress', lat: 28.595000, lng: 77.021916, weight: 0.18, isGate: true },
  { id: 'anugoonj_ground', name: 'Anugoonj Main Ground', lat: 28.593918, lng: 77.017966, weight: 0.35 },
  { id: 'new_audi', name: 'New Auditorium Complex', lat: 28.596509, lng: 77.018857, weight: 0.16 },
  { id: 'main_audi', name: 'Main Auditorium Foyer', lat: 28.594729, lng: 77.014694, weight: 0.14 },
  { id: 'canteen', name: 'Food Court & Canteen Plaza', lat: 28.594792, lng: 77.018309, weight: 0.15 },
  { id: 'amphi', name: 'Campus Amphitheatre', lat: 28.594161, lng: 77.020757, weight: 0.10 },
  { id: 'convo_ground', name: 'Old Convocation Ground', lat: 28.595460, lng: 77.021003, weight: 0.15 },
  { id: 'hackathon_hall', name: 'USICT Seminar Hall', lat: 28.595284, lng: 77.020091, weight: 0.08 },
  { id: 'sitting_zone', name: 'Student Lawns Sitting Zone', lat: 28.595296, lng: 77.018258, weight: 0.06 },
  { id: 'evac_zone', name: 'North Emergency Evacuation Field', lat: 28.596308, lng: 77.020370, weight: 0.05, isEvac: true },
  { id: 'triage_centre', name: 'Emergency Medical Triage', lat: 28.594456, lng: 77.019555, weight: 0.04, isMedical: true }
];

export default function SimulationMap({
  simulationData,
  parameters = {},
  loading = false,
  onReset,
  onReRun,
  className = ""
}) {
  const {
    attendees = 45200,
    vipWeight = 0.85,
    activeGates = 12,
    emergencyExits = 8,
    medicalStations = 3,
    highDensityToggle = true,
    bottleneckToggle = true,
    evacuationSpeed = 1.2
  } = parameters;

  const [coords, setCoords] = useState({
    lat: CAMPUS_CENTER[0].toFixed(4),
    lng: CAMPUS_CENTER[1].toFixed(4)
  });

  // Map Mode: 'thermal' | 'hybrid' | 'blueprint'
  const [viewMode, setViewMode] = useState('hybrid');
  // 3D Isometric Tilt Mode Toggle
  const [is3D, setIs3D] = useState(true);
  const [selectedZone, setSelectedZone] = useState(null);

  const geoJsonRef = useRef(null);

  // Compute simulated dynamic heatmap points from user parameters & ML results
  const simulatedHeatmapPoints = useMemo(() => {
    const predictedTurnout = simulationData?.predictedTurnout || attendees;
    const turnoutRatio = Math.min(2.5, Math.max(0.2, predictedTurnout / 35000));
    const stampedeRisk = simulationData?.stampedeRisk || 50;

    return SIMULATION_NODES.map((node) => {
      let nodeWeight = node.weight;

      // Gate bottleneck scaling
      if (node.isGate) {
        const gateCapacityRatio = Math.max(0.3, activeGates / 12);
        const bottleneckFactor = bottleneckToggle ? 1.45 : 0.85;
        nodeWeight = (nodeWeight / gateCapacityRatio) * bottleneckFactor * (1 + vipWeight * 0.2);
      }

      // High density zone surge
      if (highDensityToggle && (node.id === 'anugoonj_ground' || node.id === 'new_audi')) {
        nodeWeight *= 1.35;
      }

      // Evacuation speed dissipation
      if (node.isEvac) {
        nodeWeight = Math.max(0.08, 0.35 / Math.max(0.5, evacuationSpeed));
      }

      // Calculate final thermal intensity (0.10 to 1.0)
      const baseIntensity = nodeWeight * turnoutRatio;
      const riskBoost = (stampedeRisk / 100) * 0.35;
      const finalIntensity = Math.min(1.0, Math.max(0.12, baseIntensity + riskBoost));

      return {
        id: node.id,
        name: node.name,
        lat: node.lat,
        lng: node.lng,
        intensity: finalIntensity,
        count: Math.round(predictedTurnout * Math.min(0.35, nodeWeight * 0.5)),
        capacity: 1000
      };
    });
  }, [simulationData, attendees, vipWeight, activeGates, emergencyExits, highDensityToggle, bottleneckToggle, evacuationSpeed]);

  // Update dynamic GeoJSON feature styling based on simulated load
  const styleFeature = (feature) => {
    const zid = feature.properties?.zone_id || feature.id;
    const capacity = ZONE_CAPACITIES[zid] || 1500;
    
    const zoneEval = simulationData?.spatialZones?.find(z => z.zone_id === zid);
    const pop = zoneEval ? zoneEval.population : Math.round((simulationData?.predictedTurnout || attendees) * (feature.properties?.weight || 0.1));
    const utilPct = zoneEval?.capacity_utilization_pct ?? Math.round((pop / capacity) * 100);

    const isSelected = selectedZone && (selectedZone.id === zid);

    let strokeColor = '#7A9B7E';
    let fillColor = '#7A9B7E';

    if (utilPct >= 85 || zoneEval?.is_overloaded) {
      strokeColor = '#A6564C';
      fillColor = '#A6564C';
    } else if (utilPct >= 45) {
      strokeColor = '#B08D57';
      fillColor = '#B08D57';
    }

    const isThermal = viewMode === 'thermal';
    const fillOpacity = isThermal
      ? (isSelected ? 0.25 : 0.06)
      : (isSelected ? 0.55 : 0.28);

    return {
      fillColor,
      weight: isSelected ? 2.5 : isThermal ? 1 : 1.5,
      opacity: isSelected ? 1.0 : isThermal ? 0.45 : 0.85,
      color: isSelected ? '#ffffff' : strokeColor,
      dashArray: isSelected ? '4, 4' : (zoneEval?.is_overloaded ? '3, 3' : undefined),
      fillOpacity,
      className: 'transition-all duration-300'
    };
  };

  const buildPopupHtml = (props) => {
    const zid = props.zone_id || props.id;
    const capacity = ZONE_CAPACITIES[zid] || 1500;
    const zoneEval = simulationData?.spatialZones?.find(z => z.zone_id === zid);
    const pop = zoneEval ? zoneEval.population : Math.round((simulationData?.predictedTurnout || attendees) * 0.1);
    const utilPct = zoneEval?.capacity_utilization_pct ?? Math.round((pop / capacity) * 100);
    const isOverloaded = zoneEval?.is_overloaded || utilPct > 100;

    return `
      <div style="font-family: 'JetBrains Mono', monospace; min-width: 175px;">
        <div style="font-size: 13px; font-weight: 600; color: #ffffff; margin-bottom: 3px;">
          ${props.zone_name || props.name || 'Simulation Zone'}
        </div>
        <div style="font-size: 10px; color: #8A8A8F; margin-bottom: 6px;">
          SECTOR: ${zid} • CAPACITY: ${capacity.toLocaleString()}
        </div>
        <div style="display: flex; justify-content: space-between; border-top: 1px solid #2A2A2C; padding-top: 4px; font-size: 11px;">
          <span style="color: #8A8A8F;">Simulated Pop:</span>
          <span style="color: #EDEDED; font-weight: bold;">${pop.toLocaleString()}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 11px; margin-top: 2px;">
          <span style="color: #8A8A8F;">Load Factor:</span>
          <span style="color: ${isOverloaded ? '#A6564C' : utilPct >= 50 ? '#B08D57' : '#7A9B7E'}; font-weight: bold;">
            ${utilPct}%
          </span>
        </div>
        ${isOverloaded ? `
          <div style="margin-top: 4px; padding: 2px 4px; background: rgba(166,86,76,0.25); border: 1px solid #A6564C; font-size: 9px; color: #A6564C; text-align: center;">
            ⚠️ CAPACITY EXCEEDED
          </div>
        ` : ''}
      </div>
    `;
  };

  useEffect(() => {
    if (!geoJsonRef.current) return;
    geoJsonRef.current.eachLayer((layer) => {
      const feature = layer.feature;
      if (!feature || !feature.properties) return;
      layer.setStyle(styleFeature(feature));
      layer.setPopupContent(buildPopupHtml(feature.properties));
    });
  }, [simulationData, selectedZone, viewMode]);

  const onEachFeature = (feature, layer) => {
    layer.on({
      click: () => {
        if (feature.properties) setSelectedZone(feature.properties);
      }
    });
    layer.bindPopup(buildPopupHtml(feature.properties));
  };

  // Custom 3D tactical markers
  const createMarkerIcon = (marker) => {
    const isCritical = simulationData?.riskLevel === 'critical';
    const isCaution = simulationData?.riskLevel === 'caution';
    const dotColor = isCritical ? 'bg-status-critical' : isCaution ? 'bg-status-caution' : 'bg-status-safe';
    const textColor = isCritical ? 'text-status-critical' : isCaution ? 'text-status-caution' : 'text-status-safe';

    return L.divIcon({
      className: 'custom-simulation-marker',
      html: `
        <div style="display: inline-flex; align-items: center; gap: 4px; background: rgba(11,11,12,0.92); border: 1px solid rgba(255,255,255,0.2); padding: 2px 6px; font-family: 'JetBrains Mono', monospace; font-size: 10px; white-space: nowrap; transform: translate(-50%, -50%); box-shadow: 0 4px 12px rgba(0,0,0,0.6); backdrop-filter: blur(4px);">
          <span class="w-1.5 h-1.5 rounded-full ${dotColor}"></span>
          <span class="${textColor}" style="letter-spacing: 0.05em; font-weight: 600;">${marker.name}</span>
        </div>
      `,
      iconSize: [100, 24],
      iconAnchor: [50, 12]
    });
  };

  return (
    <div className={`relative w-full h-full bg-background overflow-hidden select-none transition-all duration-500 ease-out ${className}`}>
      {/* 3D Isometric Viewport Container */}
      <div
        className="w-full h-full transition-all duration-700 ease-out"
        style={{
          transform: is3D ? 'perspective(1100px) rotateX(24deg) rotateZ(-2deg) scale(1.06)' : 'none',
          transformOrigin: '50% 60%',
          boxShadow: is3D ? 'inset 0 0 120px rgba(0,0,0,0.85)' : 'none'
        }}
      >
        <MapContainer
          center={CAMPUS_CENTER}
          zoom={DEFAULT_ZOOM}
          zoomControl={false}
          scrollWheelZoom={true}
          className="w-full h-full z-0"
          style={{ background: '#0B0B0C' }}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap'
            maxZoom={19}
            subdomains="abcd"
            opacity={0.80}
          />

          <MapController selectedZone={selectedZone} geoJsonData={CAMPUS_GEOJSON} is3D={is3D} />
          <CoordinatesTracker onMove={setCoords} />

          {/* Continuous Simulated Dynamic Heatmap Layer */}
          {(viewMode === 'thermal' || viewMode === 'hybrid') && (
            <HeatmapLayer
              points={simulatedHeatmapPoints}
              radius={52}
              blur={0.88}
              opacity={viewMode === 'thermal' ? 0.92 : 0.78}
              animated={true}
            />
          )}

          {/* Interactive Simulation Zone Polygons */}
          <GeoJSON
            ref={geoJsonRef}
            key="simulation-geojson-layer"
            data={CAMPUS_GEOJSON}
            style={styleFeature}
            onEachFeature={onEachFeature}
          />

          {/* Tactical Gate & Infrastructure Markers */}
          {CAMPUS_MARKERS.map((marker) => (
            <Marker
              key={marker.id}
              position={marker.position}
              icon={createMarkerIcon(marker)}
            >
              <Popup>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>
                  <strong>{marker.name}</strong>
                  <div>Status: <span style={{ textTransform: 'uppercase' }}>{marker.status}</span></div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Floating 3D Perspective & Mode Switcher (Top Right) */}
      <div className="absolute top-4 right-4 z-30 flex flex-wrap items-center gap-1.5 bg-surface/95 border border-border-hairline p-1.5 backdrop-blur-md shadow-lg">
        {/* Reset / Setup Button */}
        {onReset && (
          <button
            onClick={onReset}
            className="px-2.5 py-1 text-[11px] font-label-caps uppercase tracking-wider flex items-center gap-1 border border-border-hairline text-on-surface-variant hover:text-white hover:border-outline transition-colors cursor-pointer"
            title="Return to static blueprint setup view"
          >
            <span className="material-symbols-outlined text-[14px]">arrow_back</span>
            <span>Setup</span>
          </button>
        )}

        {/* 3D Model Perspective Toggle */}
        <button
          onClick={() => setIs3D(!is3D)}
          className={`px-3 py-1.5 text-[11px] font-label-caps uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer border ${
            is3D
              ? 'bg-primary text-background border-primary font-bold shadow-sm'
              : 'border-border-hairline text-on-surface-variant hover:text-primary hover:border-outline'
          }`}
          title="Toggle 3D Isometric perspective tilt"
        >
          <span className="material-symbols-outlined text-[15px]">view_in_ar</span>
          <span>{is3D ? '3D Isometric' : '2D Overhead'}</span>
        </button>

        <div className="w-px h-5 bg-border-hairline mx-0.5"></div>

        {/* View Mode Buttons */}
        <button
          onClick={() => setViewMode('hybrid')}
          className={`px-2.5 py-1 text-[11px] font-label-caps uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer ${
            viewMode === 'hybrid'
              ? 'bg-primary/20 text-primary border border-primary font-bold'
              : 'text-on-surface-variant hover:text-white border border-transparent'
          }`}
        >
          <span className="material-symbols-outlined text-[14px]">layers</span>
          <span>Hybrid</span>
        </button>

        <button
          onClick={() => setViewMode('thermal')}
          className={`px-2.5 py-1 text-[11px] font-label-caps uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer ${
            viewMode === 'thermal'
              ? 'bg-primary/20 text-primary border border-primary font-bold'
              : 'text-on-surface-variant hover:text-white border border-transparent'
          }`}
        >
          <span className="material-symbols-outlined text-[14px]">local_fire_department</span>
          <span>Heatmap</span>
        </button>

        <button
          onClick={() => setViewMode('blueprint')}
          className={`px-2.5 py-1 text-[11px] font-label-caps uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer ${
            viewMode === 'blueprint'
              ? 'bg-primary/20 text-primary border border-primary font-bold'
              : 'text-on-surface-variant hover:text-white border border-transparent'
          }`}
        >
          <span className="material-symbols-outlined text-[14px]">polyline</span>
          <span>Blueprint</span>
        </button>
      </div>

      {/* Floating Simulation HUD Overlay (Top Left) */}
      <div className="absolute top-4 left-4 z-20 bg-surface/95 border border-border-hairline p-3 min-w-[220px] backdrop-blur-md pointer-events-auto">
        <div className="flex items-center justify-between border-b border-border-hairline pb-2 mb-2">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${loading ? 'bg-primary animate-ping' : simulationData?.riskLevel === 'critical' ? 'bg-status-critical animate-pulse' : 'bg-status-safe'}`} />
            <span className="font-label-caps text-label-caps text-primary uppercase font-bold tracking-wider">
              {loading ? 'CALCULATING DYNAMICS...' : 'SIMULATION ACTIVE'}
            </span>
          </div>
          <span className="font-data-mono text-[10px] text-outline">
            {is3D ? '3D MODEL' : '2D GIS'}
          </span>
        </div>

        <div className="space-y-1.5 text-[11px] font-data-mono">
          <div className="flex justify-between">
            <span className="text-on-surface-variant">PREDICTED TURNOUT:</span>
            <span className="text-primary font-bold">{(simulationData?.predictedTurnout || attendees).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-on-surface-variant">STAMPEDE RISK:</span>
            <span className={`font-bold ${simulationData?.riskLevel === 'critical' ? 'text-status-critical' : simulationData?.riskLevel === 'caution' ? 'text-status-caution' : 'text-status-safe'}`}>
              {(simulationData?.stampedeRisk ?? 28.5).toFixed(1)}%
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-on-surface-variant">INGRESS GATES:</span>
            <span className="text-on-surface">{activeGates} ACTIVE ({emergencyExits} EXITS)</span>
          </div>
        </div>
      </div>

      {/* Dynamic Thermal Legend (Bottom Left) */}
      <div className="absolute bottom-6 left-6 bg-surface/95 border border-border-hairline p-3 min-w-[210px] z-20 backdrop-blur-md pointer-events-auto">
        <span className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-wider block mb-2">
          SIMULATED DENSITY SPECTRUM
        </span>
        <div
          className="h-2.5 w-full rounded-sm border border-border-hairline mb-1.5"
          style={{
            background: 'linear-gradient(90deg, #1e14b4 0%, #00d2ff 25%, #32f55a 50%, #ffe600 70%, #ff5000 85%, #ff0a1e 95%, #ffffff 100%)'
          }}
        />
        <div className="flex justify-between text-[9px] font-data-mono text-on-surface-variant">
          <span>SAFE (&lt;30%)</span>
          <span>MOD (50%)</span>
          <span className="text-status-critical font-bold">HOTSPOT (&gt;80%)</span>
        </div>
      </div>

      {/* Map Coordinates Readout */}
      <div className="absolute bottom-6 right-6 bg-background/95 border border-border-hairline p-2.5 flex gap-3 z-20 pointer-events-auto backdrop-blur-md">
        <div className="flex flex-col gap-0.5">
          <label className="font-label-caps text-[8px] text-on-surface-variant uppercase">LAT</label>
          <span className="text-on-surface font-data-mono text-xs">{coords.lat}</span>
        </div>
        <div className="w-px bg-border-hairline"></div>
        <div className="flex flex-col gap-0.5">
          <label className="font-label-caps text-[8px] text-on-surface-variant uppercase">LNG</label>
          <span className="text-on-surface font-data-mono text-xs">{coords.lng}</span>
        </div>
      </div>
    </div>
  );
}
