import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import HeatmapLayer from './HeatmapLayer';
import { CAMPUS_CENTER, DEFAULT_ZOOM, CAMPUS_MARKERS, CAMPUS_GEOJSON } from '../../data/campusGeoJson';
import { INITIAL_HEATMAP_POINTS } from '../../api/liveFeed';

// Fix standard Leaflet default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Helper component to handle smooth panning and responsive zoom on sidebar toggle
function MapController({ selectedZone, geoJsonData, leftOpen, rightOpen }) {
  const map = useMap();
  const isFirstRender = useRef(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize({ animate: true });
    }, 150);

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return () => clearTimeout(timer);
    }

    let targetZoom = DEFAULT_ZOOM;
    if (!leftOpen && !rightOpen) {
      targetZoom = 17.2;
    } else if (!leftOpen || !rightOpen) {
      targetZoom = 16.8;
    } else {
      targetZoom = 16.3;
    }

    const currentCenter = map.getCenter();
    map.flyTo(currentCenter, targetZoom, { duration: 0.65, easeLinearity: 0.25 });

    return () => clearTimeout(timer);
  }, [leftOpen, rightOpen, map]);

  useEffect(() => {
    if (!selectedZone || !geoJsonData) return;

    const feature = geoJsonData.features?.find(
      (f) => (f.properties?.id === selectedZone.id || f.id === selectedZone.id)
    );

    if (feature && feature.geometry) {
      if (feature.geometry.type === 'Polygon') {
        const coords = feature.geometry.coordinates[0];
        const avgLng = coords.reduce((sum, c) => sum + c[0], 0) / coords.length;
        const avgLat = coords.reduce((sum, c) => sum + c[1], 0) / coords.length;
        
        const targetZoom = (!leftOpen && !rightOpen) ? 17.5 : 17.0;
        map.flyTo([avgLat, avgLng], targetZoom, { duration: 0.8 });
      }
    }
  }, [selectedZone, geoJsonData, leftOpen, rightOpen, map]);

  return null;
}

// Track center coordinates for the coordinates display
function CoordinatesTracker({ onMove }) {
  useMapEvents({
    move() {
      const center = this.getCenter();
      onMove({ lat: center.lat.toFixed(4), lng: center.lng.toFixed(4) });
    }
  });
  return null;
}

export default function CampusMap({
  geoJsonData,
  heatmapPoints = INITIAL_HEATMAP_POINTS,
  selectedZone,
  hoveredZoneId,
  leftOpen = true,
  rightOpen = true,
  onSelectZone,
  onHoverZone,
  className = ""
}) {
  const [coords, setCoords] = useState({
    lat: CAMPUS_CENTER[0].toFixed(4),
    lng: CAMPUS_CENTER[1].toFixed(4)
  });

  // Display Mode: 'thermal' | 'hybrid' | 'blueprint'
  const [viewMode, setViewMode] = useState('thermal');
  // Heatmap radius preset: 36 (compact), 48 (balanced), 64 (wide dispersion)
  const [heatRadius, setHeatRadius] = useState(48);

  const geoJsonRef = useRef(null);

  // Dynamic styling function for GeoJSON polygons
  const styleFeature = (feature) => {
    const riskScore = feature.properties?.riskScore ?? 20;
    const isSelected = selectedZone && (selectedZone.id === feature.properties?.id);
    const isHovered = hoveredZoneId && (hoveredZoneId === feature.properties?.id);

    let strokeColor = '#7A9B7E';
    if (riskScore >= 70) strokeColor = '#A6564C';
    else if (riskScore >= 30) strokeColor = '#B08D57';

    // In thermal mode, make polygon fills ultra subtle so the thermal gradient shines through
    const isThermal = viewMode === 'thermal';
    const fillOpacity = isThermal
      ? (isHovered ? 0.22 : isSelected ? 0.28 : 0.04)
      : (isHovered ? 0.48 : isSelected ? 0.42 : 0.25);

    return {
      fillColor: strokeColor,
      weight: isSelected || isHovered ? 2 : isThermal ? 1 : 1.2,
      opacity: isThermal ? (isSelected ? 1.0 : 0.45) : 0.9,
      color: isSelected ? '#ffffff' : strokeColor,
      dashArray: isSelected ? '4, 4' : isThermal ? '2, 2' : undefined,
      fillOpacity,
      className: 'transition-all duration-300'
    };
  };

  const buildPopupHtml = (props) => {
    const { name, riskScore = 20, density = 1.0, headcount = 0, description } = props || {};
    const riskColor = riskScore >= 70 ? '#A6564C' : riskScore >= 30 ? '#B08D57' : '#7A9B7E';
    return `
      <div style="font-family: 'JetBrains Mono', monospace; min-width: 160px;">
        <div style="font-size: 13px; font-weight: 600; color: #ffffff; margin-bottom: 4px;">
          ${name || 'Campus Zone'}
        </div>
        <div style="font-size: 11px; color: #8A8A8F; margin-bottom: 6px;">
          ${description || 'Operational Monitoring Sector'}
        </div>
        <div style="display: flex; justify-content: space-between; border-top: 1px solid #2A2A2C; padding-top: 4px; font-size: 11px;">
          <span style="color: #8A8A8F;">Risk Score:</span>
          <span style="color: ${riskColor}; font-weight: bold;">
            ${riskScore}%
          </span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 11px; margin-top: 2px;">
          <span style="color: #8A8A8F;">Density:</span>
          <span style="color: #EDEDED;">${density} p/m²</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 11px; margin-top: 2px;">
          <span style="color: #8A8A8F;">Headcount:</span>
          <span style="color: #EDEDED;">${headcount.toLocaleString()}</span>
        </div>
      </div>
    `;
  };

  useEffect(() => {
    if (!geoJsonRef.current) return;

    geoJsonRef.current.eachLayer((layer) => {
      const feature = layer.feature;
      if (!feature || !feature.properties) return;

      const featureId = feature.id || feature.properties.id;
      const updated = geoJsonData?.features?.find(
        (f) => (f.id || f.properties?.id) === featureId
      );

      if (updated && updated.properties) {
        feature.properties = { ...feature.properties, ...updated.properties };
      }

      layer.setStyle(styleFeature(feature));
      layer.setPopupContent(buildPopupHtml(feature.properties));
    });
  }, [geoJsonData, selectedZone, hoveredZoneId, viewMode]);

  const onEachFeature = (feature, layer) => {
    const id = feature.properties?.id || feature.id;

    layer.on({
      click: () => {
        if (onSelectZone && feature.properties) {
          onSelectZone(feature.properties);
        }
      },
      mouseover: () => {
        if (onHoverZone && id) {
          onHoverZone(id);
        }
      },
      mouseout: () => {
        if (onHoverZone) {
          onHoverZone(null);
        }
      }
    });

    layer.bindPopup(buildPopupHtml(feature.properties));
  };

  const createCustomMarkerIcon = (marker) => {
    const isCritical = marker.status === 'critical';
    const isCaution = marker.status === 'caution';
    
    const dotColor = isCritical ? 'bg-status-critical' : isCaution ? 'bg-status-caution' : 'bg-status-safe';
    const textColor = isCritical ? 'text-status-critical' : isCaution ? 'text-status-caution' : 'text-status-safe';

    return L.divIcon({
      className: 'custom-map-marker',
      html: `
        <div style="display: inline-flex; align-items: center; gap: 4px; background: rgba(11,11,12,0.92); border: 1px solid rgba(255,255,255,0.15); padding: 2px 6px; font-family: 'JetBrains Mono', monospace; font-size: 10px; white-space: nowrap; transform: translate(-50%, -50%); backdrop-filter: blur(4px);">
          <span class="w-1.5 h-1.5 rounded-full ${dotColor}"></span>
          <span class="${textColor}" style="letter-spacing: 0.05em; font-weight: 500;">${marker.name}</span>
        </div>
      `,
      iconSize: [100, 24],
      iconAnchor: [50, 12]
    });
  };

  return (
    <div className={`relative w-full h-full bg-background overflow-hidden select-none transition-all duration-500 ease-out ${className}`}>
      {/* Background blueprint subtle grid overlay */}
      <div 
        className="absolute inset-0 pointer-events-none z-10" 
        style={{
          backgroundImage: 'linear-gradient(#17171A 1px, transparent 1px), linear-gradient(90deg, #17171A 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          opacity: 0.35
        }}
      />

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
          opacity={viewMode === 'thermal' ? 0.70 : 0.85}
        />

        <MapController 
          selectedZone={selectedZone} 
          geoJsonData={geoJsonData} 
          leftOpen={leftOpen}
          rightOpen={rightOpen}
        />
        <CoordinatesTracker onMove={setCoords} />

        {/* Dynamic Continuous Thermal Heatmap Layer */}
        {(viewMode === 'thermal' || viewMode === 'hybrid') && (
          <HeatmapLayer
            points={heatmapPoints}
            radius={heatRadius}
            blur={0.88}
            opacity={viewMode === 'thermal' ? 0.90 : 0.75}
            animated={true}
          />
        )}

        {/* GeoJSON zone boundaries */}
        <GeoJSON
          ref={geoJsonRef}
          key="campus-zones-static-layer"
          data={CAMPUS_GEOJSON}
          style={styleFeature}
          onEachFeature={onEachFeature}
        />

        {/* Tactical Map Markers */}
        {(viewMode === 'hybrid' || viewMode === 'blueprint' || viewMode === 'thermal') && (
          CAMPUS_MARKERS.map((marker) => (
            <Marker
              key={marker.id}
              position={marker.position}
              icon={createCustomMarkerIcon(marker)}
            >
              <Popup>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>
                  <strong>{marker.name}</strong>
                  <div>Status: <span style={{ textTransform: 'uppercase' }}>{marker.status}</span></div>
                </div>
              </Popup>
            </Marker>
          ))
        )}
      </MapContainer>

      {/* Top Right Map Mode Control Switcher */}
      <div className="absolute top-4 right-16 z-20 flex items-center gap-1 bg-surface/95 border border-border-hairline p-1 backdrop-blur-md">
        <button
          onClick={() => setViewMode('thermal')}
          className={`px-2.5 py-1 text-[11px] font-label-caps uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
            viewMode === 'thermal'
              ? 'bg-primary text-background font-bold'
              : 'text-on-surface-variant hover:text-primary'
          }`}
          title="Dynamic continuous thermal crowd density overlay"
        >
          <span className="material-symbols-outlined text-[14px]">local_fire_department</span>
          <span>Thermal Heatmap</span>
        </button>

        <button
          onClick={() => setViewMode('hybrid')}
          className={`px-2.5 py-1 text-[11px] font-label-caps uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
            viewMode === 'hybrid'
              ? 'bg-primary text-background font-bold'
              : 'text-on-surface-variant hover:text-primary'
          }`}
          title="Thermal Heatmap combined with vector zones"
        >
          <span className="material-symbols-outlined text-[14px]">layers</span>
          <span>Hybrid</span>
        </button>

        <button
          onClick={() => setViewMode('blueprint')}
          className={`px-2.5 py-1 text-[11px] font-label-caps uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
            viewMode === 'blueprint'
              ? 'bg-primary text-background font-bold'
              : 'text-on-surface-variant hover:text-primary'
          }`}
          title="Discrete geometric zone polygons"
        >
          <span className="material-symbols-outlined text-[14px]">polyline</span>
          <span>Blueprint</span>
        </button>
      </div>

      {/* Dynamic Thermal Spectrum Legend on bottom left matching the reference image */}
      <div className="absolute bottom-6 left-6 bg-surface/95 border border-border-hairline p-3.5 min-w-[240px] z-20 shadow-lg backdrop-blur-md pointer-events-auto">
        <div className="flex items-center justify-between border-b border-border-hairline pb-2 mb-2.5">
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
            {viewMode === 'thermal' ? 'THERMAL DENSITY SPECTRUM' : viewMode === 'hybrid' ? 'HYBRID TELEMETRY' : 'ZONE RISK TIERS'}
          </span>
          <span className="w-2 h-2 rounded-full bg-status-critical animate-pulse" />
        </div>

        {viewMode !== 'blueprint' ? (
          <div className="space-y-2">
            {/* Continuous Thermal Gradient Bar */}
            <div
              className="h-3.5 w-full rounded-sm border border-border-hairline"
              style={{
                background: 'linear-gradient(90deg, #1e14b4 0%, #00d2ff 25%, #32f55a 50%, #ffe600 70%, #ff5000 85%, #ff0a1e 95%, #ffffff 100%)'
              }}
            />
            {/* Scale Markers */}
            <div className="flex justify-between text-[10px] font-data-mono text-on-surface-variant">
              <span>0% (LOW)</span>
              <span>50% (MOD)</span>
              <span>80% (HIGH)</span>
              <span className="text-white font-bold">100% (PEAK)</span>
            </div>

            {/* Quick radius dispersion toggle */}
            <div className="pt-2 border-t border-border-hairline flex items-center justify-between text-[10px] font-data-mono text-on-surface-variant">
              <span>BLUR RADIUS:</span>
              <div className="flex gap-1">
                {[
                  { r: 36, label: '36px' },
                  { r: 48, label: '48px' },
                  { r: 64, label: '64px' }
                ].map(item => (
                  <button
                    key={item.r}
                    onClick={() => setHeatRadius(item.r)}
                    className={`px-1.5 py-0.5 border text-[9px] cursor-pointer ${
                      heatRadius === item.r
                        ? 'border-primary text-primary bg-primary/10'
                        : 'border-border-hairline text-outline hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-3.5 h-3.5 bg-status-safe opacity-80 border border-status-safe"></div>
              <span className="font-data-mono text-xs text-on-surface">SAGE: &lt; 2 p/m² (&lt;30% Risk)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3.5 h-3.5 bg-status-caution opacity-80 border border-status-caution"></div>
              <span className="font-data-mono text-xs text-on-surface">OCHRE: 2-4 p/m² (30-70% Risk)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3.5 h-3.5 bg-status-critical opacity-80 border border-status-critical"></div>
              <span className="font-data-mono text-xs text-on-surface">CLAY: &gt; 4 p/m² (&gt;70% Critical)</span>
            </div>
          </div>
        )}
      </div>

      {/* Map Coordinates Readout */}
      <div className="absolute bottom-6 right-6 bg-background/95 border border-border-hairline p-3 flex gap-4 z-20 pointer-events-auto backdrop-blur-md">
        <div className="flex flex-col gap-0.5">
          <label className="font-label-caps text-[9px] text-on-surface-variant uppercase">LATITUDE</label>
          <span className="text-on-surface font-data-mono text-xs">{coords.lat}</span>
        </div>
        <div className="w-px bg-border-hairline"></div>
        <div className="flex flex-col gap-0.5">
          <label className="font-label-caps text-[9px] text-on-surface-variant uppercase">LONGITUDE</label>
          <span className="text-on-surface font-data-mono text-xs">{coords.lng}</span>
        </div>
      </div>
    </div>
  );
}
