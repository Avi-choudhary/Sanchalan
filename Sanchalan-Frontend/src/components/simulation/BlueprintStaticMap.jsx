import React from 'react';

export default function BlueprintStaticMap({ onRunSimulation, loading, parameters }) {
  return (
    <div className="relative w-full h-full bg-background overflow-hidden select-none flex items-center justify-center">
      {/* Technical architectural grid background */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          backgroundImage:
            'linear-gradient(#17171A 1px, transparent 1px), linear-gradient(90deg, #17171A 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          opacity: 0.45,
        }}
      />

      {/* Blueprint Masterplan Background Image */}
      <img
        src="https://lh3.googleusercontent.com/aida/AEtjO1UnYOgf3bsyfc-jLR37_371C3lVheGwgXr9owbd0mw0bY9tTdsECWrt7zP-IAMGQvUBPa3GZla2IMre_d5aEK_TtsQI3S5IERuru1U9iK_ZdgQu6SfXovwfJD-VqNtoqoBMHScy1N_y3ZyvuZFUeygTqlNSURExbYDW5Y6OEc3wfvkbXFVEXDXJQDmyFHS7iypxMqPTgU4spFGdPwW5OSohdd4eX1PZovSCKaOZaCTMEBOvpgsHa7pePw"
        alt="Campus Masterplan Blueprint"
        className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-screen filter contrast-125 pointer-events-none"
      />

      {/* Architectural blueprint vector overlays */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-40"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        <path
          d="M38,48 L62,48 L62,62 L38,62 Z"
          fill="none"
          stroke="#4A5568"
          strokeWidth="0.3"
          strokeDasharray="1, 1"
        />
        <circle cx="50" cy="55" r="14" fill="none" stroke="#2D3748" strokeWidth="0.25" strokeDasharray="2, 2" />
        <path d="M15,75 L45,75 L45,88 L15,88 Z" fill="none" stroke="#4A5568" strokeWidth="0.3" />
        <path d="M68,25 L88,25 L88,40 L68,40 Z" fill="none" stroke="#4A5568" strokeWidth="0.3" />
      </svg>

      {/* Static Blueprint Tactical Sector Labels */}
      <div className="absolute top-[28%] left-[22%] flex flex-col items-center gap-0.5 z-20 pointer-events-none opacity-75">
        <span className="w-1.5 h-1.5 rounded-full bg-outline-variant" />
        <span className="font-data-mono text-[9px] text-on-surface-variant bg-surface/90 px-1.5 py-0.5 border border-border-hairline">
          SECTOR_Z001 (MAIN_EVENT_GROUND)
        </span>
      </div>

      <div className="absolute top-[52%] left-[45%] flex flex-col items-center gap-0.5 z-20 pointer-events-none opacity-75">
        <span className="w-1.5 h-1.5 rounded-full bg-outline-variant" />
        <span className="font-data-mono text-[9px] text-on-surface-variant bg-surface/90 px-1.5 py-0.5 border border-border-hairline">
          INGRESS_GATE_1 (PRIMARY)
        </span>
      </div>

      <div className="absolute top-[32%] right-[22%] flex flex-col items-center gap-0.5 z-20 pointer-events-none opacity-75">
        <span className="w-1.5 h-1.5 rounded-full bg-outline-variant" />
        <span className="font-data-mono text-[9px] text-on-surface-variant bg-surface/90 px-1.5 py-0.5 border border-border-hairline">
          SECTOR_Z004 (AUDITORIUM)
        </span>
      </div>

      {/* Center Setup Call-To-Action Card */}
      <div className="relative z-30 max-w-md w-full mx-4 bg-surface/95 border border-border-hairline p-6 shadow-2xl backdrop-blur-md text-center flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-500">
        <div className="w-12 h-12 rounded-full border border-primary/30 bg-primary/10 flex items-center justify-center text-primary mb-1">
          <span className="material-symbols-outlined text-[26px]">
            {loading ? 'sync' : 'view_in_ar'}
          </span>
        </div>

        <div>
          <span className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-widest block mb-1">
            GGSIPU DWARKA CAMPUS SIMULATOR
          </span>
          <h2 className="font-headline-md text-headline-md text-primary font-medium">
            3D Simulation Model Ready
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-2 max-w-xs mx-auto leading-relaxed">
            Configure parameters in the left panel and click below to generate the interactive 3D spatial simulation model and live crowd bottleneck heatmaps.
          </p>
        </div>

        <div className="w-full bg-background/80 border border-border-hairline p-3 text-left font-data-mono text-[11px] space-y-1 my-1">
          <div className="flex justify-between text-on-surface-variant">
            <span>TARGET ATTENDEES:</span>
            <span className="text-primary font-semibold">{(parameters?.attendees || 45200).toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-on-surface-variant">
            <span>INGRESS GATES:</span>
            <span className="text-on-surface font-semibold">{parameters?.activeGates || 12} ACTIVE</span>
          </div>
          <div className="flex justify-between text-on-surface-variant">
            <span>HAZARD CHECKS:</span>
            <span className="text-status-safe font-semibold">INITIALIZED</span>
          </div>
        </div>

        <button
          onClick={onRunSimulation}
          disabled={loading}
          className="w-full py-3 px-6 bg-primary text-background font-label-caps text-label-caps uppercase tracking-widest font-bold hover:bg-white transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[18px]">
            {loading ? 'sync' : 'play_arrow'}
          </span>
          <span>{loading ? 'GENERATING 3D MODEL...' : 'RUN SIMULATION'}</span>
        </button>
      </div>

      {/* Blueprint Status Badge (Bottom Left) */}
      <div className="absolute bottom-6 left-6 bg-surface/90 border border-border-hairline p-2.5 z-20 backdrop-blur-sm pointer-events-none">
        <span className="font-label-caps text-[9px] text-on-surface-variant uppercase tracking-wider block">
          VIEWPORT MODE: STATIC BLUEPRINT SETUP
        </span>
      </div>
    </div>
  );
}
