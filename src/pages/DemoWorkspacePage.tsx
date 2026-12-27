import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Lock,
  Mountain,
  RotateCcw,
  Shield,
  SunMedium,
  Waves,
} from 'lucide-react';
import { DemoHeader } from '../components/demo/DemoHeader';
import {
  DEMO_NAV_ITEMS,
  DemoSidebar,
  type DemoTabId,
} from '../components/demo/DemoSidebar';
import { DemoTrendChart } from '../components/demo/DemoCharts';
import { DemoHazardModal } from '../components/demo/DemoHazardModal';
import { RegionalExposureView } from '../components/demo/RegionalExposureView';
import { ReportGeneratorView } from '../components/demo/ReportGeneratorView';
import { ChainReactionEngine } from '../components/ChainReactionEngine';
import { useAuth } from '../context/AuthProvider';
import { useRouter } from '../context/RouterContext';
import {
  DEMO_ACTIVITY_LOG,
  DEMO_ALERTS,
  DEMO_HAZARD_METRICS,
  DEMO_META,
  DEMO_RECOMMENDATIONS,
  DEMO_SCENARIOS,
  DEMO_SECTORS,
  type DemoHazardId,
  type DemoHazardMetric,
  type DemoScenarioId,
} from '../data/demoWorkspaceData';
import type { RiskLevel } from '../data/earthpulseData';
import { ROLE_DEFINITIONS } from '../types/auth';

const RISK_COLOR: Record<RiskLevel, string> = {
  low: '#569E6B',
  moderate: '#D1B159',
  high: '#D48046',
  critical: '#B85A52',
};

const HAZARD_ICON: Record<DemoHazardId, React.ComponentType<{ className?: string }>> = {
  flood: Waves,
  heatwave: SunMedium,
  drought: Droplets,
  landslide: Mountain,
};

export function DemoWorkspacePage() {
  const { session, exitDemoWorkspace } = useAuth();
  const { navigate } = useRouter();

  const [activeTab, setActiveTab] = useState<DemoTabId>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Isolated demo interactive state
  const [scenarioId, setScenarioId] = useState<DemoScenarioId>('baseline');
  const [selectedSectorId, setSelectedSectorId] = useState<string>('sec-a');
  const [selectedMetricChart, setSelectedMetricChart] = useState<
    'rainfallMm' | 'tempAnomalyC' | 'soilMoisturePct' | 'slopeWetnessIdx'
  >('rainfallMm');
  const [alertSeverityFilter, setAlertSeverityFilter] = useState<'all' | RiskLevel>('all');
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);
  const [activeHazardModal, setActiveHazardModal] = useState<DemoHazardMetric | null>(null);
  const [resetToast, setResetToast] = useState(false);

  const scenario =
    DEMO_SCENARIOS.find((s) => s.id === scenarioId) ?? DEMO_SCENARIOS[0];

  const activeNavLabel =
    DEMO_NAV_ITEMS.find((i) => i.id === activeTab)?.label ?? 'Overview';

  const latestPoint = scenario.series[scenario.series.length - 1];
  const peakRainfall = Math.max(...scenario.series.map((p) => p.rainfallMm));
  const peakTemp = Math.max(...scenario.series.map((p) => p.tempAnomalyC));
  const minMoisture = Math.min(...scenario.series.map((p) => p.soilMoisturePct));
  const peakSlope = Math.max(...scenario.series.map((p) => p.slopeWetnessIdx));

  const filteredAlerts = useMemo(() => {
    if (alertSeverityFilter === 'all') return DEMO_ALERTS;
    return DEMO_ALERTS.filter((a) => a.severity === alertSeverityFilter);
  }, [alertSeverityFilter]);

  const toggleReviewed = (id: string) => {
    setReviewedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleResetDemo = () => {
    setScenarioId('baseline');
    setSelectedSectorId('sec-a');
    setSelectedMetricChart('rainfallMm');
    setAlertSeverityFilter('all');
    setReviewedIds([]);
    setActiveHazardModal(null);
    setActiveTab('overview');
    setResetToast(true);
    window.setTimeout(() => setResetToast(false), 2600);
  };

  const handleExitDemo = (destination: '/' | '/login') => {
    exitDemoWorkspace();
    navigate(destination, { replace: true });
  };

  const chartConfig = {
    rainfallMm: {
      label: 'Simulated Rainfall Intensity',
      unit: 'mm/h',
      color: '#569E6B',
      max: 55,
    },
    tempAnomalyC: {
      label: 'Simulated Surface Temperature Anomaly',
      unit: '°C',
      color: '#D48046',
      max: 6,
    },
    soilMoisturePct: {
      label: 'Simulated Root-Zone Soil Moisture',
      unit: '%',
      color: '#D1B159',
      max: 100,
    },
    slopeWetnessIdx: {
      label: 'Simulated Slope Wetness Index',
      unit: '/100',
      color: '#B85A52',
      max: 100,
    },
  }[selectedMetricChart];

  const assignedRole = ROLE_DEFINITIONS.find((r) => r.id === 'analyst') ?? ROLE_DEFINITIONS[1];

  return (
    <div className="min-h-screen bg-[#071713] text-[#E8EEE8] flex">
      <DemoSidebar
        activeTab={activeTab}
        mobileOpen={mobileSidebarOpen}
        onSelectTab={setActiveTab}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onExitDemo={() => handleExitDemo('/')}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <DemoHeader
          activeSectionTitle={activeNavLabel}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onResetDemo={handleResetDemo}
          onExitDemo={handleExitDemo}
        />

        {/* Subtle Simulated Data Disclaimer Ribbon */}
        <div className="bg-[#0b1f19] border-b border-[rgba(164,185,154,0.14)] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px]">
          <p className="text-[#A4B99A] leading-snug">
            <span className="font-mono font-medium text-[#B7E47A] mr-2">SIMULATED DATA</span>
            Fictional demonstration records for <span className="text-[#E8EEE8]">{DEMO_META.regionLabel}</span> — not real-world observations or official warnings.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-[10.5px] text-[#82958A]">Scenario:</span>
            <select
              aria-label="Select simulated demonstration scenario"
              value={scenarioId}
              onChange={(e) => setScenarioId(e.target.value as DemoScenarioId)}
              className="rounded-md bg-[#071713] border border-[rgba(164,185,154,0.24)] px-2.5 py-1 text-[12px] text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none cursor-pointer"
            >
              {DEMO_SCENARIOS.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Reset Toast */}
        {resetToast && (
          <div
            role="status"
            className="fixed bottom-5 right-5 z-50 rounded-xl bg-[#102820] border border-[#B7E47A]/55 px-4 py-3 text-[13px] text-[#E8EEE8] shadow-xl flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-[#B7E47A]" />
            <span>Demo workspace restored to original simulated state.</span>
          </div>
        )}

        {/* Main Workspace Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              {/* 4 Key Simulated KPIs */}
              <section
                aria-label="Key simulated observations"
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
              >
                {[
                  {
                    label: 'Peak Rainfall (24h Sim)',
                    value: `${peakRainfall}`,
                    unit: 'mm/h',
                    meta: `Latest: ${latestPoint.rainfallMm} mm/h`,
                    color: '#569E6B',
                  },
                  {
                    label: 'Max Temp Anomaly (Sim)',
                    value: `+${peakTemp.toFixed(1)}`,
                    unit: '°C',
                    meta: `Latest: +${latestPoint.tempAnomalyC.toFixed(1)} °C`,
                    color: '#D48046',
                  },
                  {
                    label: 'Lowest Soil Moisture (Sim)',
                    value: `${minMoisture}`,
                    unit: '%',
                    meta: `Latest: ${latestPoint.soilMoisturePct}%`,
                    color: '#D1B159',
                  },
                  {
                    label: 'Peak Slope Wetness (Sim)',
                    value: `${peakSlope}`,
                    unit: '/100',
                    meta: `Latest: ${latestPoint.slopeWetnessIdx}/100`,
                    color: '#B85A52',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl bg-[#102820]/70 border border-[rgba(164,185,154,0.18)] p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[12.5px] text-[#A4B99A]">{kpi.label}</p>
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: kpi.color }}
                      />
                    </div>
                    <p className="mt-2.5 font-mono text-[28px] font-medium text-[#E8EEE8] tabular-nums leading-none">
                      {kpi.value}
                      <span className="text-[12px] text-[#82958A] ml-1.5">{kpi.unit}</span>
                    </p>
                    <p className="mt-2.5 font-mono text-[11px] text-[#82958A] tabular-nums">
                      {kpi.meta} · Simulated
                    </p>
                  </div>
                ))}
              </section>

              {/* Main Observation Chart + Hazard Summary Cards */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Interactive Observation Chart */}
                <div className="xl:col-span-7 rounded-2xl bg-[#102820]/65 border border-[rgba(164,185,154,0.18)] p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#A4B99A]">
                        Environmental Observations · {scenario.timeframe}
                      </p>
                      <h2 className="mt-0.5 font-display text-[19px] font-semibold text-[#E8EEE8]">
                        {scenario.name}
                      </h2>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'rainfallMm', label: 'Rain' },
                          { id: 'tempAnomalyC', label: 'Heat' },
                          { id: 'soilMoisturePct', label: 'Moisture' },
                          { id: 'slopeWetnessIdx', label: 'Slope' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setSelectedMetricChart(tab.id)}
                          className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                            selectedMetricChart === tab.id
                              ? 'bg-[#17392d] text-[#B7E47A] border border-[#B7E47A]/40'
                              : 'text-[#82958A] hover:text-[#E8EEE8] border border-transparent'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <DemoTrendChart
                    data={scenario.series}
                    metric={selectedMetricChart}
                    label={chartConfig.label}
                    unit={chartConfig.unit}
                    color={chartConfig.color}
                    maxOverride={chartConfig.max}
                  />

                  <p className="text-[13px] leading-relaxed text-[#82958A] pt-3 border-t border-[rgba(164,185,154,0.12)]">
                    <span className="text-[#A4B99A] font-medium">Illustrative Cascade:</span>{' '}
                    {scenario.cascadeNote}
                  </p>
                </div>

                {/* 4 Clickable Hazard Cards */}
                <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
                  {DEMO_HAZARD_METRICS.map((hazard) => {
                    const Icon = HAZARD_ICON[hazard.id];
                    const status = scenario.hazardLevels[hazard.id];
                    return (
                      <button
                        key={hazard.id}
                        type="button"
                        onClick={() => setActiveHazardModal(hazard)}
                        className="group text-left rounded-2xl bg-[#102820]/70 border border-[rgba(164,185,154,0.18)] hover:border-[#B7E47A]/45 p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Icon className="w-5 h-5 text-[#A4B99A] group-hover:text-[#B7E47A] transition-colors" />
                          <span
                            className="font-mono text-[11px] font-medium"
                            style={{ color: RISK_COLOR[status.level] }}
                          >
                            {status.label}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-display text-[17px] font-semibold text-[#E8EEE8]">
                            {hazard.name}
                          </h3>
                          <p className="mt-1 text-[12.5px] text-[#82958A] leading-snug">
                            {status.scoreNote}
                          </p>
                        </div>

                        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#A4B99A] group-hover:text-[#B7E47A] transition-colors">
                          <span>Inspect panel</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setActiveTab('report')}
                    className="sm:col-span-2 rounded-2xl bg-[#0b1f19] border border-[rgba(183,228,122,0.3)] hover:border-[#B7E47A]/60 p-5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#B7E47A]">
                        Sample Output
                      </p>
                      <p className="mt-1 font-display text-[16px] font-semibold text-[#E8EEE8]">
                        Generate Sample Preparedness Report
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#B7E47A] shrink-0" />
                  </button>
                </div>
              </div>

              {/* Alerts Preview + Activity Log */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7 rounded-2xl bg-[#102820]/65 border border-[rgba(164,185,154,0.18)] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[rgba(164,185,154,0.14)] flex items-center justify-between gap-3">
                    <h2 className="font-display text-[17px] font-semibold text-[#E8EEE8]">
                      Recent Simulated Alerts
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('alerts')}
                      className="text-[12.5px] font-medium text-[#B7E47A] hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="divide-y divide-[rgba(164,185,154,0.1)]">
                    {DEMO_ALERTS.slice(0, 3).map((alert) => (
                      <div key={alert.id} className="px-5 py-4 flex items-start gap-3.5">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: RISK_COLOR[alert.severity] }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="text-[14px] font-medium text-[#E8EEE8]">
                              {alert.title}
                            </p>
                            <span className="font-mono text-[11px] text-[#82958A] whitespace-nowrap">
                              {alert.timestamp}
                            </span>
                          </div>
                          <p className="mt-1 text-[13px] text-[#82958A] leading-relaxed">
                            {alert.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="xl:col-span-5 rounded-2xl bg-[#102820]/65 border border-[rgba(164,185,154,0.18)] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[rgba(164,185,154,0.14)] flex items-center justify-between gap-3">
                    <h2 className="font-display text-[17px] font-semibold text-[#E8EEE8]">
                      Simulated Activity Log
                    </h2>
                    <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#A4B99A]">
                      Demo
                    </span>
                  </div>
                  <div className="divide-y divide-[rgba(164,185,154,0.1)]">
                    {DEMO_ACTIVITY_LOG.map((entry) => (
                      <div key={entry.id} className="px-5 py-3.5 space-y-1">
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                          <span className="text-[#B7E47A]">{entry.actor}</span>
                          <span className="text-[#82958A]">{entry.time}</span>
                        </div>
                        <p className="text-[13px] text-[#E8EEE8]/85">{entry.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* REGIONAL EXPOSURE */}
          {activeTab === 'exposure' && (
            <RegionalExposureView
              scenario={scenario}
              selectedSectorId={selectedSectorId}
              onSelectSector={setSelectedSectorId}
            />
          )}

          {/* CHAINREACTION */}
          {activeTab === 'chainreaction' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#102820]/65 border border-[rgba(164,185,154,0.18)] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#B7E47A]">
                    Simulated Network Explorer · {DEMO_META.regionLabel}
                  </p>
                  <p className="mt-1 text-[14px] text-[#A4B99A]">
                    Interactive visualisation of environmental triggers, potential hazards,
                    infrastructure impacts, community exposure, and preparedness options.
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#82958A]">
                  Active scenario: {scenario.shortLabel}
                </span>
              </div>

              <div className="rounded-2xl overflow-hidden border border-[rgba(164,185,154,0.18)]">
                <ChainReactionEngine />
              </div>
            </div>
          )}

          {/* SCENARIO EXPLORER */}
          {activeTab === 'scenarios' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {DEMO_SCENARIOS.map((sc) => {
                  const isActive = sc.id === scenario.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setScenarioId(sc.id)}
                      aria-pressed={isActive}
                      className={`text-left rounded-2xl p-6 border transition-colors cursor-pointer space-y-3 ${
                        isActive
                          ? 'bg-[#143227] border-[#B7E47A]/60'
                          : 'bg-[#102820]/65 border-[rgba(164,185,154,0.18)] hover:border-[#A4B99A]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#B7E47A]">
                          {sc.timeframe}
                        </span>
                        {isActive && (
                          <span className="font-mono text-[10px] uppercase text-[#B7E47A]">
                            Active
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-[20px] font-semibold text-[#E8EEE8]">
                        {sc.name}
                      </h2>
                      <p className="text-[13.5px] leading-relaxed text-[#82958A]">
                        {sc.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-[#102820]/70 border border-[rgba(164,185,154,0.18)] p-6">
                  <DemoTrendChart
                    data={scenario.series}
                    metric="rainfallMm"
                    label="Rainfall Intensity Trajectory"
                    unit="mm/h"
                    color="#569E6B"
                    maxOverride={55}
                  />
                </div>
                <div className="rounded-2xl bg-[#102820]/70 border border-[rgba(164,185,154,0.18)] p-6">
                  <DemoTrendChart
                    data={scenario.series}
                    metric="tempAnomalyC"
                    label="Surface Temperature Anomaly"
                    unit="°C"
                    color="#D48046"
                    maxOverride={6}
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#102820]/70 border border-[rgba(164,185,154,0.18)] p-6 space-y-4">
                <h3 className="font-display text-[18px] font-semibold text-[#E8EEE8]">
                  Simulated Assumptions &amp; Sector Response
                </h3>
                <ul className="space-y-2 text-[14px] text-[#A4B99A]">
                  {scenario.assumptions.map((a) => (
                    <li key={a} className="flex items-baseline gap-2.5">
                      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#B7E47A] shrink-0 translate-y-[-1px]" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-[rgba(164,185,154,0.12)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {DEMO_SECTORS.map((sec) => {
                    const lvl = scenario.sectorModifiers[sec.id] ?? sec.baseRisk;
                    return (
                      <div
                        key={sec.id}
                        className="rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.14)] p-3.5"
                      >
                        <p className="font-mono text-[10.5px] text-[#82958A]">{sec.code}</p>
                        <p className="mt-1 text-[13.5px] font-medium text-[#E8EEE8]">{sec.name}</p>
                        <p
                          className="mt-1 font-mono text-[11px] uppercase"
                          style={{ color: RISK_COLOR[lvl] }}
                        >
                          {lvl} (sim)
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ALERTS & RECOMMENDATIONS */}
          {activeTab === 'alerts' && (
            <div className="space-y-6">
              {/* Alerts Filter & List */}
              <div className="rounded-2xl bg-[#102820]/65 border border-[rgba(164,185,154,0.18)] overflow-hidden">
                <div className="px-5 py-4 border-b border-[rgba(164,185,154,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#B7E47A]">
                      SIMULATED DATA · NOT OFFICIAL WARNINGS
                    </p>
                    <h2 className="mt-0.5 font-display text-[18px] font-semibold text-[#E8EEE8]">
                      Demonstration Alert Log
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(['all', 'low', 'moderate', 'high', 'critical'] as const).map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setAlertSeverityFilter(sev)}
                        className={`px-3 py-1.5 rounded-md text-[12px] font-medium capitalize transition-colors cursor-pointer ${
                          alertSeverityFilter === sev
                            ? 'bg-[#17392d] text-[#B7E47A] border border-[#B7E47A]/40'
                            : 'text-[#82958A] hover:text-[#E8EEE8] border border-transparent'
                        }`}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredAlerts.length === 0 ? (
                  <div className="p-8 text-center text-[14px] text-[#82958A]">
                    No simulated alerts match this severity band.
                  </div>
                ) : (
                  <div className="divide-y divide-[rgba(164,185,154,0.1)]">
                    {filteredAlerts.map((alert) => (
                      <div key={alert.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1 max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                            <span style={{ color: RISK_COLOR[alert.severity] }} className="uppercase">
                              {alert.severity} (Sim)
                            </span>
                            <span aria-hidden="true" className="text-[#315C43]">
                              ·
                            </span>
                            <span className="text-[#A4B99A]">{alert.sector}</span>
                            <span aria-hidden="true" className="text-[#315C43]">
                              ·
                            </span>
                            <span className="capitalize text-[#82958A]">{alert.hazard}</span>
                          </div>
                          <h3 className="text-[15px] font-semibold text-[#E8EEE8]">
                            {alert.title}
                          </h3>
                          <p className="text-[13.5px] text-[#82958A] leading-relaxed">
                            {alert.detail}
                          </p>
                        </div>

                        <span className="font-mono text-[11.5px] text-[#82958A] shrink-0">
                          {alert.timestamp}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Preparedness Recommendations */}
              <div className="rounded-2xl bg-[#102820]/65 border border-[rgba(164,185,154,0.18)] overflow-hidden">
                <div className="px-5 py-4 border-b border-[rgba(164,185,154,0.14)] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-[18px] font-semibold text-[#E8EEE8]">
                      Simulated Preparedness Recommendations
                    </h2>
                    <p className="text-[12.5px] text-[#82958A]">
                      Real-world dispatch actions are disabled in Demo Mode. You can locally mark
                      items as reviewed for walkthrough purposes.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[rgba(164,185,154,0.18)] bg-[#071713]/60 text-[12.5px] text-[#82958A] cursor-not-allowed"
                    title="Operational dispatch is disabled in Demo Mode"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Issue Alert (Disabled in Demo)</span>
                  </button>
                </div>

                <div className="divide-y divide-[rgba(164,185,154,0.1)]">
                  {DEMO_RECOMMENDATIONS.map((rec) => {
                    const reviewed = reviewedIds.includes(rec.id);
                    return (
                      <div key={rec.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1.5 max-w-3xl">
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                            <span className="text-[#B7E47A]">{rec.priority}</span>
                            <span aria-hidden="true" className="text-[#315C43]">
                              ·
                            </span>
                            <span className="text-[#A4B99A]">{rec.sector}</span>
                            <span aria-hidden="true" className="text-[#315C43]">
                              ·
                            </span>
                            <span className="text-[#82958A]">{rec.sourceChain}</span>
                          </div>
                          <h3 className="text-[15.5px] font-semibold text-[#E8EEE8]">
                            {rec.title}
                          </h3>
                          <p className="text-[13.5px] text-[#82958A]">{rec.rationale}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleReviewed(rec.id)}
                          aria-pressed={reviewed}
                          className={`min-h-[40px] px-4 py-2 rounded-lg text-[12.5px] font-medium border transition-colors shrink-0 cursor-pointer ${
                            reviewed
                              ? 'bg-[#17392d] border-[#B7E47A]/50 text-[#B7E47A]'
                              : 'bg-[#071713]/75 border-[rgba(164,185,154,0.22)] text-[#E8EEE8] hover:border-[#A4B99A]/60'
                          }`}
                        >
                          {reviewed ? 'Reviewed in Demo' : 'Mark Reviewed'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* PREPAREDNESS REPORT */}
          {activeTab === 'report' && (
            <ReportGeneratorView scenario={scenario} reviewedIds={reviewedIds} />
          )}

          {/* WORKSPACE INFO (READ-ONLY) */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl bg-[#102820]/70 border border-[rgba(164,185,154,0.18)] p-6 sm:p-7 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#B7E47A]">
                      Demo Identity · Read-Only
                    </p>
                    <h2 className="mt-1 font-display text-[22px] font-semibold text-[#E8EEE8]">
                      Account &amp; Workspace Profile
                    </h2>
                  </div>
                  <Lock className="w-4.5 h-4.5 text-[#A4B99A] shrink-0" />
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13.5px]">
                  {[
                    { label: 'Account', value: session?.user.displayName ?? 'EarthPulse Demo Analyst' },
                    {
                      label: 'Organisation',
                      value: session?.user.organisation.organisationName ?? 'EarthPulse Environmental Intelligence',
                    },
                    { label: 'Assigned Role', value: assignedRole.title },
                    { label: 'Workspace', value: 'Demo Operations Centre' },
                    { label: 'Region', value: 'Demonstration Region' },
                    { label: 'Access Mode', value: 'Isolated Read-Only Preview' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.14)] p-4"
                    >
                      <dt className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#82958A]">
                        {item.label}
                      </dt>
                      <dd className="mt-1.5 text-[#E8EEE8] font-medium">{item.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.14)] p-4 flex items-start gap-3 text-[13px] text-[#A4B99A]">
                  <Shield className="w-4 h-4 text-[#B7E47A] shrink-0 mt-0.5" />
                  <p>
                    Demo data isolation is active. Demo accounts cannot access real organisation
                    records, alter user roles, modify workspace permissions, or trigger real-world
                    notifications.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border border-[rgba(164,185,154,0.28)] text-[#E8EEE8] text-[13px] font-medium hover:border-[#B7E47A]/55 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Demo Workspace</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExitDemo('/')}
                    className="min-h-[42px] px-5 py-2 rounded-lg bg-[#B7E47A] text-[#071713] text-[13px] font-semibold hover:bg-[#c8ef93] transition-colors cursor-pointer"
                  >
                    Exit Demo
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#102820]/70 border border-[rgba(164,185,154,0.18)] p-6 sm:p-7 space-y-4">
                <div className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#A4B99A]">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#D1B159]" />
                  <span>Disabled Operational Actions</span>
                </div>
                <ul className="space-y-3 text-[13.5px] text-[#82958A]">
                  <li className="pb-3 border-b border-[rgba(164,185,154,0.1)]">
                    Role &amp; permission editing is locked to prevent elevation.
                  </li>
                  <li className="pb-3 border-b border-[rgba(164,185,154,0.1)]">
                    External SMS, email, and public emergency warning dispatch are disabled.
                  </li>
                  <li className="pb-3 border-b border-[rgba(164,185,154,0.1)]">
                    Organisation profile and production API credentials are inaccessible.
                  </li>
                  <li>
                    All interactions stay inside temporary in-memory React state.
                  </li>
                </ul>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Hazard Detail Slide-Over */}
      <DemoHazardModal
        hazard={activeHazardModal}
        activeLevel={
          activeHazardModal ? scenario.hazardLevels[activeHazardModal.id] : null
        }
        scenarioName={scenario.name}
        onClose={() => setActiveHazardModal(null)}
      />
    </div>
  );
}
