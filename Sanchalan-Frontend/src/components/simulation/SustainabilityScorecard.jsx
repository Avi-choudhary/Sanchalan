import React from 'react';
import ProgressBar from '../common/ProgressBar';

export default function SustainabilityScorecard({
  score = 78,
  washroomCoverage = 92,
  wasteBinDensity = 'Optimal - 12m',
  className = ''
}) {
  let scoreStatus = 'safe';
  if (score < 30) scoreStatus = 'critical';
  else if (score < 70) scoreStatus = 'caution';

  return (
    <div className={`h-auto md:h-[120px] bg-background border-t border-border-hairline flex flex-col md:flex-row items-center px-gutter md:px-container-padding py-4 md:py-0 gap-6 md:gap-12 flex-shrink-0 select-none ${className}`}>
      {/* Score Meter */}
      <div className="flex flex-col gap-1 w-full md:w-64">
        <div className="flex justify-between items-end">
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
            Sustainability Score
          </span>
          <span className="font-data-mono text-data-mono text-primary font-medium">
            {score}/100
          </span>
        </div>
        <div className="h-1.5 w-full bg-surface border border-border-hairline mt-2">
          <div 
            className={`h-full ${
              scoreStatus === 'critical' ? 'bg-status-critical' :
              scoreStatus === 'caution' ? 'bg-status-caution' : 'bg-status-safe'
            } transition-all duration-300`} 
            style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
          />
        </div>
      </div>

      <div className="hidden md:block h-10 w-[1px] bg-border-hairline mx-2"></div>

      {/* Metric Indicators */}
      <div className="flex flex-wrap items-center gap-6 md:gap-12 w-full md:flex-1">
        {/* Washroom Coverage */}
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 border border-border-hairline bg-surface flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[20px]">water_drop</span>
          </div>
          <div className="flex flex-col">
            <span className="font-label-caps text-label-caps text-outline-variant uppercase">
              Washroom Coverage
            </span>
            <span className="font-data-mono text-primary text-sm mt-0.5 font-medium">
              {washroomCoverage}%
            </span>
          </div>
        </div>

        {/* Waste Density */}
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 border border-border-hairline bg-surface flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[20px]">recycling</span>
          </div>
          <div className="flex flex-col">
            <span className="font-label-caps text-label-caps text-outline-variant uppercase">
              Waste Bin Density
            </span>
            <span className="font-data-mono text-status-caution text-sm mt-0.5 font-medium">
              {wasteBinDensity}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
