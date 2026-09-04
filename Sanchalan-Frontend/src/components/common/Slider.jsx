import React, { useState, useEffect } from 'react';

/**
 * Custom Styled Hairline Slider with Live Readout & Interactive Thumb Scale
 * - Scale up 1.1x while dragged (no shadow/glow)
 * - Immediate live numerical feedback as the thumb moves
 * - Calls onChange live while allowing parent debounce/commit
 */
export default function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  displayValue,
  minLabel,
  maxLabel,
  onChange,
  onCommit,
  className = ''
}) {
  const [localVal, setLocalVal] = useState(value);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isDragging) {
      setLocalVal(value);
    }
  }, [value, isDragging]);

  const handleChange = (e) => {
    const val = Number(e.target.value);
    setLocalVal(val);
    if (onChange) onChange(val);
  };

  const handlePointerDown = () => {
    setIsDragging(true);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    if (onCommit) onCommit(localVal);
  };

  const formattedValue = displayValue !== undefined ? displayValue : localVal.toLocaleString();
  const lowerLabel = minLabel !== undefined ? minLabel : min.toLocaleString();
  const upperLabel = maxLabel !== undefined ? maxLabel : max.toLocaleString();

  return (
    <div className={`flex flex-col gap-2 select-none ${className}`}>
      <div className="flex justify-between items-end mb-1">
        <label className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
          {label}
        </label>
        <span className={`font-data-mono text-sm font-medium transition-colors ${
          isDragging ? 'text-primary font-bold' : 'text-on-surface'
        }`}>
          {formattedValue}
        </span>
      </div>

      <div className="relative flex items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={localVal}
          onChange={handleChange}
          onMouseDown={handlePointerDown}
          onMouseUp={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchEnd={handlePointerUp}
          className={`w-full cursor-pointer transition-transform ${
            isDragging ? 'thumb-active' : ''
          }`}
        />
      </div>

      <div className="flex justify-between font-data-mono text-[10px] text-outline-variant mt-0.5">
        <span>{lowerLabel}</span>
        <span>{upperLabel}</span>
      </div>
    </div>
  );
}
