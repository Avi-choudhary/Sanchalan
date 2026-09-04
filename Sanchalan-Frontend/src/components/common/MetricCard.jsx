import React, { useMemo } from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import AnimatedNumber from './AnimatedNumber';

/**
 * MetricCard Component
 * Displays operational telemetry metrics with smooth left-border stripe color transitions,
 * count-up/down numeric animations, and clean minimal trend sparklines (8-10 points).
 */
export default function MetricCard({
  label,
  value,
  rawNumericValue,
  unit = '',
  status = 'neutral',
  icon,
  subtext,
  progress,
  sparklineData,
  className = ''
}) {
  const normalizedStatus = status === 'risk' ? 'critical' : status;

  const statusStyles = {
    safe: {
      borderLeft: '!border-l-status-safe',
      textValue: 'text-status-safe',
      iconColor: 'text-status-safe',
      progressBg: 'bg-status-safe',
      lineStroke: '#7A9B7E'
    },
    caution: {
      borderLeft: '!border-l-status-caution',
      textValue: 'text-status-caution',
      iconColor: 'text-status-caution',
      progressBg: 'bg-status-caution',
      lineStroke: '#B08D57'
    },
    critical: {
      borderLeft: '!border-l-status-critical',
      textValue: 'text-status-critical',
      iconColor: 'text-status-critical',
      progressBg: 'bg-status-critical',
      lineStroke: '#A6564C'
    },
    neutral: {
      borderLeft: '!border-l-primary-fixed-dim',
      textValue: 'text-primary',
      iconColor: 'text-on-surface-variant',
      progressBg: 'bg-primary',
      lineStroke: '#8e9192'
    }
  };

  const style = statusStyles[normalizedStatus] || statusStyles.neutral;

  // Extract or generate recent 8-10 points trend sparkline
  const chartData = useMemo(() => {
    if (sparklineData && sparklineData.length > 0) {
      return sparklineData.map((val, idx) => ({ i: idx, v: val }));
    }
    // Generate subtle synthetic trend based on current numeric value
    const baseVal = typeof rawNumericValue === 'number' 
      ? rawNumericValue 
      : typeof value === 'number' 
      ? value 
      : parseFloat(value) || 50;
    
    return [
      { i: 0, v: baseVal * 0.94 },
      { i: 1, v: baseVal * 0.96 },
      { i: 2, v: baseVal * 0.95 },
      { i: 3, v: baseVal * 0.98 },
      { i: 4, v: baseVal * 0.97 },
      { i: 5, v: baseVal * 1.01 },
      { i: 6, v: baseVal * 0.99 },
      { i: 7, v: baseVal * 1.02 },
      { i: 8, v: baseVal }
    ];
  }, [sparklineData, rawNumericValue, value]);

  // Determine if numeric count-up applies
  const isNumeric = typeof rawNumericValue === 'number' || typeof value === 'number';
  const numericVal = typeof rawNumericValue === 'number' ? rawNumericValue : (typeof value === 'number' ? value : parseFloat(value));
  const isDecimal = String(value).includes('.');

  return (
    <div className={`bg-surface border border-border-hairline border-l-2 ${style.borderLeft} transition-colors duration-400 ease-out p-5 flex flex-col gap-2 relative overflow-hidden ${className}`}>
      {/* Top Header Row */}
      <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
        {label}
      </span>
      
      {/* Value & Icon Row */}
      <div className="flex items-baseline justify-between mt-1">
        <div className="flex items-baseline gap-1.5">
          {isNumeric && !isNaN(numericVal) ? (
            <span className={`font-data-mono text-display font-medium ${style.textValue}`}>
              <AnimatedNumber 
                value={numericVal} 
                decimals={isDecimal ? 1 : 0} 
                duration={600} 
              />
            </span>
          ) : (
            <span className={`font-data-mono text-display font-medium ${style.textValue}`}>
              {value}
            </span>
          )}

          {unit && (
            <span className="font-data-mono text-xs text-on-surface-variant">
              {unit}
            </span>
          )}
        </div>
        
        {icon && (
          <span className={`material-symbols-outlined text-[20px] ${style.iconColor}`}>
            {icon}
          </span>
        )}
      </div>

      {/* Lightweight Sparkline Trend (8-10 points, single-color line, zero glow/fill) */}
      <div className="h-7 w-full mt-1.5 opacity-65">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
            <Line
              type="monotone"
              dataKey="v"
              stroke={style.lineStroke}
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={true}
              animationDuration={500}
              animationEasing="ease-out"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Progress Bar (Optional) */}
      {progress !== undefined && (
        <div className="h-1 w-full bg-background mt-1 border border-border-hairline">
          <div 
            className={`h-full ${style.progressBg} transition-all duration-500 ease-out`} 
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}

      {/* Subtext */}
      {subtext && (
        <span className="font-body-sm text-outline-variant text-[10px] mt-0.5 font-data-mono">
          {subtext}
        </span>
      )}
    </div>
  );
}
