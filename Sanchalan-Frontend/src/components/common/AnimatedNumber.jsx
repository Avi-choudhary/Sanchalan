import React, { useEffect, useState, useRef } from 'react';

/**
 * AnimatedNumber Component
 * Smoothly counts up/down to new target values over ~600ms using easeOutQuad.
 */
export default function AnimatedNumber({
  value,
  duration = 600,
  decimals = 0,
  formatter = (v) => v.toLocaleString(),
  className = ""
}) {
  const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;
  const [displayValue, setDisplayValue] = useState(numericValue);
  const previousValueRef = useRef(numericValue);
  const startTimeRef = useRef(null);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    const startValue = previousValueRef.current;
    const endValue = numericValue;
    
    if (startValue === endValue) return;

    startTimeRef.current = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      
      // easeOutCubic curve
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = startValue + (endValue - startValue) * ease;
      
      setDisplayValue(current);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayValue(endValue);
        previousValueRef.current = endValue;
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [numericValue, duration]);

  const formatted = decimals > 0 
    ? displayValue.toFixed(decimals) 
    : formatter(Math.round(displayValue));

  return <span className={className}>{formatted}</span>;
}
