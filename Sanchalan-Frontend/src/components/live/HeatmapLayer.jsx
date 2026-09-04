import React, { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

/**
 * Creates an offscreen 256-color gradient palette lookup table
 * Matches the thermal camera / crowd density spectrum in the user's reference image:
 * Cool Violet/Blue -> Cyan -> Lime Green -> Yellow -> Orange -> Deep Red -> White-Hot Core
 */
function createColorPalette(customStops) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  const gradient = ctx.createLinearGradient(0, 0, 256, 1);
  const stops = customStops || {
    0.00: 'rgba(30, 20, 180, 0.0)',     // Transparent base
    0.15: 'rgba(40, 70, 240, 0.35)',     // Cool indigo/blue
    0.30: 'rgba(0, 210, 255, 0.65)',     // Vivid cyan
    0.50: 'rgba(50, 245, 90, 0.85)',     // Bright lime green
    0.70: 'rgba(255, 230, 0, 0.95)',     // Luminous yellow
    0.85: 'rgba(255, 80, 0, 0.98)',      // Fiery orange-red
    0.96: 'rgba(255, 10, 30, 1.0)',      // Deep crimson
    1.00: 'rgba(255, 255, 255, 1.0)'     // White-hot core
  };

  for (const [stop, color] of Object.entries(stops)) {
    gradient.addColorStop(parseFloat(stop), color);
  }

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 1);

  return ctx.getImageData(0, 0, 256, 1).data;
}

/**
 * Creates a pre-rendered radial brush circle for stamp performance
 */
function createBrush(radius, blurRatio = 0.85) {
  const brushCanvas = document.createElement('canvas');
  const size = radius * 2;
  brushCanvas.width = size;
  brushCanvas.height = size;
  const ctx = brushCanvas.getContext('2d');

  const innerR = Math.max(0, radius * (1 - blurRatio));
  const gradient = ctx.createRadialGradient(radius, radius, innerR, radius, radius, radius);
  gradient.addColorStop(0.0, 'rgba(0,0,0,1.0)');
  gradient.addColorStop(0.4, 'rgba(0,0,0,0.75)');
  gradient.addColorStop(0.7, 'rgba(0,0,0,0.35)');
  gradient.addColorStop(1.0, 'rgba(0,0,0,0.0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  return brushCanvas;
}

/**
 * Dynamic Canvas Heatmap Overlay for Leaflet
 */
export default function HeatmapLayer({
  points = [],
  radius = 42,
  blur = 0.85,
  opacity = 0.88,
  minOpacity = 0.05,
  maxIntensity = 1.0,
  animated = true
}) {
  const map = useMap();
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const paletteRef = useRef(null);
  const brushRef = useRef(null);
  
  // Interpolation state for smooth fluid transitions
  const currentPointsRef = useRef([]);
  const targetPointsRef = useRef([]);
  const animProgressRef = useRef(1);

  // Initialize palette and brush
  useEffect(() => {
    paletteRef.current = createColorPalette();
    brushRef.current = createBrush(radius, blur);
  }, [radius, blur]);

  // Handle incoming points and trigger smooth interpolation
  useEffect(() => {
    if (!points || points.length === 0) return;

    if (currentPointsRef.current.length === 0 || !animated) {
      currentPointsRef.current = points.map(p => ({ ...p, currentIntensity: p.intensity }));
      targetPointsRef.current = points;
      animProgressRef.current = 1;
    } else {
      targetPointsRef.current = points;
      animProgressRef.current = 0;
    }
  }, [points, animated]);

  // Main Leaflet Canvas Overlay Setup
  useEffect(() => {
    if (!map) return;

    const container = map.getPanes().overlayPane;
    let canvas = canvasRef.current;

    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'leaflet-heatmap-layer pointer-events-none transition-opacity duration-300';
      canvas.style.position = 'absolute';
      canvas.style.left = '0px';
      canvas.style.top = '0px';
      canvas.style.zIndex = '350';
      canvas.style.mixBlendMode = 'screen';
      canvasRef.current = canvas;
      container.appendChild(canvas);
    }

    // Render loop
    function redraw() {
      if (!canvas || !map) return;

      const size = map.getSize();
      const bounds = map.getBounds();
      const topLeft = map.latLngToLayerPoint(bounds.getNorthWest());

      // Resize canvas if needed
      if (canvas.width !== size.x || canvas.height !== size.y) {
        canvas.width = size.x;
        canvas.height = size.y;
      }

      L.DomUtil.setPosition(canvas, topLeft);

      const ctx = canvas.getContext('2d');
      if (!ctx || size.x === 0 || size.y === 0) return;

      ctx.clearRect(0, 0, size.x, size.y);

      // Advance animation progression
      if (animProgressRef.current < 1) {
        animProgressRef.current = Math.min(1, animProgressRef.current + 0.045);
      }
      const t = animProgressRef.current;

      // Create offscreen shadow canvas for alpha accumulation
      const shadowCanvas = document.createElement('canvas');
      shadowCanvas.width = size.x;
      shadowCanvas.height = size.y;
      const sCtx = shadowCanvas.getContext('2d');
      if (!sCtx || !brushRef.current || !paletteRef.current) return;

      const brush = brushRef.current;
      const brushRadius = radius;

      // Update and stamp points
      const current = currentPointsRef.current;
      const target = targetPointsRef.current;

      target.forEach((tp, idx) => {
        const cp = current[idx] || tp;
        const interpIntensity = cp.currentIntensity !== undefined
          ? cp.currentIntensity + (tp.intensity - cp.currentIntensity) * t
          : tp.intensity;

        if (t >= 1) {
          cp.currentIntensity = tp.intensity;
        }

        const pt = map.latLngToContainerPoint([tp.lat, tp.lng]);

        // Only draw if within extended viewport bounds
        if (pt.x >= -brushRadius * 2 && pt.x <= size.x + brushRadius * 2 &&
            pt.y >= -brushRadius * 2 && pt.y <= size.y + brushRadius * 2) {
          
          const alpha = Math.min(1.0, Math.max(minOpacity, interpIntensity / maxIntensity));
          sCtx.globalAlpha = alpha;
          sCtx.drawImage(brush, pt.x - brushRadius, pt.y - brushRadius);
        }
      });

      // Recolor shadow canvas alpha to the thermal gradient spectrum
      const image = sCtx.getImageData(0, 0, size.x, size.y);
      const data = image.data;
      const palette = paletteRef.current;
      const len = data.length;

      for (let i = 0; i < len; i += 4) {
        const a = data[i + 3];
        if (a > 0) {
          const offset = a * 4;
          data[i] = palette[offset];         // R
          data[i + 1] = palette[offset + 1]; // G
          data[i + 2] = palette[offset + 2]; // B
          data[i + 3] = Math.min(255, Math.round(a * opacity * (palette[offset + 3] / 255))); // A
        }
      }

      ctx.putImageData(image, 0, 0);

      // Continue animation if transitioning
      if (animProgressRef.current < 1) {
        animFrameRef.current = requestAnimationFrame(redraw);
      }
    }

    function onMapMove() {
      redraw();
    }

    map.on('move', onMapMove);
    map.on('moveend', onMapMove);
    map.on('zoomend', onMapMove);
    map.on('resize', onMapMove);

    redraw();

    return () => {
      map.off('move', onMapMove);
      map.off('moveend', onMapMove);
      map.off('zoomend', onMapMove);
      map.off('resize', onMapMove);
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (canvas && canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
      canvasRef.current = null;
    };
  }, [map, radius, blur, opacity, minOpacity, maxIntensity, points]);

  return null;
}
