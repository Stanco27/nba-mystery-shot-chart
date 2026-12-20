import { useState } from 'react';

export interface CourtShot {
  loc_x: number;
  loc_y: number;
  shot_made_flag: number;
  action_type: string;
  shot_distance: number;
  shot_zone_basic: string;
}

interface CourtProps {
  shots: CourtShot[];
  teamLogoUrl?: string;
}

export default function Court({ shots, teamLogoUrl }: CourtProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const courtLineColor = '#475569';
  const hoveredShot = hoveredIdx !== null ? shots[hoveredIdx] : null;

  return (
    <div className="h-full w-full">
      {/* Basketball Court SVG */}
      <div className="relative h-full w-full mx-auto">
        {hoveredShot && (
          <div
            className={`absolute top-3 z-10 max-w-64 rounded-lg border border-slate-700 bg-slate-900/95 px-3 py-2 text-xs text-slate-200 shadow-lg pointer-events-none ${
              hoveredShot.loc_x < 0 ? 'left-3' : 'right-3'
            }`}
          >
            <p className="font-semibold text-white">
              {hoveredShot.shot_made_flag === 1 ? 'Made Shot' : 'Missed Shot'}
            </p>
            <p>{hoveredShot.action_type}</p>
            <p className="text-slate-400">
              {hoveredShot.shot_zone_basic} ({hoveredShot.shot_distance} ft)
            </p>
            <p className="text-slate-400">
              Coordinates: {hoveredShot.loc_x}, {hoveredShot.loc_y}
            </p>
          </div>
        )}

        <svg
          viewBox="-250 -52.5 500 470"
          className="h-full w-full rounded-xl bg-slate-900 border border-slate-800 shadow-2xl"
        >
          {/* Outer Half-Court Boundary */}
          <rect x={-250} y={-52.5} width={500} height={470} fill="none" stroke={courtLineColor} strokeWidth={2} />

          {/* Paint / Key */}
          <rect x={-80} y={-52.5} width={160} height={190} fill="none" stroke={courtLineColor} strokeWidth={2} />

          {/* Inner Paint Lane */}
          <rect x={-60} y={-52.5} width={120} height={190} fill="none" stroke={courtLineColor} strokeWidth={1.5} />

          {/* Free Throw Circle */}
          <path d="M -60 137.5 A 60 60 0 0 0 60 137.5" fill="none" stroke={courtLineColor} strokeWidth={2} />
          <path d="M -60 137.5 A 60 60 0 0 1 60 137.5" fill="none" stroke={courtLineColor} strokeWidth={2} strokeDasharray="8 8" />

          {/* Restricted Area Arc */}
          <path d="M -40 0 A 40 40 0 0 0 40 0" fill="none" stroke={courtLineColor} strokeWidth={2} />

          {/* Three-Point Line */}
          <path d="M -220 -52.5 L -220 89.48 A 237.5 237.5 0 0 0 220 89.48 L 220 -52.5" fill="none" stroke={courtLineColor} strokeWidth={2} />

          {/* Center Court Team Logo */}
          {teamLogoUrl && (
            <image
              href={teamLogoUrl}
              x={-105}
              y={312.5}
              width={210}
              height={210}
              preserveAspectRatio="xMidYMid meet"
              opacity={0.75}
              pointerEvents="none"
            />
          )}

          {/* Shot Markers */}
          <g>
            {shots.map((shot, idx) => {
              const isMade = shot.shot_made_flag === 1;
              const cx = -shot.loc_x;
              const cy = shot.loc_y;
              const isHovered = hoveredIdx === idx;

              return isMade ? (
                <circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 6 : 4.5}
                  fill={isHovered ? '#34d399' : '#10b981'}
                  fillOpacity={isHovered ? 1 : 0.85}
                  stroke={isHovered ? '#ffffff' : '#064e3b'}
                  strokeWidth={isHovered ? 1.5 : 1}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              ) : (
                <g
                  key={idx}
                  transform={`translate(${cx}, ${cy})`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <circle r={6} fill="transparent" />
                  <line
                    x1={isHovered ? -4.5 : -3.5}
                    y1={isHovered ? -4.5 : -3.5}
                    x2={isHovered ? 4.5 : 3.5}
                    y2={isHovered ? 4.5 : 3.5}
                    stroke={isHovered ? '#ffffff' : '#f43f5e'}
                    strokeWidth={isHovered ? 2.4 : 1.8}
                    strokeOpacity={isHovered ? 1 : 0.75}
                  />
                  <line
                    x1={isHovered ? 4.5 : 3.5}
                    y1={isHovered ? -4.5 : -3.5}
                    x2={isHovered ? -4.5 : -3.5}
                    y2={isHovered ? 4.5 : 3.5}
                    stroke={isHovered ? '#ffffff' : '#f43f5e'}
                    strokeWidth={isHovered ? 2.4 : 1.8}
                    strokeOpacity={isHovered ? 1 : 0.75}
                  />
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}