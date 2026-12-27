import { useMemo, useState } from 'react';
import {
  DEMO_INFRA_ASSETS,
  DEMO_SECTORS,
  type DemoHazardId,
  type DemoScenario,
} from '../../data/demoWorkspaceData';
import type { RiskLevel } from '../../data/earthpulseData';

const RISK_FILL: Record<RiskLevel, string> = {
  low: 'rgba(86, 158, 107, 0.22)',
  moderate: 'rgba(209, 177, 89, 0.22)',
  high: 'rgba(212, 128, 70, 0.26)',
  critical: 'rgba(184, 90, 82, 0.30)',
};

const RISK_STROKE: Record<RiskLevel, string> = {
  low: '#569E6B',
  moderate: '#D1B159',
  high: '#D48046',
  critical: '#B85A52',
};

const RISK_LABEL: Record<RiskLevel, string> = {
  low: 'Low',
  moderate: 'Moderate',
  high: 'High',
  critical: 'Critical (Sim)',
};

interface RegionalExposureViewProps {
  scenario: DemoScenario;
  selectedSectorId: string;
  onSelectSector: (sectorId: string) => void;
}

export function RegionalExposureView({
  scenario,
  selectedSectorId,
  onSelectSector,
}: RegionalExposureViewProps) {
  const [hazardFilter, setHazardFilter] = useState<'all' | DemoHazardId>('all');
  const [showInfraMarkers, setShowInfraMarkers] = useState(true);

  const selectedSector =
    DEMO_SECTORS.find((s) => s.id === selectedSectorId) ?? DEMO_SECTORS[0];
  const selectedRisk: RiskLevel =
    scenario.sectorModifiers[selectedSector.id] ?? selectedSector.baseRisk;

  const filteredAssets = useMemo(() => {
    return DEMO_INFRA_ASSETS.filter((asset) => {
      if (hazardFilter !== 'all' && asset.primaryDriver !== hazardFilter) return false;
      return true;
    });
  }, [hazardFilter]);

  return (
    <div className="space-y-6">
      {/* Map + Sector Inspection Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-8 rounded-2xl bg-[#102820]/70 border border-[rgba(164,185,154,0.18)] overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[rgba(164,185,154,0.14)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#B7E47A]">
                Simulated Regional Map · {scenario.shortLabel}
              </p>
              <h2 className="mt-0.5 font-display text-[17px] font-semibold text-[#E8EEE8]">
                Demonstration Region Sectors
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowInfraMarkers((prev) => !prev)}
              aria-pressed={showInfraMarkers}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-colors cursor-pointer ${
                showInfraMarkers
                  ? 'border-[#B7E47A]/45 bg-[#B7E47A]/12 text-[#B7E47A]'
                  : 'border-[rgba(164,185,154,0.2)] text-[#A4B99A] hover:text-[#E8EEE8]'
              }`}
            >
              {showInfraMarkers ? 'Hide Asset Markers' : 'Show Asset Markers'}
            </button>
          </div>

          <div className="relative flex-1 bg-[#071713] p-4 sm:p-6 flex items-center justify-center min-h-[300px]">
            <svg
              viewBox="0 0 600 370"
              className="w-full h-auto max-h-[380px] select-none"
              role="img"
              aria-label="Interactive fictional map of Demonstration Region with clickable environmental exposure sectors"
            >
              {/* Coordinate Grid */}
              <g stroke="rgba(164,185,154,0.07)" strokeWidth="1">
                {[100, 200, 300, 400, 500].map((x) => (
                  <line key={`x-${x}`} x1={x} y1="0" x2={x} y2="370" />
                ))}
                {[75, 150, 225, 300].map((y) => (
                  <line key={`y-${y}`} x1="0" y1={y} x2="600" y2={y} />
                ))}
              </g>

              {/* Fictional River Channel */}
              <path
                d="M 122 50 C 148 115, 128 168, 152 225 C 172 272, 198 312, 232 356"
                fill="none"
                stroke="#569E6B"
                strokeOpacity="0.4"
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Interactive Sector Polygons */}
              {DEMO_SECTORS.map((sector) => {
                const risk = scenario.sectorModifiers[sector.id] ?? sector.baseRisk;
                const isSelected = sector.id === selectedSector.id;
                return (
                  <g
                    key={sector.id}
                    onClick={() => onSelectSector(sector.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectSector(sector.id);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Select ${sector.name} (${RISK_LABEL[risk]} simulated exposure)`}
                    aria-pressed={isSelected}
                    className="cursor-pointer focus:outline-none"
                  >
                    <path
                      d={sector.svgPath}
                      fill={RISK_FILL[risk]}
                      stroke={isSelected ? '#B7E47A' : RISK_STROKE[risk]}
                      strokeWidth={isSelected ? 2.6 : 1.25}
                      className="transition-all duration-200 hover:brightness-125"
                    />
                    <text
                      x={sector.labelX}
                      y={sector.labelY - 5}
                      textAnchor="middle"
                      fill="#E8EEE8"
                      fontSize="11.5"
                      fontWeight={isSelected ? '700' : '600'}
                      fontFamily="Space Grotesk, sans-serif"
                    >
                      {sector.name}
                    </text>
                    <text
                      x={sector.labelX}
                      y={sector.labelY + 11}
                      textAnchor="middle"
                      fill={isSelected ? '#B7E47A' : RISK_STROKE[risk]}
                      fontSize="9.5"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {sector.code} · {RISK_LABEL[risk].toUpperCase()}
                    </text>
                  </g>
                );
              })}

              {/* Fictional Critical Infrastructure Markers */}
              {showInfraMarkers && (
                <g aria-hidden="true">
                  {[
                    { x: 112, y: 204 },
                    { x: 174, y: 266 },
                    { x: 256, y: 152 },
                    { x: 314, y: 206 },
                    { x: 405, y: 110 },
                    { x: 468, y: 158 },
                    { x: 368, y: 312 },
                    { x: 185, y: 74 },
                  ].map((pt, i) => (
                    <g key={i} transform={`translate(${pt.x}, ${pt.y})`}>
                      <rect
                        x="-4"
                        y="-4"
                        width="8"
                        height="8"
                        rx="1.5"
                        fill="#071713"
                        stroke="#E8EEE8"
                        strokeWidth="1.2"
                      />
                    </g>
                  ))}
                </g>
              )}
            </svg>
          </div>

          <div className="px-5 py-3 border-t border-[rgba(164,185,154,0.12)] flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-[#82958A]">
            <div className="flex flex-wrap items-center gap-4">
              {(['low', 'moderate', 'high', 'critical'] as RiskLevel[]).map((lvl) => (
                <span key={lvl} className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-sm"
                    style={{ backgroundColor: RISK_STROKE[lvl] }}
                  />
                  <span>{RISK_LABEL[lvl]}</span>
                </span>
              ))}
            </div>
            <span className="font-mono text-[10.5px] tracking-[0.12em] uppercase text-[#A4B99A]">
              Simulated Data · Fictional Geometry
            </span>
          </div>
        </div>

        {/* Selected Sector Inspection Card */}
        <div className="xl:col-span-4 rounded-2xl bg-[#102820]/75 border border-[rgba(164,185,154,0.18)] p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#A4B99A]">
                {selectedSector.code} · Selected Sector
              </span>
              <span
                className="font-mono text-[11px] font-medium"
                style={{ color: RISK_STROKE[selectedRisk] }}
              >
                {RISK_LABEL[selectedRisk]}
              </span>
            </div>

            <h3 className="font-display text-[24px] font-semibold text-[#E8EEE8] tracking-[-0.015em]">
              {selectedSector.name}
            </h3>
            <p className="text-[14px] leading-relaxed text-[#82958A]">
              {selectedSector.description}
            </p>

            <dl className="pt-4 border-t border-[rgba(164,185,154,0.14)] space-y-3 text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#82958A]">Population</dt>
                <dd className="text-[#E8EEE8] font-mono tabular-nums">
                  {selectedSector.populationEstimate}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#82958A]">Elevation Profile</dt>
                <dd className="text-[#E8EEE8] font-mono">{selectedSector.elevationProfile}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#82958A]">Primary Hazard</dt>
                <dd className="text-[#B7E47A] capitalize">{selectedSector.primaryHazard}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#82958A]">Tracked Assets</dt>
                <dd className="text-[#E8EEE8] font-mono tabular-nums">
                  {selectedSector.assetsCount} fictional assets
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.14)] p-4 text-[12px] leading-relaxed text-[#A4B99A]">
            Click any sector polygon on the map to compare simulated exposure under{' '}
            <span className="text-[#E8EEE8] font-medium">{scenario.name}</span>.
          </div>
        </div>
      </div>

      {/* Infrastructure Exposure Table */}
      <div className="rounded-2xl bg-[#102820]/65 border border-[rgba(164,185,154,0.18)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[rgba(164,185,154,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#A4B99A]">
              Simulated Asset Inventory
            </p>
            <h3 className="mt-0.5 font-display text-[17px] font-semibold text-[#E8EEE8]">
              Infrastructure Exposure Register
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'flood', 'heatwave', 'drought', 'landslide'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setHazardFilter(key)}
                className={`px-3 py-1.5 rounded-md text-[12px] font-medium capitalize transition-colors cursor-pointer ${
                  hazardFilter === key
                    ? 'bg-[#17392d] text-[#B7E47A] border border-[#B7E47A]/40'
                    : 'text-[#82958A] hover:text-[#E8EEE8] border border-transparent'
                }`}
              >
                {key === 'all' ? 'All Hazards' : key}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-[rgba(164,185,154,0.14)] bg-[#071713]/55 font-mono text-[11px] uppercase tracking-[0.12em] text-[#82958A]">
                <th className="py-3 px-5 font-medium">Asset</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Sector</th>
                <th className="py-3 px-4 font-medium">Driver</th>
                <th className="py-3 px-4 font-medium">Exposure (Sim)</th>
                <th className="py-3 px-5 font-medium">Context Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(164,185,154,0.1)]">
              {filteredAssets.map((asset) => {
                const isInSelected = asset.sectorId === selectedSector.id;
                return (
                  <tr
                    key={asset.id}
                    onClick={() => onSelectSector(asset.sectorId)}
                    className={`transition-colors cursor-pointer ${
                      isInSelected ? 'bg-[#143227]/65' : 'hover:bg-[#071713]/45'
                    }`}
                  >
                    <td className="py-3.5 px-5 font-medium text-[#E8EEE8] whitespace-nowrap">
                      {asset.name}
                    </td>
                    <td className="py-3.5 px-4 text-[#A4B99A] whitespace-nowrap">
                      {asset.category}
                    </td>
                    <td className="py-3.5 px-4 text-[#E8EEE8]/85 whitespace-nowrap">
                      {asset.sectorName}
                    </td>
                    <td className="py-3.5 px-4 capitalize text-[#A4B99A] whitespace-nowrap">
                      {asset.primaryDriver}
                    </td>
                    <td
                      className="py-3.5 px-4 font-mono text-[12px] whitespace-nowrap"
                      style={{ color: RISK_STROKE[asset.exposure] }}
                    >
                      {RISK_LABEL[asset.exposure]}
                    </td>
                    <td className="py-3.5 px-5 text-[#82958A] min-w-[240px]">
                      {asset.statusNote}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
