import React from 'react';

/**
 * ProgressBar Component
 * Hairline operations-grade metric bar with customizable thresholds.
 */
export default function ProgressBar({
  percentage = 0,
  status = 'safe',
  height = 'h-2',
  className = ''
}) {
  const normalizedStatus = status === 'risk' ? 'critical' : status;

  const bgStyles = {
    safe: 'bg-status-safe',
    caution: 'bg-status-caution',
    critical: 'bg-status-critical',
    primary: 'bg-primary'
  };

  const fillClass = bgStyles[normalizedStatus] || bgStyles.safe;
  const clamped = Math.min(100, Math.max(0, percentage));

  return (
    <div className={`w-full ${height} bg-background border border-border-hairline overflow-hidden ${className}`}>
      <div 
        className={`h-full ${fillClass} transition-all duration-300 ease-out`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
