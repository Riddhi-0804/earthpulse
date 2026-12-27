import { useState } from 'react';
import type { DemoTimeSeriesPoint } from '../../data/demoWorkspaceData';

interface TrendChartProps {
  data: DemoTimeSeriesPoint[];
  metric: 'rainfallMm' | 'tempAnomalyC' | 'soilMoisturePct' | 'slopeWetnessIdx';
  label: string;
  unit: string;
  color: string;
  maxOverride?: number;
}

export function DemoTrendChart({
  data,
  metric,
  label,
  unit,
  color,
  maxOverride,
}: TrendChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 620;
  const height = 210;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 32;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const values = data.map((d) => d[metric]);
  const rawMax = Math.max(...values, 1);
  const maxVal = maxOverride ?? Math.ceil(rawMax * 1.2);
  const minVal = 0;

  const getX = (i: number) =>
    padLeft + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const getY = (val: number) =>
    padTop + innerH - ((val - minVal) / (maxVal - minVal || 1)) * innerH;

  const linePoints = data
    .map((d, i) => `${getX(i).toFixed(1)},${getY(d[metric]).toFixed(1)}`)
    .join(' ');

  const areaPath = [
    `M ${getX(0).toFixed(1)} ${(padTop + innerH).toFixed(1)}`,
    ...data.map((d, i) => `L ${getX(i).toFixed(1)} ${getY(d[metric]).toFixed(1)}`),
    `L ${getX(data.length - 1).toFixed(1)} ${(padTop + innerH).toFixed(1)}`,
    'Z',
  ].join(' ');

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(minVal + (maxVal - minVal) * t));
  const activePoint = hoverIdx !== null ? data[hoverIdx] : data[data.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[13.5px] font-medium text-[#E8EEE8]">{label}</p>
        <div className="flex items-baseline gap-2.5 font-mono text-[12px] tabular-nums">
          <span className="text-[#E8EEE8] font-medium">
            {activePoint[metric]}
            <span className="text-[#82958A] ml-0.5">{unit}</span>
          </span>
          <span className="text-[#82958A]">@{activePoint.time}</span>
          <span className="text-[10px] tracking-[0.14em] uppercase text-[#A4B99A]/85">
            Simulated Data
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        role="img"
        aria-label={`${label} simulated trend chart`}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id={`ep-grad-${metric}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Grid lines & Y Axis */}
        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="rgba(164,185,154,0.12)"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fill="#82958A"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Area + Line */}
        <path d={areaPath} fill={`url(#ep-grad-${metric})`} />
        <polyline
          points={linePoints}
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Hover Crosshair & Points */}
        {data.map((d, i) => {
          const cx = getX(i);
          const cy = getY(d[metric]);
          const isHovered = hoverIdx === i;
          return (
            <g key={d.time}>
              {isHovered && (
                <line
                  x1={cx}
                  y1={padTop}
                  x2={cx}
                  y2={padTop + innerH}
                  stroke="#B7E47A"
                  strokeOpacity="0.4"
                  strokeDasharray="3 4"
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? 5 : 3}
                fill={isHovered ? '#B7E47A' : color}
                stroke="#071713"
                strokeWidth="1.5"
              />
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                fill={isHovered ? '#E8EEE8' : '#82958A'}
                fontSize="10.5"
                fontFamily="IBM Plex Mono, monospace"
              >
                {d.time}
              </text>
              {/* Invisible Hit Zone */}
              <rect
                x={cx - innerW / data.length / 2}
                y={padTop}
                width={innerW / data.length}
                height={innerH + 22}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoverIdx(i)}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
