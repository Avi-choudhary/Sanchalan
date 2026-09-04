import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TopNavBar from '../components/common/TopNavBar';
import FooterBar from '../components/common/FooterBar';
import AlertsSidebar from '../components/live/AlertsSidebar';
import CampusMap from '../components/live/CampusMap';
import ZoneCard from '../components/live/ZoneCard';
import {
  subscribeToLiveZoneFeed,
  INITIAL_ZONES,
  INITIAL_ALERTS,
  INITIAL_HEATMAP_POINTS
} from '../api/liveFeed';
import { CAMPUS_GEOJSON } from '../data/campusGeoJson';

export default function LiveMonitoringPage() {
  const [zones, setZones] = useState(INITIAL_ZONES);
  const [heatmapPoints, setHeatmapPoints] = useState(INITIAL_HEATMAP_POINTS);
  const [geoJsonData, setGeoJsonData] = useState(CAMPUS_GEOJSON);
  const [selectedZone, setSelectedZone] = useState(INITIAL_ZONES[0]);
  const [hoveredZoneId, setHoveredZoneId] = useState(null);
  
  // Sidebar toggle states
  const [leftOpen, setLeftOpen] = useState(true);   // Alerts & Events sidebar
  const [rightOpen, setRightOpen] = useState(true); // Live Zones sidebar

  const [alerts, setAlerts] = useState(() => {
    return INITIAL_ALERTS.map((a) => ({
      ...a,
      timestamp: new Date().toLocaleTimeString('en-GB', { hour12: false })
    }));
  });

  const [isPaused, setIsPaused] = useState(false);
  const [telemetry, setTelemetry] = useState({
    latency: '18ms',
    status: 'Connecting...',
    isOnline: true,
    timestamp: new Date().toLocaleTimeString('en-GB', { hour12: false })
  });

  // Subscribe to live feed stream via backend polling
  useEffect(() => {
    if (isPaused) return;

    const unsubscribe = subscribeToLiveZoneFeed((payload) => {
      setZones(payload.zones);
      if (payload.heatmapPoints) {
        setHeatmapPoints(payload.heatmapPoints);
      }
      setGeoJsonData(payload.geoJson);
      setTelemetry({
        latency: payload.networkLatency,
        status: payload.connectionStatus,
        isOnline: payload.isOnline,
        timestamp: payload.timestamp
      });

      // Keep selected zone reference synchronized with latest telemetry
      setSelectedZone((prevSelected) => {
        if (!prevSelected) return payload.zones[0] || null;
        return payload.zones.find((z) => z.id === prevSelected.id) || payload.zones[0];
      });

      // Derive operational incident alerts from real telemetry
      if (payload.zones && payload.zones.length > 0) {
        const criticalZones = payload.zones.filter((z) => z.status === 'critical');
        const cautionZones = payload.zones.filter((z) => z.status === 'caution');
        const timeNow = payload.timestamp || new Date().toLocaleTimeString('en-GB', { hour12: false });

        const newAlerts = [];
        if (criticalZones.length > 0) {
          const topCrit = criticalZones[0];
          newAlerts.push({
            id: `crit-${Date.now()}`,
            type: 'critical',
            text: `${topCrit.name} occupancy surge: ${topCrit.riskScore}% capacity reached (${topCrit.headcount} attendees)`,
            icon: 'warning',
            timestamp: timeNow
          });
        } else if (cautionZones.length > 0) {
          const topCaut = cautionZones[0];
          newAlerts.push({
            id: `caut-${Date.now()}`,
            type: 'caution',
            text: `${topCaut.name} entered caution density range (${topCaut.density} p/m²)`,
            icon: 'trending_up',
            timestamp: timeNow
          });
        }

        if (newAlerts.length > 0 && Math.random() > 0.4) {
          setAlerts((prev) => {
            const exists = prev.some((a) => a.text === newAlerts[0].text);
            if (exists) return prev;
            return [newAlerts[0], ...prev.slice(0, 8)];
          });
        }
      }
    }, 3500);

    return () => unsubscribe();
  }, [isPaused]);

  return (
    <div className="bg-background text-on-surface h-screen w-screen overflow-hidden flex flex-col font-body-md select-none antialiased">
      {/* Top Bar with Live Indicator & Pause Feed */}
      <TopNavBar
        isLiveMode={true}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused(!isPaused)}
      />

      {/* Main Operations Canvas with Collapsible Sidebars & Zoom Effect */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Toggleable Left Sidebar: Alerts & Events */}
        <AnimatePresence initial={false}>
          {leftOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 'auto', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden flex-shrink-0 z-20"
            >
              <AlertsSidebar
                alerts={alerts}
                onClose={() => setLeftOpen(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center Blueprint Leaflet Map with Smooth Responsive Zoom */}
        <div className="flex-1 relative bg-background overflow-hidden flex flex-col">
          {/* Subtle Connection Health Banner when backend is offline */}
          {!telemetry.isOnline && (
            <div className="bg-status-critical/15 border-b border-status-critical/40 px-4 py-1.5 flex items-center justify-between z-30 font-data-mono text-xs text-status-critical">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-status-critical animate-pulse" />
                <span>BACKEND_OFFLINE — Telemetry connection to FastAPI backend (localhost:8000) dropped. Retrying...</span>
              </div>
              <span className="text-[10px] uppercase opacity-75">AUTO_RECONNECT</span>
            </div>
          )}

          <div className="flex-1 relative overflow-hidden">
            <CampusMap
              geoJsonData={geoJsonData}
              heatmapPoints={heatmapPoints}
              selectedZone={selectedZone}
              hoveredZoneId={hoveredZoneId}
              leftOpen={leftOpen}
              rightOpen={rightOpen}
              onSelectZone={(zone) => setSelectedZone(zone)}
              onHoverZone={(zoneId) => setHoveredZoneId(zoneId)}
            />

            {/* Floating Re-Open Button for Left Sidebar (when collapsed) */}
            {!leftOpen && (
              <button
                onClick={() => setLeftOpen(true)}
                className="absolute top-4 left-4 z-30 bg-surface border border-border-hairline hover:border-outline text-on-surface-variant hover:text-primary p-2 flex items-center gap-1.5 transition-colors text-xs font-data-mono"
                title="Open Alerts & Events Log"
              >
                <span className="material-symbols-outlined text-[18px]">
                  notifications_active
                </span>
                <span className="hidden sm:inline font-label-caps text-[10px] uppercase">
                  ALERTS
                </span>
              </button>
            )}

            {/* Floating Re-Open Button for Right Sidebar (when collapsed) */}
            {!rightOpen && (
              <button
                onClick={() => setRightOpen(true)}
                className="absolute top-4 right-4 z-30 bg-surface border border-border-hairline hover:border-outline text-on-surface-variant hover:text-primary p-2 flex items-center gap-1.5 transition-colors text-xs font-data-mono"
                title="Open Live Zones List"
              >
                <span className="hidden sm:inline font-label-caps text-[10px] uppercase">
                  ZONES
                </span>
                <span className="material-symbols-outlined text-[18px]">
                  keyboard_double_arrow_left
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Toggleable Right Sidebar: Live Zones List */}
        <AnimatePresence initial={false}>
          {rightOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="w-80 border-l border-border-hairline bg-background flex flex-col shrink-0 z-20 overflow-hidden"
            >
              <div className="p-gutter border-b border-border-hairline bg-surface sticky top-0 flex justify-between items-center z-10">
                <h2 className="font-headline-md text-headline-md text-primary font-medium">
                  Live Zones
                </h2>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-on-surface-variant font-data-mono text-xs">
                    <span>{zones.length}</span>
                    <span className="text-[10px] text-outline">MONITORED</span>
                  </div>
                  <button
                    onClick={() => setRightOpen(false)}
                    className="text-on-surface-variant hover:text-primary material-symbols-outlined text-[18px] cursor-pointer"
                    title="Collapse Live Zones Panel"
                  >
                    keyboard_double_arrow_right
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {zones.map((zone) => (
                  <ZoneCard
                    key={zone.id}
                    zone={zone}
                    isSelected={selectedZone?.id === zone.id}
                    isHovered={hoveredZoneId === zone.id}
                    onClick={() => setSelectedZone(zone)}
                    onMouseEnter={() => setHoveredZoneId(zone.id)}
                    onMouseLeave={() => setHoveredZoneId(null)}
                  />
                ))}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Clean Bottom Telemetry Footer */}
      <FooterBar
        showMarquee={false}
        statusText={telemetry.status}
        latency={telemetry.latency}
      />
    </div>
  );
}
