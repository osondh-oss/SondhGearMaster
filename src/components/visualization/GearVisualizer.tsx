import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCw, Eye, Sliders, Zap } from 'lucide-react';

interface GearVisualizerProps {
  gearA: number;
  gearB: number;
  gearC?: number;
  gearD?: number;
  calculatedRatio?: number;
  targetRatio?: number;
}

export const GearVisualizer: React.FC<GearVisualizerProps> = ({
  gearA,
  gearB,
  gearC,
  gearD,
  calculatedRatio,
  targetRatio,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [showPitchCircles, setShowPitchCircles] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [rotationAngle, setRotationAngle] = useState(0);

  // Rotation animation loop
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setRotationAngle((prev) => (prev + 1.5 * speedMultiplier) % 360);
    }, 20);
    return () => clearInterval(interval);
  }, [isPlaying, speedMultiplier]);

  // Radii proportional to tooth count
  const radiusA = Math.max(25, Math.min(80, gearA * 0.85));
  const radiusB = Math.max(25, Math.min(80, gearB * 0.85));
  const radiusC = gearC ? Math.max(25, Math.min(80, gearC * 0.85)) : 0;
  const radiusD = gearD ? Math.max(25, Math.min(80, gearD * 0.85)) : 0;

  // Center coordinates
  const cxA = 120;
  const cyA = 150;
  const cxB = cxA + radiusA + radiusB - 4; // Meshed with A
  const cyB = cyA;

  // Second pair C & D positioning
  const cxC = cxB;
  const cyC = cyB; // Mounted on same shaft as B (compound gear)
  const cxD = cxC + radiusC + radiusD - 4; // Meshed with C
  const cyD = cyC;

  // Rotation velocities (opposing for meshed, same for compound shaft)
  const angleA = rotationAngle;
  const angleB = -rotationAngle * (gearA / gearB);
  const angleC = angleB; // Same shaft as B
  const angleD = gearC && gearD ? -angleC * (gearC / gearD) : 0;

  // Helper to generate SVG Gear Teeth Path
  const renderGearSVG = (
    cx: number,
    cy: number,
    radius: number,
    teeth: number,
    rotation: number,
    color: string,
    label: string,
    isCompound = false
  ) => {
    const pitchRadius = radius;
    const outerRadius = radius + 6;
    const innerRadius = radius - 8;
    const holeRadius = Math.max(8, radius * 0.25);

    const teethElements = [];
    const toothAngle = (2 * Math.PI) / teeth;

    for (let i = 0; i < teeth; i++) {
      const a = i * toothAngle + (rotation * Math.PI) / 180;
      const x1 = cx + innerRadius * Math.cos(a - toothAngle * 0.25);
      const y1 = cy + innerRadius * Math.sin(a - toothAngle * 0.25);
      const x2 = cx + outerRadius * Math.cos(a - toothAngle * 0.1);
      const y2 = cy + outerRadius * Math.sin(a - toothAngle * 0.1);
      const x3 = cx + outerRadius * Math.cos(a + toothAngle * 0.1);
      const y3 = cy + outerRadius * Math.sin(a + toothAngle * 0.1);
      const x4 = cx + innerRadius * Math.cos(a + toothAngle * 0.25);
      const y4 = cy + innerRadius * Math.sin(a + toothAngle * 0.25);

      teethElements.push(
        <polygon
          key={`t-${i}`}
          points={`${x1},${y1} ${x2},${y2} ${x3},${y3} ${x4},${y4}`}
          fill={color}
          opacity={isCompound ? 0.85 : 1}
        />
      );
    }

    return (
      <g key={label}>
        {/* Pitch Circle */}
        {showPitchCircles && (
          <circle
            cx={cx}
            cy={cy}
            r={pitchRadius}
            fill="none"
            stroke="#06B6D4"
            strokeDasharray="3,3"
            strokeWidth="1"
            opacity="0.6"
          />
        )}

        {/* Gear Body Circle */}
        <circle cx={cx} cy={cy} r={innerRadius} fill={color} opacity={isCompound ? 0.7 : 0.9} />

        {/* Teeth */}
        {teethElements}

        {/* Inner Hub / Keyway */}
        <circle cx={cx} cy={cy} r={holeRadius} fill="#0B1020" stroke="#94A3B8" strokeWidth="1.5" />
        <rect
          x={cx - 2}
          y={cy - holeRadius - 2}
          width={4}
          height={5}
          fill="#94A3B8"
          transform={`rotate(${rotation}, ${cx}, ${cy})`}
        />

        {/* Spokes */}
        {[0, 90, 180, 270].map((deg) => {
          const a = ((deg + rotation) * Math.PI) / 180;
          return (
            <line
              key={deg}
              x1={cx + holeRadius * Math.cos(a)}
              y1={cy + holeRadius * Math.sin(a)}
              x2={cx + (innerRadius - 4) * Math.cos(a)}
              y2={cy + (innerRadius - 4) * Math.sin(a)}
              stroke="#0B1020"
              strokeWidth="2.5"
              opacity="0.8"
            />
          );
        })}

        {/* Label */}
        {showLabels && (
          <g>
            <rect
              x={cx - 24}
              y={cy + radius + 12}
              width={48}
              height={20}
              rx={6}
              fill="#111827"
              stroke={color}
              strokeWidth="1"
            />
            <text
              x={cx}
              y={cy + radius + 26}
              textAnchor="middle"
              fill="#F8FAFC"
              fontSize="11"
              fontWeight="bold"
              fontFamily="JetBrains Mono"
            >
              {label}: {teeth}T
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="bg-[#111827] border border-white/10 rounded-16 p-4 text-slate-100 shadow-glass">
      {/* Visualizer Toolbar */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-400" />
          <h3 className="text-sm font-bold tracking-wide uppercase text-slate-200">
            Drivetrain Gear Train Simulator
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 transition-colors"
            title={isPlaying ? 'Pause Simulation' : 'Play Simulation'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setSpeedMultiplier((prev) => (prev === 1 ? 2 : prev === 2 ? 0.5 : 1))}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-mono text-cyan-400 border border-slate-700"
            title="Cycle Speed"
          >
            {speedMultiplier}x Speed
          </button>

          <button
            onClick={() => setShowPitchCircles(!showPitchCircles)}
            className={`p-2 rounded-lg border transition-colors ${
              showPitchCircles
                ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-400'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
            title="Toggle Pitch Circles"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full overflow-x-auto flex justify-center py-4 bg-[#0B1020]/80 rounded-xl border border-slate-800">
        <svg
          width={gearC && gearD ? Math.max(550, cxD + radiusD + 60) : Math.max(380, cxB + radiusB + 60)}
          height={280}
          className="overflow-visible"
        >
          {/* Shaft Connection Line for Compound Shaft B/C */}
          {gearC && gearD && (
            <line
              x1={cxB}
              y1={cyB}
              x2={cxC}
              y2={cyC}
              stroke="#F59E0B"
              strokeWidth="6"
              strokeDasharray="4,2"
              opacity="0.8"
            />
          )}

          {/* Render Gear A (Driver) */}
          {renderGearSVG(cxA, cyA, radiusA, gearA, angleA, '#3B82F6', 'Gear A')}

          {/* Render Gear B (Driven 1) */}
          {renderGearSVG(cxB, cyB, radiusB, gearB, angleB, '#06B6D4', 'Gear B')}

          {/* Render Gear C (Driver 2) */}
          {gearC && renderGearSVG(cxC, cyC, radiusC, gearC, angleC, '#22C55E', 'Gear C', true)}

          {/* Render Gear D (Driven 2) */}
          {gearC && gearD && renderGearSVG(cxD, cyD, radiusD, gearD, angleD, '#F59E0B', 'Gear D')}
        </svg>
      </div>

      {/* Telemetry / Readout Footer */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-400 block text-[10px] uppercase">Input Ratio (A/B)</span>
          <span className="text-blue-400 font-bold text-sm">{(gearA / gearB).toFixed(6)}</span>
        </div>

        {gearC && gearD ? (
          <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase">Output Ratio (C/D)</span>
            <span className="text-emerald-400 font-bold text-sm">{(gearC / gearD).toFixed(6)}</span>
          </div>
        ) : (
          <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase">Gear Train Type</span>
            <span className="text-slate-200 font-bold text-sm">Single Pair</span>
          </div>
        )}

        <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-400 block text-[10px] uppercase">Total Overall Ratio</span>
          <span className="text-cyan-400 font-bold text-sm">
            {calculatedRatio ? calculatedRatio.toFixed(6) : ((gearA / gearB) * (gearC && gearD ? gearC / gearD : 1)).toFixed(6)}
          </span>
        </div>

        <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
          <span className="text-slate-400 block text-[10px] uppercase">Rotation Direction D</span>
          <span className="text-amber-400 font-bold text-sm">
            {gearC && gearD ? (angleD > 0 ? 'CW ↻' : 'CCW ↺') : angleB > 0 ? 'CW ↻' : 'CCW ↺'}
          </span>
        </div>
      </div>
    </div>
  );
};
