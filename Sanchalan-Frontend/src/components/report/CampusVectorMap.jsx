import React, { useState } from 'react';

// Minimalist sector definitions focusing on the USICT academic complex and event perimeters
const MINIMAL_SECTORS = [
  {
    id: 'usict-main',
    code: 'USICT-E',
    name: 'USICT Main Engineering Complex',
    type: 'Academic & Hackathon Labs',
    area: '4,850 m²',
    capacity: 3200,
    headcountPct: 0.28,
    waterLiters: 11900,
    wasteKg: 357,
    powerKw: 145,
    status: 'safe',
    statusText: 'Nominal Egress',
    color: '#38BDF8'
  },
  {
    id: 'usict-atrium',
    code: 'ATRIUM',
    name: 'Central Academic Quad & Atrium',
    type: 'Covered Open Foyer',
    area: '2,100 m²',
    capacity: 1800,
    headcountPct: 0.18,
    waterLiters: 7650,
    wasteKg: 229,
    powerKw: 65,
    status: 'safe',
    statusText: 'Buffer Optimal',
    color: '#34D399'
  },
  {
    id: 'anugoonj-ground',
    code: 'Z001',
    name: 'Anugoonj Arena & Lawns',
    type: 'Primary Event Ground',
    area: '8,208 m²',
    capacity: 16416,
    headcountPct: 0.38,
    waterLiters: 16150,
    wasteKg: 485,
    powerKw: 160,
    status: 'caution',
    statusText: 'High Density',
    color: '#F59E0B'
  },
  {
    id: 'audi-complex',
    code: 'Z004',
    name: 'Main Auditorium & Seminar Hall',
    type: 'Cultural Performance Hall',
    area: '2,800 m²',
    capacity: 3507,
    headcountPct: 0.16,
    waterLiters: 6800,
    wasteKg: 204,
    powerKw: 85,
    status: 'safe',
    statusText: 'Nominal Flow',
    color: '#818CF8'
  }
];

export default function CampusVectorMap({ reportData, onSelectSector }) {
  const [activeSectorId, setActiveSectorId] = useState('usict-main');
  const [hoveredId, setHoveredId] = useState(null);

  const selectedSector = MINIMAL_SECTORS.find((s) => s.id === activeSectorId) || MINIMAL_SECTORS[0];
  const totalTurnout = reportData?.predictedTurnout || 8500;

  const handleSelect = (sector) => {
    setActiveSectorId(sector.id);
    if (onSelectSector) onSelectSector(sector);
  };

  return (
    <div className="bg-[#0B0B0C] border border-border-hairline rounded-none overflow-hidden select-none flex flex-col relative">
      {/* Minimalist Top Header Strip */}
      <div className="px-4 py-3 bg-[#111114] border-b border-border-hairline flex items-center justify-between z-20">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary" />
          <span className="font-data-mono text-xs text-primary font-medium tracking-wider uppercase">
            USICT CAMPUS ARCHITECTURAL SCHEMATIC
          </span>
          <span className="text-outline text-xs hidden sm:inline">• SECTOR 16-C DWARKA</span>
        </div>

        {/* Minimalist Sector Switcher Pills */}
        <div className="flex items-center gap-1">
          {MINIMAL_SECTORS.map((sec) => (
            <button
              key={sec.id}
              onClick={() => handleSelect(sec)}
              className={`px-2.5 py-1 text-[10px] font-data-mono uppercase tracking-wider transition-all cursor-pointer border ${
                activeSectorId === sec.id
                  ? 'bg-primary text-background border-primary font-bold'
                  : 'bg-transparent border-transparent text-on-surface-variant hover:text-white hover:border-border-hairline'
              }`}
            >
              {sec.code}
            </button>
          ))}
        </div>
      </div>

      {/* Minimalist CAD Blueprint Vector Canvas */}
      <div className="relative w-full h-[440px] bg-[#09090B] overflow-hidden flex items-center justify-center p-4">
        {/* Subtle CAD Crosshairs in the 4 corners */}
        <span className="absolute top-3 left-3 font-data-mono text-[9px] text-[#3F3F46] pointer-events-none">
          + 28°35'41"N 77°01'09"E
        </span>
        <span className="absolute top-3 right-3 font-data-mono text-[9px] text-[#3F3F46] pointer-events-none">
          + ELEVATION 216M
        </span>
        <span className="absolute bottom-3 left-3 font-data-mono text-[9px] text-[#3F3F46] pointer-events-none">
          + SCALE 1:500 (METRIC)
        </span>
        <span className="absolute bottom-3 right-3 font-data-mono text-[9px] text-[#3F3F46] pointer-events-none">
          + GRID CAD-REF 16C
        </span>

        {/* Clean Blueprint Radial & Isometric Grid Background */}
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '48px 48px'
          }}
        />

        {/* High-Precision Minimalist SVG Map */}
        <svg
          viewBox="0 0 900 480"
          className="w-full h-full object-contain filter drop-shadow-lg"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Minimal Pattern Hatching for Lawns */}
            <pattern id="cadHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            </pattern>

            <pattern id="activeHatch" width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(56,189,248,0.15)" strokeWidth="1" />
            </pattern>

            {/* Subtle Glow Filter */}
            <filter id="softGlow" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* 1. Subtle Outer Campus Contour */}
          <path
            d="M 120,40 L 680,40 Q 820,50 860,160 L 860,440 L 80,440 L 120,40 Z"
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1.2"
            strokeDasharray="4, 4"
          />

          {/* 2. Arterial Campus Transit Avenues */}
          {/* Southern Road */}
          <line x1="60" y1="425" x2="880" y2="425" stroke="#1F1F24" strokeWidth="10" strokeLinecap="round" />
          <line x1="60" y1="425" x2="880" y2="425" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" strokeDasharray="6, 6" />

          {/* Connecting Spine */}
          <line x1="430" y1="40" x2="430" y2="425" stroke="#1F1F24" strokeWidth="8" />
          <line x1="430" y1="40" x2="430" y2="425" stroke="rgba(255,255,255,0.15)" strokeWidth="0.8" strokeDasharray="4, 4" />

          {/* North-East Loop Avenue */}
          <path d="M 430,70 L 680,70 Q 780,80 810,180 L 810,425" fill="none" stroke="#1F1F24" strokeWidth="8" />

          {/* 3. SECTOR: Anugoonj Lawns & Cricket Arena (West) */}
          <g
            onClick={() => handleSelect(MINIMAL_SECTORS[2])}
            onMouseEnter={() => setHoveredId('anugoonj-ground')}
            onMouseLeave={() => setHoveredId(null)}
            className="cursor-pointer transition-all duration-300"
          >
            <rect
              x="130"
              y="160"
              width="240"
              height="240"
              fill={activeSectorId === 'anugoonj-ground' ? 'url(#activeHatch)' : 'url(#cadHatch)'}
              stroke={activeSectorId === 'anugoonj-ground' ? '#F59E0B' : hoveredId === 'anugoonj-ground' ? '#D97706' : 'rgba(255,255,255,0.18)'}
              strokeWidth={activeSectorId === 'anugoonj-ground' ? 2 : 1}
              filter={activeSectorId === 'anugoonj-ground' ? 'url(#softGlow)' : undefined}
            />
            {/* Minimalist Pitch & Boundary Ring */}
            <circle cx="250" cy="280" r="85" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.8" strokeDasharray="3, 3" />
            <rect x="245" y="260" width="10" height="40" fill="rgba(255,255,255,0.15)" />
            
            <text x="250" y="284" textAnchor="middle" fill={activeSectorId === 'anugoonj-ground' ? '#F59E0B' : '#71717A'} fontFamily="monospace" fontSize="9" letterSpacing="0.1em">
              Z001: ANUGOONJ LAWNS
            </text>
          </g>

          {/* 4. SECTOR: USICT Engineering Complex & Wings (Center) */}
          <g
            onClick={() => handleSelect(MINIMAL_SECTORS[0])}
            onMouseEnter={() => setHoveredId('usict-main')}
            onMouseLeave={() => setHoveredId(null)}
            className="cursor-pointer transition-all duration-300"
          >
            {/* Main Multi-Wing Block Layout */}
            <path
              d="M 460,170 L 610,170 L 610,310 L 580,310 L 580,340 L 490,340 L 490,310 L 460,310 Z"
              fill={activeSectorId === 'usict-main' ? 'rgba(56,189,248,0.12)' : 'rgba(255,255,255,0.03)'}
              stroke={activeSectorId === 'usict-main' ? '#38BDF8' : hoveredId === 'usict-main' ? '#0284C7' : 'rgba(255,255,255,0.3)'}
              strokeWidth={activeSectorId === 'usict-main' ? 2 : 1.2}
              filter={activeSectorId === 'usict-main' ? 'url(#softGlow)' : undefined}
            />

            {/* Courtyard Cutouts */}
            <rect x="480" y="195" width="40" height="40" fill="#09090B" stroke="rgba(255,255,255,0.15)" strokeWidth="0.8" />
            <rect x="545" y="195" width="40" height="40" fill="#09090B" stroke="rgba(255,255,255,0.15)" strokeWidth="0.8" />

            {/* Central Atrium Spine */}
            <line x1="535" y1="170" x2="535" y2="340" stroke="rgba(56,189,248,0.4)" strokeWidth="1" strokeDasharray="2, 2" />

            {/* Minimalist Pin for USICT */}
            <circle cx="535" cy="255" r="4" fill="#38BDF8" />
            <circle cx="535" cy="255" r="9" fill="none" stroke="#38BDF8" strokeWidth="0.8" opacity="0.6" className="animate-ping" />

            <text x="535" y="325" textAnchor="middle" fill={activeSectorId === 'usict-main' ? '#38BDF8' : '#D4D4D8'} fontFamily="monospace" fontSize="9.5" fontWeight="bold" letterSpacing="0.05em">
              USICT MAIN BLOCK
            </text>
          </g>

          {/* 5. SECTOR: Central Atrium & Quad (South of USICT) */}
          <g
            onClick={() => handleSelect(MINIMAL_SECTORS[1])}
            onMouseEnter={() => setHoveredId('usict-atrium')}
            onMouseLeave={() => setHoveredId(null)}
            className="cursor-pointer transition-all duration-300"
          >
            <rect
              x="475"
              y="355"
              width="120"
              height="55"
              fill={activeSectorId === 'usict-atrium' ? 'rgba(52,211,153,0.12)' : 'rgba(255,255,255,0.02)'}
              stroke={activeSectorId === 'usict-atrium' ? '#34D399' : hoveredId === 'usict-atrium' ? '#10B981' : 'rgba(255,255,255,0.18)'}
              strokeWidth={activeSectorId === 'usict-atrium' ? 2 : 1}
            />
            <text x="535" y="386" textAnchor="middle" fill={activeSectorId === 'usict-atrium' ? '#34D399' : '#71717A'} fontFamily="monospace" fontSize="8.5" letterSpacing="0.05em">
              ATRIUM PLAZA
            </text>
          </g>

          {/* 6. SECTOR: Auditorium & Open Theater (North) */}
          <g
            onClick={() => handleSelect(MINIMAL_SECTORS[3])}
            onMouseEnter={() => setHoveredId('audi-complex')}
            onMouseLeave={() => setHoveredId(null)}
            className="cursor-pointer transition-all duration-300"
          >
            <polygon
              points="475,90 595,90 615,145 455,145"
              fill={activeSectorId === 'audi-complex' ? 'rgba(129,140,248,0.12)' : 'rgba(255,255,255,0.02)'}
              stroke={activeSectorId === 'audi-complex' ? '#818CF8' : hoveredId === 'audi-complex' ? '#6366F1' : 'rgba(255,255,255,0.18)'}
              strokeWidth={activeSectorId === 'audi-complex' ? 2 : 1}
            />
            <text x="535" y="122" textAnchor="middle" fill={activeSectorId === 'audi-complex' ? '#818CF8' : '#71717A'} fontFamily="monospace" fontSize="8.5" letterSpacing="0.05em">
              Z004: AUDITORIUM
            </text>
          </g>

          {/* 7. Minimalist Tactical Nodes (Gates & Water) */}
          {/* Gate 1 (South-East) */}
          <g transform="translate(810, 425)">
            <circle cx="0" cy="0" r="3" fill="#EF4444" />
            <text x="0" y="14" textAnchor="middle" fill="#A1A1AA" fontFamily="monospace" fontSize="7.5">GATE 1</text>
          </g>

          {/* Gate 2 (North) */}
          <g transform="translate(680, 70)">
            <circle cx="0" cy="0" r="3" fill="#3B82F6" />
            <text x="0" y="-8" textAnchor="middle" fill="#A1A1AA" fontFamily="monospace" fontSize="7.5">GATE 2</text>
          </g>

          {/* Potable Sump Icon */}
          <g transform="translate(360, 210)">
            <circle cx="0" cy="0" r="2.5" fill="#38BDF8" />
            <circle cx="0" cy="0" r="6" fill="none" stroke="#38BDF8" strokeWidth="0.6" opacity="0.5" />
          </g>
        </svg>

        {/* Minimalist Floating Sector HUD (Bottom Center/Left) */}
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:min-w-[340px] bg-[#111114]/95 border border-border-hairline p-3 backdrop-blur-md z-20">
          <div className="flex items-center justify-between border-b border-border-hairline pb-1.5 mb-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedSector.color }} />
              <span className="font-data-mono text-xs text-white font-bold">
                {selectedSector.code} — {selectedSector.name}
              </span>
            </div>
            <span className="font-data-mono text-[9px] px-1.5 py-0.5 border border-border-hairline text-on-surface-variant">
              {selectedSector.statusText}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center font-data-mono text-xs">
            <div className="bg-[#18181B] p-1.5 border border-border-hairline">
              <span className="text-[8.5px] text-outline block uppercase">HEADCOUNT</span>
              <span className="text-white font-bold">{Math.round(totalTurnout * selectedSector.headcountPct).toLocaleString()}</span>
            </div>
            <div className="bg-[#18181B] p-1.5 border border-border-hairline">
              <span className="text-[8.5px] text-outline block uppercase">WATER (L)</span>
              <span className="text-[#38BDF8] font-bold">{(selectedSector.waterLiters / 1000).toFixed(1)}k</span>
            </div>
            <div className="bg-[#18181B] p-1.5 border border-border-hairline">
              <span className="text-[8.5px] text-outline block uppercase">WASTE (KG)</span>
              <span className="text-[#34D399] font-bold">{selectedSector.wasteKg}</span>
            </div>
            <div className="bg-[#18181B] p-1.5 border border-border-hairline">
              <span className="text-[8.5px] text-outline block uppercase">POWER (KW)</span>
              <span className="text-[#F59E0B] font-bold">{selectedSector.powerKw}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Minimal Footer Legend */}
      <div className="px-4 py-2 bg-[#111114] border-t border-border-hairline flex items-center justify-between text-[11px] font-data-mono text-on-surface-variant">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 bg-[#38BDF8] rounded-full inline-block" /> USICT Block
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 bg-[#F59E0B] rounded-full inline-block" /> Anugoonj Lawns
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 bg-[#818CF8] rounded-full inline-block" /> Auditorium
          </span>
        </div>
        <span className="hidden sm:inline text-[10px] text-outline">
          CLICK SECTORS TO INSPECT SPATIAL LOAD
        </span>
      </div>
    </div>
  );
}
