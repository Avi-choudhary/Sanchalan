import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * ExpandableRow Accordion Item
 * Smooth height and opacity transitions via Framer Motion.
 */
export default function ExpandableRow({
  title,
  summaryValue,
  status = 'neutral',
  details = [],
  isOpen = false,
  onToggle,
  className = ''
}) {
  const statusBorderStyles = {
    safe: '!border-l-status-safe',
    caution: '!border-l-status-caution',
    critical: '!border-l-status-critical',
    neutral: '!border-l-transparent'
  };

  const statusTextStyles = {
    safe: 'text-status-safe',
    caution: 'text-status-caution',
    critical: 'text-status-critical',
    neutral: 'text-primary'
  };

  const borderClass = status !== 'neutral' ? `border-l-2 ${statusBorderStyles[status]}` : '';
  const textClass = statusTextStyles[status] || 'text-primary';

  return (
    <div className={`bg-surface border border-border-hairline transition-colors select-none ${className}`}>
      {/* Clickable Header Summary */}
      <button
        type="button"
        onClick={onToggle}
        className={`w-full flex justify-between items-center p-4 cursor-pointer hover:bg-surface-variant transition-colors text-left ${borderClass}`}
      >
        <div className="flex items-center gap-3">
          <motion.span
            animate={{ rotate: isOpen ? 90 : 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="material-symbols-outlined text-on-surface-variant text-[20px]"
          >
            chevron_right
          </motion.span>
          <span className="font-headline-md text-body-lg text-primary font-medium">
            {title}
          </span>
        </div>

        <span className={`font-data-mono text-data-mono font-medium ${textClass}`}>
          {summaryValue}
        </span>
      </button>

      {/* Smoothly Animated Height Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="p-4 pt-1 border-t border-border-hairline">
              <div className="flex flex-col gap-2.5 mt-2">
                {details.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs sm:text-sm">
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      {item.label}
                    </span>
                    <span
                      className={`font-data-mono font-medium ${
                        item.status === 'critical'
                          ? 'text-status-critical'
                          : item.status === 'caution'
                          ? 'text-status-caution'
                          : item.status === 'safe'
                          ? 'text-status-safe'
                          : 'text-on-surface'
                      }`}
                    >
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
