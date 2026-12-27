import type { HazardIntelligence } from '../data/earthpulseData';

interface HazardVisualProps {
  hazardId: HazardIntelligence['id'];
}

/**
 * Custom scientific cartographic SVG graphics designed specifically
 * for each EarthPulse hazard intelligence domain.
 */
export function HazardVisual({ hazardId }: HazardVisualProps) {
  if (hazardId === 'flood') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#0a1e18]">
        <svg
          viewBox="0 0 480 260"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="flood-basin" cx="56%" cy="54%" r="58%">
              <stop offset="0%" stopColor="#569E6B" stopOpacity="0.34" />
              <stop offset="48%" stopColor="#315C43" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#071713" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="flood-flow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A4B99A" stopOpacity="0.1" />
              <stop offset="50%" stopColor="#B7E47A" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#569E6B" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          <rect width="480" height="260" fill="#091b16" />
          <ellipse cx="268" cy="142" rx="220" ry="120" fill="url(#flood-basin)" />

          {/* Catchment Isobars / Contours */}
          {[32, 62, 92, 124, 158, 194].map((r, i) => (
            <ellipse
              key={r}
              cx={268 - i * 8}
              cy={142 + i * 3}
              rx={r * 1.18}
              ry={r * 0.62}
              fill="none"
              stroke="#A4B99A"
              strokeOpacity={0.28 - i * 0.032}
              strokeWidth={i === 1 ? 1.4 : 0.9}
              transform={`rotate(-12 268 142)`}
            />
          ))}

          {/* River Basin & Drainage Tributaries */}
          <path
            d="M -10 72 C 95 76, 150 112, 240 132 C 330 152, 390 120, 495 168"
            fill="none"
            stroke="url(#flood-flow)"
            strokeWidth="2.4"
          />
          <path
            d="M 45 215 C 125 190, 175 148, 242 134"
            fill="none"
            stroke="#569E6B"
            strokeOpacity="0.45"
            strokeWidth="1.4"
          />
          <path
            d="M 185 18 C 215 62, 232 95, 250 132"
            fill="none"
            stroke="#A4B99A"
            strokeOpacity="0.32"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          {/* Rainfall Matrix Ticks */}
          {Array.from({ length: 14 }).map((_, i) => (
            <line
              key={i}
              x1={38 + i * 32}
              y1={24 + (i % 3) * 14}
              x2={30 + i * 32}
              y2={58 + (i % 3) * 16}
              stroke="#B7E47A"
              strokeOpacity={0.14 + (i % 4) * 0.06}
              strokeWidth="1"
            />
          ))}

          {/* Survey Grid */}
          <g stroke="#A4B99A" strokeOpacity="0.06" strokeWidth="1">
            <line x1="120" y1="0" x2="120" y2="260" />
            <line x1="240" y1="0" x2="240" y2="260" />
            <line x1="360" y1="0" x2="360" y2="260" />
            <line x1="0" y1="130" x2="480" y2="130" />
          </g>

          <circle cx="242" cy="134" r="4" fill="#B7E47A" />
          <circle cx="242" cy="134" r="14" fill="none" stroke="#B7E47A" strokeOpacity="0.45" />
          <text
            x="264"
            y="128"
            fill="#E8EEE8"
            fillOpacity="0.72"
            fontSize="10"
            fontFamily="IBM Plex Mono, monospace"
            letterSpacing="1"
          >
            BASIN CONVERGENCE
          </text>
        </svg>
      </div>
    );
  }

  if (hazardId === 'heatwave') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#121c16]">
        <svg
          viewBox="0 0 480 260"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="heat-core" cx="62%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#D48046" stopOpacity="0.42" />
              <stop offset="40%" stopColor="#D1B159" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#071713" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="heat-secondary" cx="24%" cy="68%" r="42%">
              <stop offset="0%" stopColor="#D48046" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#071713" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="480" height="260" fill="#0d1b15" />
          <rect width="480" height="260" fill="url(#heat-core)" />
          <rect width="480" height="260" fill="url(#heat-secondary)" />

          {/* Urban Heat Isotherm Curves */}
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <path
              key={idx}
              d={`M ${180 - idx * 28} ${260} C ${195 - idx * 22} ${160 - idx * 8}, ${240 + idx * 14} ${42 - idx * 4}, ${390 + idx * 16} ${20 + idx * 22}`}
              fill="none"
              stroke={idx < 2 ? '#D48046' : '#A4B99A'}
              strokeOpacity={idx < 2 ? 0.5 - idx * 0.14 : 0.22 - idx * 0.02}
              strokeWidth={idx === 0 ? 1.6 : 1}
            />
          ))}

          {/* Surface Thermal Matrix Cells */}
          {Array.from({ length: 12 }).map((_, col) =>
            Array.from({ length: 5 }).map((__, row) => {
              const dist = Math.hypot(col - 7.5, row - 2.1);
              const opacity = Math.max(0.03, 0.22 - dist * 0.035);
              return (
                <rect
                  key={`${col}-${row}`}
                  x={26 + col * 36}
                  y={32 + row * 40}
                  width="24"
                  height="24"
                  rx="2"
                  fill={dist < 2.8 ? '#D48046' : '#315C43'}
                  fillOpacity={opacity}
                />
              );
            })
          )}

          {/* Canopy Cooling Gap Marker */}
          <circle cx="298" cy="118" r="3.8" fill="#D48046" />
          <circle cx="298" cy="118" r="15" fill="none" stroke="#D48046" strokeOpacity="0.48" />
          <text
            x="40"
            y="224"
            fill="#E8EEE8"
            fillOpacity="0.7"
            fontSize="10"
            fontFamily="IBM Plex Mono, monospace"
            letterSpacing="1"
          >
            LAND SURFACE ISOTHERMS
          </text>
        </svg>
      </div>
    );
  }

  if (hazardId === 'drought') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#0c1d16]">
        <svg
          viewBox="0 0 480 260"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="drought-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D1B159" stopOpacity="0.22" />
              <stop offset="55%" stopColor="#315C43" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#071713" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <rect width="480" height="260" fill="#0b1b15" />
          <rect width="480" height="260" fill="url(#drought-grad)" />

          {/* Soil Moisture Horizon Strata */}
          {[68, 102, 134, 166, 198, 228].map((y, idx) => (
            <path
              key={y}
              d={`M -10 ${y} Q ${120 + idx * 14} ${y - 12 + idx * 4}, ${240} ${y + 6} T 490 ${y - 8 + idx * 2}`}
              fill="none"
              stroke={idx < 2 ? '#D1B159' : '#A4B99A'}
              strokeOpacity={idx < 2 ? 0.45 - idx * 0.1 : 0.25 - idx * 0.03}
              strokeWidth={idx === 0 ? 1.6 : 1.05}
            />
          ))}

          {/* Deficit Vertical Trend Bars */}
          {Array.from({ length: 18 }).map((_, i) => {
            const deficitHeight = 22 + Math.sin(i * 0.45) * 16 + i * 2.5;
            return (
              <rect
                key={i}
                x={36 + i * 23}
                y={192 - deficitHeight}
                width="3"
                height={deficitHeight}
                rx="1.5"
                fill={i > 10 ? '#D1B159' : '#569E6B'}
                fillOpacity={i > 10 ? 0.55 : 0.3}
              />
            );
          })}

          <text
            x="36"
            y="228"
            fill="#E8EEE8"
            fillOpacity="0.7"
            fontSize="10"
            fontFamily="IBM Plex Mono, monospace"
            letterSpacing="1"
          >
            ROOT-ZONE MOISTURE STRATA
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0b1b15]">
      <svg
        viewBox="0 0 480 260"
        className="w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="slope-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#B85A52" stopOpacity="0.28" />
            <stop offset="45%" stopColor="#315C43" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#071713" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <rect width="480" height="260" fill="#091a14" />
        <rect width="480" height="260" fill="url(#slope-grad)" />

        {/* Steep Elevation Ridge Profiles */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const offset = i * 22;
          return (
            <path
              key={i}
              d={`M -10 ${44 + offset} C 85 ${20 + offset}, 148 ${68 + offset}, 218 ${105 + offset * 0.72} C 292 ${144 + offset * 0.52}, 365 ${175 + offset * 0.45}, 492 ${208 + offset * 0.35}`}
              fill="none"
              stroke={i === 2 || i === 3 ? '#B85A52' : '#A4B99A'}
              strokeOpacity={i === 2 || i === 3 ? 0.56 : 0.24 - i * 0.015}
              strokeWidth={i === 2 ? 1.8 : 1}
            />
          );
        })}

        {/* Slip Plane Vector Markers */}
        <path
          d="M 164 62 L 222 118 L 288 156"
          fill="none"
          stroke="#B85A52"
          strokeWidth="1.5"
          strokeDasharray="5 5"
          strokeOpacity="0.8"
        />
        <circle cx="222" cy="118" r="4" fill="#B85A52" />
        <circle cx="222" cy="118" r="14" fill="none" stroke="#B85A52" strokeOpacity="0.45" />

        <text
          x="32"
          y="228"
          fill="#E8EEE8"
          fillOpacity="0.7"
          fontSize="10"
          fontFamily="IBM Plex Mono, monospace"
          letterSpacing="1"
        >
          SLOPE &amp; SATURATION PROFILE
        </text>
      </svg>
    </div>
  );
}
