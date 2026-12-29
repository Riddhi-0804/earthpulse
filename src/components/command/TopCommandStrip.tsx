import { AlertTriangle, Building2, Droplets, FileDown, Home, MapPin, Radio, Route, SlidersHorizontal } from 'lucide-react';
import type { CommandSummary, OperatingMode } from '../../types/commandCentre';
import { THREAT_META } from './hazardTheme';

export type AssetHighlightFilter =
  | 'none'
  | 'hotspots'
  | 'settlements'
  | 'highways'
  | 'criticalFacilities'
  | 'waterAssets';

interface TopCommandStripProps {
  summary: CommandSummary;
  mode: OperatingMode;
  activeHighlight: AssetHighlightFilter;
  onChangeMode: (mode: OperatingMode) => void;
  onHighlight: (filter: AssetHighlightFilter) => void;
  onGenerateReport: () => void;
  isScenarioModified: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function TopCommandStrip({
  summary,
  mode,
  activeHighlight,
  onChangeMode,
  onHighlight,
  onGenerateReport,
  isScenarioModified,
}: TopCommandStripProps) {
  const threat = THREAT_META[summary.threatLevel];

  const toggleHighlight = (target: AssetHighlightFilter) => {
    onHighlight(activeHighlight === target ? 'none' : target);
  };

  return (
    <section
      aria-label="Regional command status strip"
      className="bg-[#091c17] border-b border-[rgba(164,185,154,0.18)]"
    >
      <div className="max-w-[1920px] mx-auto px-4 lg:px-5 2xl:px-7 py-2.5 flex flex-col xl:flex-row xl:flex-nowrap xl:items-center justify-between gap-2.5 xl:gap-3">
        {/* A. Overall Regional Threat Level + B. Active Hotspots */}
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-x-3 gap-y-2 shrink-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: threat.color }}
              aria-hidden="true"
            />
            <div className="flex items-baseline gap-2.5 whitespace-nowrap">
              <span
                className="font-display text-[19px] font-semibold tracking-[0.03em]"
                style={{ color: threat.color }}
                data-testid="threat-level-label"
              >
                {summary.threatLevel}
              </span>
              <span
                className="font-mono text-[19px] font-medium text-[#E8EEE8] tabular-nums"
                data-testid="threat-score-value"
              >
                {summary.overallScore}/100
              </span>
            </div>
          </div>

          <span aria-hidden="true" className="hidden 2xl:inline h-6 w-px bg-[rgba(164,185,154,0.18)] shrink-0" />

          <div className="text-[13px] leading-snug whitespace-nowrap shrink-0">
            <p className="text-[#82958A]">
              Peak:{' '}
              <span className="text-[#E8EEE8] font-medium">{summary.highestHazardLabel}</span>
            </p>
            <p className="font-mono text-[11px] text-[#82958A] mt-0.5 tabular-nums">
              {summary.lastUpdated}
              {isScenarioModified && mode === 'simulation' ? ' · Modified' : ''}
            </p>
          </div>

          <span aria-hidden="true" className="hidden 2xl:inline h-6 w-px bg-[rgba(164,185,154,0.18)] shrink-0" />

          {/* B. Active Hotspots */}
          <button
            type="button"
            onClick={() => toggleHighlight('hotspots')}
            aria-pressed={activeHighlight === 'hotspots'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-left transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeHighlight === 'hotspots'
                ? 'bg-[#B85A52]/20 border-[#B85A52]/65 text-[#f0cdc9]'
                : 'bg-[#102820]/65 border-[rgba(164,185,154,0.18)] text-[#E8EEE8] hover:border-[#A4B99A]/45'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-[#D48046] shrink-0" />
            <span className="font-mono text-[12px] font-medium tabular-nums">
              {pad2(summary.activeHotspotCount)}
            </span>
            <span className="text-[12px] text-[#A4B99A]">Hotspots</span>
          </button>
        </div>

        {/* C. Exposed Assets + D. Mode Toggle */}
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
          <div
            className="flex flex-wrap xl:flex-nowrap items-center gap-1.5"
            role="group"
            aria-label="Highlight exposed assets on map"
          >
            {(
              [
                {
                  id: 'settlements' as const,
                  count: summary.exposedAssets.settlements.length,
                  label: 'Settlements',
                  icon: Home,
                },
                {
                  id: 'highways' as const,
                  count: summary.exposedAssets.highways.length,
                  label: 'Corridors',
                  icon: Route,
                },
                {
                  id: 'criticalFacilities' as const,
                  count: summary.exposedAssets.criticalFacilities.length,
                  label: 'Facilities',
                  icon: Building2,
                },
                {
                  id: 'waterAssets' as const,
                  count: summary.exposedAssets.waterAssets.length,
                  label: 'Water',
                  icon: Droplets,
                },
              ]
            ).map((item) => {
              const Icon = item.icon;
              const isActive = activeHighlight === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleHighlight(item.id)}
                  aria-pressed={isActive}
                  className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-md border text-[11.5px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#17392d] border-[#B7E47A]/60 text-[#B7E47A]'
                      : 'bg-[#071713]/75 border-[rgba(164,185,154,0.16)] text-[#A4B99A] hover:text-[#E8EEE8] hover:border-[#A4B99A]/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-mono font-medium text-[#E8EEE8] tabular-nums">
                    {pad2(item.count)}
                  </span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}

            {activeHighlight !== 'none' && (
              <button
                type="button"
                onClick={() => onHighlight('none')}
                className="inline-flex items-center gap-1 px-2 py-1.5 text-[11.5px] font-mono text-[#B7E47A] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                title="Clear map highlight"
              >
                <MapPin className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>

          <span aria-hidden="true" className="hidden 2xl:inline h-6 w-px bg-[rgba(164,185,154,0.18)] shrink-0" />

          {/* D. Live / Simulation Mode Toggle */}
          <div
            role="group"
            aria-label="Operating mode selector"
            className="inline-flex items-center p-0.5 rounded-md bg-[#061310] border border-[rgba(164,185,154,0.24)] shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeMode('live')}
              aria-pressed={mode === 'live'}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-mono font-medium tracking-[0.04em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'live'
                  ? 'bg-[#569E6B]/25 text-[#9ce0b0] border border-[#569E6B]/50'
                  : 'text-[#82958A] hover:text-[#E8EEE8] border border-transparent'
              }`}
            >
              <Radio className="w-3 h-3" />
              Live
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('simulation')}
              aria-pressed={mode === 'simulation'}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-mono font-medium tracking-[0.04em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'simulation'
                  ? 'bg-[#B7E47A]/20 text-[#B7E47A] border border-[#B7E47A]/45'
                  : 'text-[#82958A] hover:text-[#E8EEE8] border border-transparent'
              }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              Sim
            </button>
          </div>

          <span aria-hidden="true" className="hidden 2xl:inline h-6 w-px bg-[rgba(164,185,154,0.18)] shrink-0" />

          {/* E. Emergency PDF Situation Report */}
          <button
            type="button"
            onClick={onGenerateReport}
            data-testid="generate-emergency-report-btn"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-lime-400 text-neutral-950 font-semibold text-[12px] hover:bg-lime-300 hover:shadow-[0_0_14px_rgba(163,230,53,0.35)] transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileDown className="w-3.5 h-3.5 shrink-0" />
            <span>Emergency Report</span>
          </button>
        </div>
      </div>
    </section>
  );
}
