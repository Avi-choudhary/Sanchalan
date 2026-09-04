import React from 'react';
import { motion } from 'framer-motion';
import AnimatedNumber from './AnimatedNumber';

/**
 * Pure SVG Circular Progress Gauge with Framer Motion Arc Interpolation
 * Animates arc fill from 0 on mount and smoothly transitions on value change (600ms ease-out).
 */
export default function CircularGauge({
  score = 78,
  max = 100,
  label = "Sustainability Score",
  size = 132,
  className = ""
}) {
  const normalizedScore = Math.min(Math.max(Number(score) || 0, 0), max);
  const percentage = (normalizedScore / max) * 100;
  
  // Radius = 45, Circumference = 2 * Math.PI * 45 = 282.743
  const circumference = 282.74;
  const targetOffset = circumference - (circumference * percentage) / 100;

  // Status color determination
  let strokeColorHex = "#7A9B7E"; // Safe
  if (percentage < 30) {
    strokeColorHex = "#A6564C"; // Critical
  } else if (percentage < 70) {
    strokeColorHex = "#B08D57"; // Caution
  }

  return (
    <div className={`flex flex-col items-center justify-center p-4 select-none ${className}`}>
      <div 
        className="relative flex items-center justify-center"
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        <svg 
          className="w-full h-full transform -rotate-90" 
          viewBox="0 0 100 100"
        >
          {/* Background Track Circle */}
          <circle
            className="text-border-hairline"
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          {/* Animated Arc Circle Fill */}
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={strokeColorHex}
            strokeWidth="4"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            strokeLinecap="butt"
          />
        </svg>

        {/* Center Score Counter */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="font-display text-display text-primary tracking-tight font-medium">
            <AnimatedNumber value={normalizedScore} duration={600} />
          </span>
          <span className="font-label-caps text-label-caps text-on-surface-variant">
            /{max}
          </span>
        </div>
      </div>

      {label && (
        <span className="mt-4 font-headline-md text-body-lg text-primary text-center font-medium">
          {label}
        </span>
      )}
    </div>
  );
}
