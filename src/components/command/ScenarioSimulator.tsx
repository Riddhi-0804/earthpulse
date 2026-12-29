import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { SCENARIO_PRESETS } from '../../data/commandCentreData';
import type {
  RiskZoneDefinition,
  ScenarioComparisonResult,
  ScenarioPreset,
  SimulationParams,
} from '../../types/commandCentre';

interface ScenarioSimulatorProps {
  params: SimulationParams;
  activePresetId: ScenarioPreset['id'] | 'custom';
  selectedZone: RiskZoneDefinition;
  comparison: ScenarioComparisonResult;
  onChangeParams: (next: SimulationParams) => void;
  onApplyPreset: (preset: ScenarioPreset) => void;
  onReset: () => void;
  isLiveMode: boolean;
}

export function ScenarioSimulator({
  params,
  activePresetId,
  selectedZone,
  comparison,
  onChangeParams,
  onApplyPreset,
  onReset,
  isLiveMode,
}: ScenarioSimulatorProps) {
  const [expanded, setExpanded] = useState(true);

  const isModified =
    params.additionalRainfallMm > 0 ||
    params.temperatureDeltaC > 0 ||
    params.drySpellDaysDelta > 0;

  return (
    <section
      aria-label="FutureScope What-If Scenario Simulator"
      className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden"
    >
      {/* Header Bar */}
      <div className="px-5 sm:px-6 py-4 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <SlidersHorizontal className="w-4.5 h-4.5 text-[#B7E47A] shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="font-display text-[16px] font-semibold tracking-[0.06em] uppercase text-[#E8EEE8]">
                FutureScope — What If?
              </h2>
              <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-[#D1B159]">
                Simulated Scenario — Not an Official Forecast
              </span>
            </div>
            <p className="text-[13.5px] text-[#82958A] leading-snug">
              Stress-test environmental conditions and explore how cascading risks could change.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isModified && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[rgba(164,185,154,0.24)] text-[12px] font-medium text-[#E8EEE8] hover:border-[#B7E47A]/55 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#B7E47A]" />
              <span>Reset Scenario</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[rgba(164,185,154,0.2)] text-[12px] font-mono text-[#A4B99A] hover:text-[#E8EEE8] cursor-pointer"
          >
            <span>{expanded ? 'Collapse' : 'Expand'}</span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-5 sm:p-6 space-y-6">
          {isLiveMode && (
            <div className="rounded-lg bg-[#102820]/70 border border-[#D1B159]/40 px-4 py-3 text-[13px] text-[#e6c976] leading-relaxed">
              Adjusting controls applies stress-tests on top of the synthetic demonstration baseline — live Open-Meteo observations above remain unmodified and clearly separated.
            </div>
          )}

          {/* Presets */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#82958A] mr-1">
              Presets:
            </span>
            {SCENARIO_PRESETS.filter((p) => p.id !== 'baseline').map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset)}
                  aria-pressed={isActive}
                  title={preset.description}
                  className={`px-3.5 py-2 rounded-md border font-mono text-[12px] font-medium tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#B7E47A] text-[#071713] border-[#B7E47A]'
                      : 'bg-[#071713]/85 text-[#E8EEE8] border-[rgba(164,185,154,0.22)] hover:border-[#B7E47A]/55'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* A. Interactive Sliders */}
            <div className="xl:col-span-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Additional Rainfall */}
              <div className="rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.16)] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="sim-rainfall"
                    className="text-[13.5px] font-medium text-[#E8EEE8]"
                  >
                    Additional Rainfall
                  </label>
                  <span className="font-mono text-[13.5px] font-medium text-[#B7E47A] tabular-nums shrink-0">
                    +{params.additionalRainfallMm} mm
                  </span>
                </div>
                <input
                  id="sim-rainfall"
                  type="range"
                  min={0}
                  max={160}
                  step={5}
                  value={params.additionalRainfallMm}
                  onChange={(e) =>
                    onChangeParams({
                      ...params,
                      additionalRainfallMm: Number(e.target.value),
                    })
                  }
                  className="ep-slider w-full"
                />
                <div className="flex items-center justify-between font-mono text-[11.5px] text-[#82958A] tabular-nums">
                  <span>Base: {selectedZone.baseline.rainfallMm} mm</span>
                  <span>
                    Sim: {selectedZone.baseline.rainfallMm + params.additionalRainfallMm} mm
                  </span>
                </div>
              </div>

              {/* Temperature Change */}
              <div className="rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.16)] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="sim-temp"
                    className="text-[13.5px] font-medium text-[#E8EEE8]"
                  >
                    Temperature Change
                  </label>
                  <span className="font-mono text-[13.5px] font-medium text-[#D48046] tabular-nums shrink-0">
                    +{params.temperatureDeltaC.toFixed(1)} °C
                  </span>
                </div>
                <input
                  id="sim-temp"
                  type="range"
                  min={0}
                  max={8}
                  step={0.5}
                  value={params.temperatureDeltaC}
                  onChange={(e) =>
                    onChangeParams({
                      ...params,
                      temperatureDeltaC: Number(e.target.value),
                    })
                  }
                  className="ep-slider w-full"
                />
                <div className="flex items-center justify-between font-mono text-[11.5px] text-[#82958A] tabular-nums">
                  <span>Base: {selectedZone.baseline.temperatureC} °C</span>
                  <span>
                    Sim: {(selectedZone.baseline.temperatureC + params.temperatureDeltaC).toFixed(1)} °C
                  </span>
                </div>
              </div>

              {/* Dry Spell Duration */}
              <div className="rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.16)] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="sim-dry"
                    className="text-[13.5px] font-medium text-[#E8EEE8]"
                  >
                    Dry Spell Duration
                  </label>
                  <span className="font-mono text-[13.5px] font-medium text-[#D1B159] tabular-nums shrink-0">
                    +{params.drySpellDaysDelta} days
                  </span>
                </div>
                <input
                  id="sim-dry"
                  type="range"
                  min={0}
                  max={21}
                  step={1}
                  value={params.drySpellDaysDelta}
                  onChange={(e) =>
                    onChangeParams({
                      ...params,
                      drySpellDaysDelta: Number(e.target.value),
                    })
                  }
                  className="ep-slider w-full"
                />
                <div className="flex items-center justify-between font-mono text-[11.5px] text-[#82958A] tabular-nums">
                  <span>Base: {selectedZone.baseline.drySpellDays} d</span>
                  <span>
                    Sim: {selectedZone.baseline.drySpellDays + params.drySpellDaysDelta} d
                  </span>
                </div>
              </div>
            </div>

            {/* D. Baseline vs Simulated Scenario Comparison */}
            <div className="xl:col-span-6 rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.18)] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.12em]">
                  <span className="text-[#82958A]">Baseline</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#315C43]" />
                  <span className="text-[#B7E47A]">Simulated Scenario</span>
                </div>
                <span className="font-mono text-[11px] text-[#82958A]">
                  Transparent rule-based model
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span className="block text-[12px] text-[#82958A]">Regional Score</span>
                  <p className="mt-1 font-mono text-[16px] text-[#E8EEE8] tabular-nums">
                    {comparison.baselineScore} →{' '}
                    <span className={comparison.scoreDelta > 0 ? 'text-[#e88b84]' : 'text-[#B7E47A]'}>
                      {comparison.scenarioScore}
                    </span>
                    {comparison.scoreDelta !== 0 && (
                      <span className="ml-1 text-[11.5px] text-[#D48046]">
                        ({comparison.scoreDelta > 0 ? '+' : ''}
                        {comparison.scoreDelta})
                      </span>
                    )}
                  </p>
                </div>

                <div>
                  <span className="block text-[12px] text-[#82958A]">Active Hotspots</span>
                  <p className="mt-1 font-mono text-[16px] text-[#E8EEE8] tabular-nums">
                    {comparison.baselineHotspots} →{' '}
                    <span className="text-[#B7E47A]">{comparison.scenarioHotspots}</span>
                  </p>
                </div>

                <div>
                  <span className="block text-[12px] text-[#82958A]">Exposed Pop.</span>
                  <p className="mt-1 font-mono text-[16px] text-[#E8EEE8] tabular-nums">
                    {comparison.scenarioExposedPopulation.toLocaleString()}
                    {comparison.populationDelta !== 0 && (
                      <span className="block text-[11px] text-[#D48046] mt-0.5">
                        {comparison.populationDelta > 0 ? '+' : ''}
                        {comparison.populationDelta.toLocaleString()} vs base
                      </span>
                    )}
                  </p>
                </div>

                <div>
                  <span className="block text-[12px] text-[#82958A]">Exposed Assets</span>
                  <p className="mt-1 font-mono text-[16px] text-[#E8EEE8] tabular-nums">
                    {comparison.baselineExposedInfraCount} →{' '}
                    <span className="text-[#B7E47A]">{comparison.scenarioExposedInfraCount}</span>
                  </p>
                </div>
              </div>

              {(comparison.newlyAffectedZones.length > 0 ||
                comparison.newCascadingImpacts.length > 0) && (
                <div className="pt-3.5 border-t border-[rgba(164,185,154,0.12)] space-y-1.5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#D48046]">
                    New Simulated Cascading Changes
                  </p>
                  <ul className="space-y-1 text-[13px] text-[#A4B99A] leading-relaxed">
                    {comparison.newlyAffectedZones.map((name) => (
                      <li key={name}>• Newly elevated hotspot zone: {name}</li>
                    ))}
                    {comparison.newCascadingImpacts.slice(0, 3).map((impact) => (
                      <li key={impact}>• {impact}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
