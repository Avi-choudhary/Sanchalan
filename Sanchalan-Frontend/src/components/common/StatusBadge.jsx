import React from 'react';

/**
 * StatusBadge Component
 * Design Rule: Desaturated, ink-like status representation. NEVER glow or pulse.
 * Safe (<30%): muted sage #7A9B7E
 * Caution (30-70%): dulled ochre #B08D57
 * High risk (>70%): muted clay #A6564C
 */
export default function StatusBadge({
  status = 'safe',
  label,
  value,
  variant = 'card', // 'card' | 'pill' | 'inline' | 'dot'
  className = ''
}) {
  const normalizedStatus = status === 'risk' ? 'critical' : status;

  const colorMap = {
    safe: {
      bg: 'bg-status-safe',
      text: 'text-status-safe',
      border: 'border-status-safe',
      borderLeft: '!border-l-status-safe',
      defaultLabel: 'SAFE / NOMINAL'
    },
    caution: {
      bg: 'bg-status-caution',
      text: 'text-status-caution',
      border: 'border-status-caution',
      borderLeft: '!border-l-status-caution',
      defaultLabel: 'CAUTION THRESHOLD'
    },
    critical: {
      bg: 'bg-status-critical',
      text: 'text-status-critical',
      border: 'border-status-critical',
      borderLeft: '!border-l-status-critical',
      defaultLabel: 'HIGH RISK'
    }
  };

  const config = colorMap[normalizedStatus] || colorMap.safe;
  const displayLabel = label || (value !== undefined ? `${value}%` : config.defaultLabel);

  if (variant === 'dot') {
    return (
      <span className={`inline-flex items-center gap-1.5 ${className}`}>
        <span className={`w-2 h-2 rounded-full ${config.bg}`}></span>
        {label && <span className={`font-label-caps text-label-caps ${config.text} uppercase tracking-wider`}>{label}</span>}
      </span>
    );
  }

  if (variant === 'pill') {
    return (
      <div className={`inline-flex items-center gap-2 border border-border-hairline px-3 py-1 bg-surface ${className}`}>
        <span className={`w-2 h-2 rounded-full ${config.bg}`}></span>
        <span className={`font-label-caps text-label-caps ${config.text} tracking-widest uppercase`}>
          {displayLabel}
        </span>
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <span className={`inline-flex items-center gap-2 font-data-mono text-xs ${config.text} ${className}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${config.bg}`}></span>
        {displayLabel}
      </span>
    );
  }

  // Default 'card' variant: Card with hairline border and 2px left stripe
  return (
    <div className={`border border-border-hairline border-l-2 ${config.borderLeft} bg-surface p-4 flex items-center gap-3 ${className}`}>
      <div className={`w-2 h-2 rounded-full ${config.bg}`}></div>
      <span className={`font-label-caps text-label-caps ${config.text} uppercase tracking-widest mt-0.5`}>
        {displayLabel}
      </span>
    </div>
  );
}
