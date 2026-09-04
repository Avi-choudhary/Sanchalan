import React from 'react';

/**
 * EmptyState Component
 * Clean technical line-art empty state matching the monochrome blueprint language.
 */
export default function EmptyState({
  title = "No Telemetry Data Available",
  description = "Awaiting operational signal from campus edge nodes.",
  icon = "radar",
  actionLabel,
  onAction,
  className = ""
}) {
  return (
    <div className={`bg-surface border border-border-hairline p-8 flex flex-col items-center justify-center text-center select-none ${className}`}>
      {/* Blueprint technical icon circle */}
      <div className="w-12 h-12 border border-border-hairline bg-background flex items-center justify-center mb-3">
        <span className="material-symbols-outlined text-outline text-[24px]">
          {icon}
        </span>
      </div>

      <h4 className="font-headline-md text-sm font-medium text-primary mb-1 tracking-tight">
        {title}
      </h4>

      <p className="font-body-sm text-xs text-on-surface-variant max-w-xs leading-relaxed mb-4">
        {description}
      </p>

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="border border-border-hairline bg-background text-on-surface-variant hover:text-primary hover:border-outline px-3 py-1.5 font-label-caps text-[10px] uppercase tracking-wider transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
