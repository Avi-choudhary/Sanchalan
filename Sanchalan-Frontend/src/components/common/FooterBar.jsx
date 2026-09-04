import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * FooterBar Component
 * Control room telemetry & status footer.
 * Supports smooth sliding entry of new events/alerts with aging opacity fade.
 */
export default function FooterBar({
  alerts = [],
  statusText = "Connected",
  latency = "24ms",
  version = "v4.2.19-PROD",
  showMarquee = false,
  className = ""
}) {
  return (
    <footer className={`bg-background border-t border-border-hairline flex flex-col w-full z-20 shrink-0 select-none ${className}`}>
      {/* Animated Alerts Stream */}
      {showMarquee && (
        <div className="h-10 border-b border-border-hairline bg-surface flex items-center px-gutter overflow-hidden relative">
          <div className="font-label-caps text-label-caps text-on-surface-variant mr-4 border-r border-border-hairline pr-4 py-1 shrink-0">
            ALERTS &amp; EVENTS
          </div>
          <div className="flex items-center gap-8 font-data-mono text-xs whitespace-nowrap overflow-x-auto no-scrollbar py-2">
            <AnimatePresence initial={false}>
              {alerts.map((alert, idx) => {
                // Calculate age opacity: idx 0 = 1.0, aging down to ~0.50
                const ageOpacity = Math.max(0.50, 1 - (idx * 0.15));

                return (
                  <motion.div
                    key={alert.id || alert.text}
                    initial={{ opacity: 0, y: -10, scale: 0.98 }}
                    animate={{ opacity: ageOpacity, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center gap-4 shrink-0"
                  >
                    {idx > 0 && <div className="w-px h-4 bg-border-hairline shrink-0" />}
                    <div
                      className={`flex items-center gap-2 ${
                        alert.type === 'critical' ? 'text-status-critical' :
                        alert.type === 'caution' ? 'text-status-caution' :
                        alert.type === 'safe' ? 'text-status-safe' : 'text-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {alert.icon || (alert.type === 'critical' ? 'warning' : 'info')}
                      </span>
                      <span>{alert.text}</span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Standard status strip */}
      <div className="flex flex-col sm:flex-row justify-between items-center px-container-padding py-2.5 w-full text-data-mono font-data-mono text-on-surface-variant text-xs gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-status-safe rounded-full"></span>
          <span className="text-status-safe">Backend API: {statusText}</span>
        </div>

        <div className="hidden md:flex gap-6">
          <span>System Integrity: 99.9%</span>
          <span>Latency: {latency}</span>
          <span>Model: {version}</span>
        </div>

        <div className="text-outline text-[11px]">
          © 2026 Sanchalan • Campus Safety &amp; Intelligence Platform
        </div>
      </div>
    </footer>
  );
}
