import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * AlertsSidebar Component
 * Dedicated left sidebar for the Live Monitoring screen.
 * Supports smooth collapsible toggle, filters, animated alert entries, and timestamps.
 */
export default function AlertsSidebar({
  alerts = [],
  onClearAlerts,
  onClose,
  className = ""
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'critical' | 'caution' | 'safe'

  const filteredAlerts = alerts.filter((alert) => {
    if (filter === 'all') return true;
    return alert.type === filter;
  });

  const statusBorderStyles = {
    critical: '!border-l-status-critical',
    caution: '!border-l-status-caution',
    safe: '!border-l-status-safe',
    neutral: '!border-l-primary-fixed-dim'
  };

  const statusTextStyles = {
    critical: 'text-status-critical',
    caution: 'text-status-caution',
    safe: 'text-status-safe',
    neutral: 'text-on-surface-variant'
  };

  return (
    <aside className={`w-80 lg:w-[320px] border-r border-border-hairline bg-background flex flex-col shrink-0 z-20 select-none ${className}`}>
      {/* Header with Title, Count, Close Button */}
      <div className="p-gutter border-b border-border-hairline bg-surface sticky top-0 z-10 flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-status-critical" />
            <h2 className="font-headline-md text-headline-md text-primary font-medium tracking-tight">
              Alerts &amp; Events
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-data-mono text-xs text-on-surface-variant">
              {filteredAlerts.length} <span className="text-[10px] text-outline">LOGS</span>
            </span>
            {onClose && (
              <button
                onClick={onClose}
                className="text-on-surface-variant hover:text-primary material-symbols-outlined text-[18px] cursor-pointer"
                title="Collapse Alerts Panel"
              >
                keyboard_double_arrow_left
              </button>
            )}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 pt-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'ALL' },
            { id: 'critical', label: 'CRITICAL' },
            { id: 'caution', label: 'CAUTION' },
            { id: 'safe', label: 'NOMINAL' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`font-label-caps text-[10px] px-2.5 py-1 border uppercase tracking-wider transition-colors ${
                filter === tab.id
                  ? 'bg-surface-variant border-primary text-primary font-bold'
                  : 'bg-surface border-border-hairline text-on-surface-variant hover:text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Alerts Stack */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence initial={false}>
          {filteredAlerts.map((alert, idx) => {
            const borderStyle = statusBorderStyles[alert.type] || statusBorderStyles.neutral;
            const textStyle = statusTextStyles[alert.type] || statusTextStyles.neutral;
            const ageOpacity = Math.max(0.55, 1 - (idx * 0.08));

            return (
              <motion.div
                key={alert.id || `${alert.text}-${idx}`}
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: ageOpacity, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className={`bg-surface border border-border-hairline border-l-2 ${borderStyle} p-3 flex flex-col gap-1.5 hover:bg-surface-container-low transition-colors`}
              >
                {/* Top Meta Line */}
                <div className="flex justify-between items-center text-[10px] font-data-mono">
                  <div className={`flex items-center gap-1.5 font-medium ${textStyle}`}>
                    <span className="material-symbols-outlined text-[14px]">
                      {alert.icon || (alert.type === 'critical' ? 'warning' : alert.type === 'caution' ? 'error' : 'check_circle')}
                    </span>
                    <span className="uppercase tracking-wider">
                      {alert.type === 'critical' ? 'HIGH HAZARD' : alert.type === 'caution' ? 'CAUTION' : 'SYSTEM NOMINAL'}
                    </span>
                  </div>

                  <span className="text-outline">
                    {alert.timestamp || 'JUST NOW'}
                  </span>
                </div>

                {/* Event Message */}
                <p className="font-body-sm text-xs text-on-surface leading-relaxed">
                  {alert.text}
                </p>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredAlerts.length === 0 && (
          <div className="py-12 flex flex-col items-center justify-center text-center text-on-surface-variant font-data-mono text-xs gap-2">
            <span className="material-symbols-outlined text-outline text-[24px]">verified</span>
            <span>No active alerts in this category</span>
          </div>
        )}
      </div>

      {/* Bottom Summary Bar */}
      <div className="p-3 bg-surface border-t border-border-hairline flex justify-between items-center text-[11px] font-data-mono text-on-surface-variant">
        <span>INCIDENT RESPONSE:</span>
        <span className="text-status-safe font-medium">ONLINE (AUTO)</span>
      </div>
    </aside>
  );
}
