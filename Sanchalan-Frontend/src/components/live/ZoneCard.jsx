import React from 'react';

/**
 * ZoneCard Component
 * Real-time zone status card for the live feed sidebar.
 * Supports hover sync with map polygons and active selection state.
 */
export default function ZoneCard({
  zone,
  isSelected = false,
  isHovered = false,
  onClick,
  onMouseEnter,
  onMouseLeave
}) {
  const {
    name,
    status = 'safe',
    density = 1.0,
    headcount,
    sparkline = [20, 30, 40, 50, 60, 70],
    trendText
  } = zone;

  const normalizedStatus = status === 'risk' ? 'critical' : status;

  const statusStyles = {
    safe: {
      borderLeft: 'bg-status-safe',
      dot: 'bg-status-safe',
      text: 'text-status-safe',
      sparklineActive: 'bg-status-safe'
    },
    caution: {
      borderLeft: 'bg-status-caution',
      dot: 'bg-status-caution',
      text: 'text-status-caution',
      sparklineActive: 'bg-status-caution'
    },
    critical: {
      borderLeft: 'bg-status-critical',
      dot: 'bg-status-critical',
      text: 'text-status-critical',
      sparklineActive: 'bg-status-critical'
    }
  };

  const currentStyle = statusStyles[normalizedStatus] || statusStyles.safe;

  return (
    <div
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`bg-surface border relative pl-3 transition-colors duration-200 cursor-pointer select-none ${
        isSelected
          ? 'border-primary bg-surface-container-high'
          : isHovered
          ? 'border-outline-variant bg-surface-container-low'
          : 'border-border-hairline hover:bg-surface-container-low hover:border-outline-variant'
      }`}
    >
      {/* 2px Solid Left Border Stripe per design rule */}
      <div className={`absolute left-0 top-0 bottom-0 w-[2px] ${currentStyle.borderLeft} transition-colors duration-300`} />

      <div className="p-3">
        {/* Header: Zone name + solid status dot */}
        <div className="flex justify-between items-start mb-1.5">
          <span className={`font-body-md font-medium ${isSelected || isHovered ? 'text-primary' : 'text-on-surface'}`}>
            {name}
          </span>
          <span className={`w-2 h-2 rounded-full ${currentStyle.dot} mt-1`} />
        </div>

        {/* Telemetry Row */}
        <div className="flex justify-between items-end mb-2">
          <div className={`font-data-mono text-data-mono font-medium ${currentStyle.text}`}>
            DENSITY: {density.toFixed(1)}
          </div>
          {headcount !== undefined && (
            <div className="font-data-mono text-sm text-primary">
              {headcount.toLocaleString()}{' '}
              <span className="text-[10px] text-on-surface-variant">HDCT</span>
            </div>
          )}
        </div>

        {/* Sparkline trajectory bars */}
        {sparkline && sparkline.length > 0 && (
          <div className="h-6 w-full flex items-end gap-1 mb-2 pt-1 border-t border-border-hairline">
            {sparkline.map((val, idx) => {
              const isLast = idx === sparkline.length - 1;
              const heightPct = Math.min(100, Math.max(15, val));
              return (
                <div
                  key={idx}
                  className={`flex-1 ${
                    isLast ? currentStyle.sparklineActive : 'bg-surface-variant'
                  } transition-all duration-300`}
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>
        )}

        {/* Trend alert text */}
        {trendText && (
          <div className={`text-[11px] font-data-mono ${currentStyle.text} flex items-center gap-1`}>
            <span className="material-symbols-outlined text-[14px]">
              {normalizedStatus === 'critical' ? 'trending_up' : normalizedStatus === 'caution' ? 'warning' : 'check'}
            </span>
            <span>{trendText}</span>
          </div>
        )}
      </div>
    </div>
  );
}
