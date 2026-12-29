import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Ambulance,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Droplets,
  HeartPulse,
  Home,
  Minus,
  Navigation,
  Plus,
  Route as RouteIcon,
  ShieldAlert,
  ShieldCheck,
  Utensils,
  Wind,
  Zap,
} from 'lucide-react';
import { ROUTE_SETTLEMENTS } from '../../data/routesSheltersData';
import type {
  ActivityLogEntry,
  EvaluatedZone,
  OperatingMode,
  RiskZoneDefinition,
} from '../../types/commandCentre';
import type {
  CorridorEvaluation,
  CorridorStatus,
  HospitalEvaluation,
  RoutesOperationalSummary,
  SafeRouteRecommendation,
  SettlementAccessEvaluation,
  ShelterEvaluation,
} from '../../types/routesShelters';
import {
  computeShelterWaterDaysLeft,
  computeSupplyDaysLeft,
  isShelterWaterLow,
  isSupplyMetricLow,
} from '../../services/resourcesEngine';
import type {
  DestinationSuppliesState,
  ShelterWaterState,
} from '../../types/resourcesDispatch';
import { RoutesMap } from './RoutesMap';
import {
  ACCESSIBILITY_META,
  CORRIDOR_STATUS_META,
  READINESS_META,
  SHELTER_STATUS_META,
} from './routeTheme';

interface RoutesSheltersViewProps {
  zones: RiskZoneDefinition[];
  zoneEvaluations: EvaluatedZone[];
  corridors: CorridorEvaluation[];
  settlements: SettlementAccessEvaluation[];
  shelters: ShelterEvaluation[];
  hospitals: HospitalEvaluation[];
  safeRoute: SafeRouteRecommendation;
  summary: RoutesOperationalSummary;
  selectedSettlementId: string;
  selectedCorridorId: string | null;
  activityLog: ActivityLogEntry[];
  mode: OperatingMode;
  onSelectSettlement: (settlementId: string) => void;
  onSelectCorridor: (corridorId: string | null) => void;
  onSetCorridorStatus: (corridor: CorridorEvaluation, status: CorridorStatus) => void;
  onActivateDiversion: (corridor: CorridorEvaluation) => void;
  onAdjustShelterOccupancy: (shelter: ShelterEvaluation, delta: number) => void;
  onMarkShelterFull: (shelter: ShelterEvaluation) => void;
  onAdjustHospitalBeds: (
    hospital: HospitalEvaluation,
    type: 'trauma' | 'general',
    delta: number
  ) => void;
  onInspectHazardZone: (zoneId: string) => void;
  shelterWater?: Record<string, ShelterWaterState>;
  destinationSupplies?: Record<string, DestinationSuppliesState>;
}

export function RoutesSheltersView({
  zones,
  zoneEvaluations,
  corridors,
  settlements,
  shelters,
  hospitals,
  safeRoute,
  summary,
  selectedSettlementId,
  selectedCorridorId,
  activityLog,
  mode,
  onSelectSettlement,
  onSelectCorridor,
  onSetCorridorStatus,
  onActivateDiversion,
  onAdjustShelterOccupancy,
  onMarkShelterFull,
  onAdjustHospitalBeds,
  onInspectHazardZone,
  shelterWater,
  destinationSupplies,
}: RoutesSheltersViewProps) {
  const [stripPopover, setStripPopover] = useState<'isolated' | 'hospitals' | null>(null);
  const [corridorFilter, setCorridorFilter] = useState<'all' | 'affected'>('all');
  const [selectedIndicator, setSelectedIndicator] = useState<{
    shelterId: string;
    label: string;
    detail: string;
    updatedAt: string;
    level: 'available' | 'low' | 'unavailable';
  } | null>(null);
  const [highlightedShelterId, setHighlightedShelterId] = useState<string | null>(null);
  const [highlightedHospitalId, setHighlightedHospitalId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const corridorsSectionRef = useRef<HTMLElement>(null);
  const sheltersSectionRef = useRef<HTMLElement>(null);
  const hospitalsSectionRef = useRef<HTMLElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const visibleCorridors = useMemo(() => {
    if (corridorFilter === 'affected') {
      return corridors.filter((c) => c.status !== 'open');
    }
    return corridors;
  }, [corridors, corridorFilter]);

  const scrollToRef = (ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectShelterFromMap = (shelterId: string) => {
    setHighlightedShelterId(shelterId);
    scrollToRef(sheltersSectionRef);
    window.setTimeout(() => setHighlightedShelterId(null), 2600);
  };

  const handleSelectHospitalFromMap = (hospitalId: string) => {
    setHighlightedHospitalId(hospitalId);
    scrollToRef(hospitalsSectionRef);
    window.setTimeout(() => setHighlightedHospitalId(null), 2600);
  };

  const handleToggleCorridor = (corridor: CorridorEvaluation, next: CorridorStatus) => {
    onSetCorridorStatus(corridor, next);
    showToast(
      next === 'open'
        ? `SIMULATION: ${corridor.name} marked as cleared (OPEN). Network accessibility recalculated.`
        : `SIMULATION: ${corridor.name} marked as ${next.toUpperCase()}. Dependent routes recalculated.`
    );
  };

  const handleActivateDiversion = (corridor: CorridorEvaluation) => {
    onActivateDiversion(corridor);
    showToast(
      `DEMO MODE: Diversion advisory activated for ${corridor.name}. No real public alert transmitted.`
    );
  };

  const handleMarkFull = (shelter: ShelterEvaluation) => {
    onMarkShelterFull(shelter);
    showToast(
      `${shelter.name} marked FULL (simulated). Next suitable reachable shelter recalculated.`
    );
  };

  const routeLogs = useMemo(() => activityLog.slice(0, 8), [activityLog]);

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* MODULE 1 — TOP OPERATIONAL STRIP */}
      <section
        aria-label="Routes and Shelters operational summary"
        className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[rgba(164,185,154,0.14)]">
          {/* A. Corridors Blocked */}
          <button
            type="button"
            onClick={() => {
              setCorridorFilter((prev) => (prev === 'affected' ? 'all' : 'affected'));
              scrollToRef(corridorsSectionRef);
            }}
            className="px-5 py-4 text-left hover:bg-[#102820]/65 transition-colors cursor-pointer space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#82958A]">
                Corridors Blocked
              </span>
              <span className="font-mono text-[10.5px] text-[#B7E47A]">
                {corridorFilter === 'affected' ? 'Showing Affected' : 'Filter Affected'}
              </span>
            </div>
            <p className="font-mono text-[14.5px] font-medium tabular-nums flex flex-wrap items-center gap-x-2">
              <span className="text-[#e88b84]">{summary.blockedCount} Blocked</span>
              <span className="text-[#315C43]">/</span>
              <span className="text-[#eb9d65]">{summary.restrictedCount} Restricted</span>
              <span className="text-[#315C43]">/</span>
              <span className="text-[#8bd1a0]">{summary.openCount} Clear</span>
            </p>
          </button>

          {/* B. Isolated Settlements */}
          <button
            type="button"
            onClick={() =>
              setStripPopover((prev) => (prev === 'isolated' ? null : 'isolated'))
            }
            aria-expanded={stripPopover === 'isolated'}
            className="px-5 py-4 text-left hover:bg-[#102820]/65 transition-colors cursor-pointer space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#82958A]">
                Isolated Settlements
              </span>
              <ChevronRight
                className={`w-3.5 h-3.5 text-[#A4B99A] transition-transform ${
                  stripPopover === 'isolated' ? 'rotate-90' : ''
                }`}
              />
            </div>
            <p className="font-display text-[17px] font-semibold text-[#E8EEE8] tabular-nums">
              {summary.isolatedSettlements.length}{' '}
              <span
                className={
                  summary.isolatedSettlements.length > 0
                    ? 'text-[#e88b84]'
                    : 'text-[#8bd1a0]'
                }
              >
                {summary.isolatedSettlements.length === 1
                  ? 'Settlement Isolated'
                  : 'Settlements Isolated'}
              </span>
            </p>
          </button>

          {/* C. Total Shelter Capacity */}
          <button
            type="button"
            onClick={() => scrollToRef(sheltersSectionRef)}
            className="px-5 py-4 text-left hover:bg-[#102820]/65 transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#82958A]">
                Total Shelter Capacity
              </span>
              <span className="font-mono text-[11.5px] font-medium text-[#B7E47A] tabular-nums">
                {summary.shelterOccupancyPct}% Occupancy
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[14.5px] font-medium text-[#E8EEE8] tabular-nums whitespace-nowrap">
                {summary.totalShelterOccupied} / {summary.totalShelterCapacity}
              </span>
              <div className="flex-1 h-2 rounded-full bg-[#071713] border border-[rgba(164,185,154,0.16)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, summary.shelterOccupancyPct)}%`,
                    backgroundColor:
                      summary.shelterOccupancyPct >= 90
                        ? '#B85A52'
                        : summary.shelterOccupancyPct >= 75
                          ? '#D1B159'
                          : '#569E6B',
                  }}
                />
              </div>
            </div>
          </button>

          {/* D. Hospital Readiness */}
          <button
            type="button"
            onClick={() =>
              setStripPopover((prev) => (prev === 'hospitals' ? null : 'hospitals'))
            }
            aria-expanded={stripPopover === 'hospitals'}
            className="px-5 py-4 text-left hover:bg-[#102820]/65 transition-colors cursor-pointer space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#82958A]">
                Hospital Readiness
              </span>
              <ChevronRight
                className={`w-3.5 h-3.5 text-[#A4B99A] transition-transform ${
                  stripPopover === 'hospitals' ? 'rotate-90' : ''
                }`}
              />
            </div>
            <p className="font-display text-[17px] font-semibold text-[#E8EEE8] tabular-nums">
              {summary.totalTraumaBedsFree}{' '}
              <span className="text-[14px] font-normal text-[#A4B99A]">
                Emergency Beds Free
              </span>
            </p>
          </button>
        </div>

        {/* Expandable strip breakdown drawer */}
        {stripPopover === 'isolated' && (
          <div className="px-5 py-3.5 bg-[#081914] border-t border-[rgba(164,185,154,0.14)] text-[13px]">
            {summary.isolatedSettlements.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[#A4B99A]">
                <span>
                  No settlements are completely cut off from the basin network. Primary blocked corridors still force diversions for{' '}
                  <strong className="text-[#E8EEE8]">Devgar Ridge Village</strong> and{' '}
                  <strong className="text-[#E8EEE8]">Kedar Bazaar Town</strong>.
                </span>
                <span className="font-mono text-[11px] text-[#82958A]">
                  Simulated road-graph check
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[11.5px] uppercase text-[#e88b84]">
                  Cut Off Settlements:
                </span>
                {summary.isolatedSettlements.map((s) => (
                  <button
                    key={s.settlementId}
                    type="button"
                    onClick={() => onSelectSettlement(s.settlementId)}
                    className="px-3 py-1 rounded border border-[#B85A52]/50 bg-[#B85A52]/15 text-[#f0cdc9] font-medium text-[12.5px] cursor-pointer hover:bg-[#B85A52]/25"
                  >
                    {s.zoneCode} · {s.settlementName} ({s.population.toLocaleString()} pop.)
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {stripPopover === 'hospitals' && (
          <div className="px-5 py-3.5 bg-[#081914] border-t border-[rgba(164,185,154,0.14)] flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
            {hospitals.map((h) => (
              <div key={h.id} className="flex flex-wrap items-center gap-2.5">
                <span className="font-medium text-[#E8EEE8]">{h.name}:</span>
                <span className="font-mono text-[12px] text-[#8bd1a0] tabular-nums">
                  {h.traumaBeds.free}/{h.traumaBeds.total} Emergency/Trauma
                </span>
                <span className="text-[#315C43]">·</span>
                <span className="font-mono text-[12px] text-[#A4B99A] tabular-nums">
                  {h.generalBeds.free}/{h.generalBeds.total} General
                </span>
                <span
                  className="font-mono text-[10.5px] px-2 py-0.5 rounded border"
                  style={{
                    color: ACCESSIBILITY_META[h.accessibility].color,
                    borderColor: ACCESSIBILITY_META[h.accessibility].border,
                    backgroundColor: ACCESSIBILITY_META[h.accessibility].bg,
                  }}
                >
                  {h.accessibility}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MODULE 5 — FIND SAFE ROUTE (Placed near top of tab as instructed) */}
      <section
        aria-label="Find Safe Route tool"
        className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.22)] overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Navigation className="w-5 h-5 text-[#B7E47A] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h2 className="font-display text-[17px] font-semibold text-[#E8EEE8] tracking-[0.02em]">
                Find Safe Route
              </h2>
              <p className="text-[13.5px] text-[#82958A]">
                Identify the safest available shelter and medical access for an affected settlement.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <label
              htmlFor="evacuate-from-select"
              className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-[#A4B99A]"
            >
              Evacuate From:
            </label>
            <select
              id="evacuate-from-select"
              value={selectedSettlementId}
              onChange={(e) => onSelectSettlement(e.target.value)}
              className="rounded-md bg-[#071713] border border-[rgba(164,185,154,0.3)] px-3.5 py-2 text-[13.5px] font-medium text-[#E8EEE8] focus:border-[#B7E47A] focus:outline-none cursor-pointer"
            >
              {ROUTE_SETTLEMENTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.zoneCode} — {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {safeRoute.noSafeDestination ? (
            <div
              role="alert"
              className="rounded-xl bg-[#2a1312]/70 border border-[#B85A52]/65 p-5 space-y-3"
            >
              <div className="flex items-center gap-2.5 text-[#f0cdc9]">
                <ShieldAlert className="w-5 h-5 text-[#e88b84] shrink-0" />
                <h3 className="font-display text-[16px] font-semibold tracking-[0.04em] uppercase">
                  NO VERIFIED ACCESSIBLE DESTINATION
                </h3>
              </div>
              <p className="text-[13.5px] text-[#f0cdc9]/90 leading-relaxed">
                {safeRoute.explanation}
              </p>
              {safeRoute.blockedConnections.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="font-mono text-[11px] uppercase text-[#e88b84]">
                    Blocked / Unavailable Links:
                  </span>
                  {safeRoute.blockedConnections.map((name) => (
                    <span
                      key={name}
                      className="font-mono text-[11.5px] px-2.5 py-1 rounded bg-[#071713]/80 border border-[#B85A52]/45 text-[#e88b84]"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              )}
              <p className="font-mono text-[11.5px] text-[#e6c976]">
                Airlift / manual emergency coordination review required · Simulated result only
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* A. Nearest Suitable Shelter */}
              <div className="rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.18)] p-4.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#B7E47A] inline-flex items-center gap-1.5">
                    <Home className="w-3.5 h-3.5" />
                    Nearest Suitable Shelter
                  </span>
                  {safeRoute.nearestShelter && (
                    <span
                      className="font-mono text-[10.5px] px-2 py-0.5 rounded border"
                      style={{
                        color: ACCESSIBILITY_META[safeRoute.nearestShelter.accessibility].color,
                        borderColor:
                          ACCESSIBILITY_META[safeRoute.nearestShelter.accessibility].border,
                        backgroundColor:
                          ACCESSIBILITY_META[safeRoute.nearestShelter.accessibility].bg,
                      }}
                    >
                      {safeRoute.nearestShelter.accessibility}
                    </span>
                  )}
                </div>

                {safeRoute.nearestShelter ? (
                  <>
                    <h3 className="font-display text-[16.5px] font-semibold text-[#E8EEE8]">
                      {safeRoute.nearestShelter.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-[#A4B99A] tabular-nums">
                      <span>{safeRoute.nearestShelter.distanceFromSelectedKm} km</span>
                      <span className="text-[#315C43]">·</span>
                      <span>
                        {safeRoute.nearestShelter.availableBeds} beds free
                      </span>
                      <span className="text-[#315C43]">·</span>
                      <span>
                        {safeRoute.nearestShelter.occupancyPct}% occupied
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#82958A]">
                      {safeRoute.nearestShelter.capacityStatus} · Water:{' '}
                      {READINESS_META[safeRoute.nearestShelter.readiness.drinkingWater.level].label} ·
                      Food: {READINESS_META[safeRoute.nearestShelter.readiness.foodStock.level].label}
                    </p>
                  </>
                ) : (
                  <p className="text-[13px] text-[#e88b84]">
                    No open reachable shelter available. All reachable shelters are marked FULL or Cut Off.
                  </p>
                )}
              </div>

              {/* B. Safest Available Route */}
              <div className="rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.18)] p-4.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#B7E47A] inline-flex items-center gap-1.5">
                    <RouteIcon className="w-3.5 h-3.5" />
                    Safest Available Route
                  </span>
                  {safeRoute.safestRoute && (
                    <span className="font-mono text-[10.5px] text-[#A4B99A]">
                      {safeRoute.safestRoute.vehicleSuitability}
                    </span>
                  )}
                </div>

                {safeRoute.safestRoute ? (
                  <>
                    <h3 className="font-display text-[15.5px] font-semibold text-[#E8EEE8] leading-snug">
                      {safeRoute.safestRoute.corridorNames.join(' → ')}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-[#A4B99A] tabular-nums">
                      <span>{safeRoute.safestRoute.totalDistanceKm} km total</span>
                      <span className="text-[#315C43]">·</span>
                      <span>~{safeRoute.safestRoute.totalTravelTimeMin} min</span>
                      {safeRoute.safestRoute.additionalDistanceKm > 0 && (
                        <>
                          <span className="text-[#315C43]">·</span>
                          <span className="text-[#e6c976]">
                            +{safeRoute.safestRoute.additionalDistanceKm} km / +{safeRoute.safestRoute.additionalTimeMin} min
                          </span>
                        </>
                      )}
                    </div>
                    {safeRoute.safestRoute.blockedSegmentsAvoided.length > 0 ? (
                      <p className="text-[12.5px] text-[#e88b84]">
                        Avoids: {safeRoute.safestRoute.blockedSegmentsAvoided.join(', ')}
                      </p>
                    ) : (
                      <p className="text-[12.5px] text-[#82958A]">
                        All route segments currently open in simulated graph.
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-[13px] text-[#e88b84]">No accessible path computed.</p>
                )}
              </div>

              {/* C. Nearest Reachable Hospital */}
              <div className="rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.18)] p-4.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#B7E47A] inline-flex items-center gap-1.5 whitespace-nowrap">
                    <HeartPulse className="w-3.5 h-3.5 shrink-0" />
                    Nearest Hospital
                  </span>
                  {safeRoute.nearestHospital && (
                    <span
                      className="font-mono text-[10.5px] px-2 py-0.5 rounded border whitespace-nowrap shrink-0"
                      style={{
                        color: ACCESSIBILITY_META[safeRoute.nearestHospital.accessibility].color,
                        borderColor:
                          ACCESSIBILITY_META[safeRoute.nearestHospital.accessibility].border,
                        backgroundColor:
                          ACCESSIBILITY_META[safeRoute.nearestHospital.accessibility].bg,
                      }}
                    >
                      {safeRoute.nearestHospital.accessibility}
                    </span>
                  )}
                </div>

                {safeRoute.nearestHospital ? (
                  <>
                    <h3 className="font-display text-[16.5px] font-semibold text-[#E8EEE8]">
                      {safeRoute.nearestHospital.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-[#A4B99A] tabular-nums">
                      <span>{safeRoute.nearestHospital.distanceFromSelectedKm} km</span>
                      <span className="text-[#315C43]">·</span>
                      <span className="text-[#8bd1a0]">
                        {safeRoute.nearestHospital.traumaBeds.free}/{safeRoute.nearestHospital.traumaBeds.total} trauma beds free
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#82958A]">
                      Oxygen: {READINESS_META[safeRoute.nearestHospital.oxygen.level].label} ·
                      Power: {safeRoute.nearestHospital.generator.status} · Ambulances:{' '}
                      {safeRoute.nearestHospital.ambulances.available} ready
                    </p>
                  </>
                ) : (
                  <p className="text-[13px] text-[#e88b84] leading-snug">
                    No hospital reachable through currently open approach roads. Requires diversion clearing or airlift review.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* MODULE 2 — BLOCKED ROUTES & SAFE DIVERSIONS */}
      <section
        ref={corridorsSectionRef}
        aria-label="Blocked Routes and Safe Diversions"
        className="space-y-4 scroll-mt-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[18px] font-semibold tracking-[0.04em] uppercase text-[#E8EEE8]">
              Blocked Routes &amp; Safe Diversions
            </h2>
            <p className="text-[13.5px] text-[#82958A] mt-0.5">
              Graph-connected Himalayan basin road status linked directly to ChainReaction hazard zones (simulated).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCorridorFilter('all')}
              className={`px-3 py-1.5 rounded-md font-mono text-[11.5px] border cursor-pointer transition-colors ${
                corridorFilter === 'all'
                  ? 'bg-[#102820] border-[#B7E47A]/55 text-[#B7E47A]'
                  : 'border-[rgba(164,185,154,0.2)] text-[#82958A] hover:text-[#E8EEE8]'
              }`}
            >
              All ({corridors.length})
            </button>
            <button
              type="button"
              onClick={() => setCorridorFilter('affected')}
              className={`px-3 py-1.5 rounded-md font-mono text-[11.5px] border cursor-pointer transition-colors ${
                corridorFilter === 'affected'
                  ? 'bg-[#2a1312] border-[#B85A52]/60 text-[#e88b84]'
                  : 'border-[rgba(164,185,154,0.2)] text-[#82958A] hover:text-[#E8EEE8]'
              }`}
            >
              Affected ({corridors.filter((c) => c.status !== 'open').length})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          {/* Route Map */}
          <div className="xl:col-span-6 flex flex-col min-w-0">
            <RoutesMap
              zones={zones}
              zoneEvaluations={zoneEvaluations}
              corridors={corridors}
              settlements={settlements}
              shelters={shelters}
              hospitals={hospitals}
              selectedCorridorId={selectedCorridorId}
              selectedSettlementId={selectedSettlementId}
              safeRoute={safeRoute}
              onSelectCorridor={(id) => onSelectCorridor(id)}
              onSelectShelter={handleSelectShelterFromMap}
              onSelectHospital={handleSelectHospitalFromMap}
              onSelectSettlement={onSelectSettlement}
            />
          </div>

          {/* Corridor Status Cards */}
          <div className="xl:col-span-6 space-y-3.5 max-h-[640px] overflow-y-auto pr-1">
            {visibleCorridors.map((corridor) => {
              const statusMeta = CORRIDOR_STATUS_META[corridor.status];
              const isSelected = corridor.id === selectedCorridorId;

              return (
                <article
                  key={corridor.id}
                  onClick={() => onSelectCorridor(corridor.id)}
                  className={`rounded-xl bg-[#0b1f19] border p-4.5 sm:p-5 space-y-3.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#B7E47A]/65 bg-[#102820]/80'
                      : 'border-[rgba(164,185,154,0.2)] hover:border-[rgba(164,185,154,0.38)]'
                  }`}
                >
                  {/* Row 1: Name + Status */}
                  <div className="flex flex-wrap items-start justify-between gap-2.5">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] text-[#B7E47A]">
                          {corridor.code}
                        </span>
                        <h3 className="font-display text-[16px] font-semibold text-[#E8EEE8]">
                          {corridor.name}
                        </h3>
                      </div>
                      <p className="font-mono text-[11px] text-[#82958A] tabular-nums">
                        {corridor.type} · {corridor.distanceKm} km · ~{corridor.travelTimeMin} min
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {corridor.diversionActive && (
                        <span className="font-mono text-[10.5px] px-2 py-0.5 rounded border border-[#B7E47A]/50 bg-[#B7E47A]/15 text-[#B7E47A]">
                          DIVERSION ACTIVE
                        </span>
                      )}
                      <span
                        className="font-mono text-[11px] font-medium px-2.5 py-0.5 rounded border whitespace-nowrap"
                        style={{
                          color: statusMeta.color,
                          borderColor: statusMeta.border,
                          backgroundColor: statusMeta.bg,
                        }}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                  </div>

                  {/* Row 2: Cause & ChainReaction link + Vehicle Suitability */}
                  <div className="rounded-lg bg-[#071713]/80 border border-[rgba(164,185,154,0.14)] p-3 space-y-1.5 text-[12.5px]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[#E8EEE8] font-medium">
                        {corridor.causeText}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectHazardZone(corridor.hazardZoneId);
                        }}
                        className="font-mono text-[11px] text-[#B7E47A] hover:underline cursor-pointer shrink-0"
                      >
                        Inspect {corridor.hazardZoneCode} Chain →
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#82958A] font-mono">
                      <span>{corridor.triggerReading}</span>
                      <span className="text-[#A4B99A]">{corridor.vehicleSuitability}</span>
                    </div>
                  </div>

                  {/* Row 3: Recommended Safe Diversion */}
                  {corridor.status !== 'open' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                      {corridor.recommendedDiversion ? (
                        <div className="flex flex-wrap items-center gap-2 text-[#8bd1a0]">
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                          <span className="font-medium">
                            {corridor.recommendedDiversion.label}
                          </span>
                          <span className="font-mono text-[11.5px] text-[#A4B99A] tabular-nums">
                            (+{corridor.recommendedDiversion.additionalDistanceKm} km | +
                            {corridor.recommendedDiversion.additionalTimeMin} min)
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#e88b84] inline-flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          No verified safe diversion available.
                        </span>
                      )}
                    </div>
                  )}

                  {/* Row 4: Corridor Actions */}
                  <div
                    className="flex flex-wrap items-center gap-2.5 pt-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {corridor.status !== 'open' ? (
                      <button
                        type="button"
                        onClick={() => handleToggleCorridor(corridor, 'open')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#B7E47A] text-[#071713] text-[12.5px] font-semibold hover:bg-[#c8ef93] transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Simulate Road Cleared</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleToggleCorridor(corridor, 'blocked')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#B85A52]/55 bg-[#2a1312]/60 text-[#f0cdc9] text-[12.5px] font-medium hover:bg-[#3a1a18] transition-colors cursor-pointer"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-[#e88b84]" />
                        <span>Simulate Road Blocked</span>
                      </button>
                    )}

                    {corridor.status !== 'open' && corridor.recommendedDiversion && (
                      <button
                        type="button"
                        onClick={() => handleActivateDiversion(corridor)}
                        disabled={corridor.diversionActive}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border text-[12.5px] font-medium transition-colors ${
                          corridor.diversionActive
                            ? 'border-[#B7E47A]/40 bg-[#102820] text-[#B7E47A] cursor-default'
                            : 'border-[rgba(164,185,154,0.28)] bg-[#071713]/80 text-[#E8EEE8] hover:border-[#B7E47A]/55 cursor-pointer'
                        }`}
                      >
                        <Compass className="w-3.5 h-3.5" />
                        <span>
                          {corridor.diversionActive
                            ? 'Diversion Advisory Active (DEMO)'
                            : 'Activate Diversion Advisory'}
                        </span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* MODULE 3 — EVACUATION SHELTERS & LIVE CAPACITY */}
      <section
        ref={sheltersSectionRef}
        aria-label="Evacuation Shelters and Live Capacity"
        className="space-y-4 scroll-mt-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-[18px] font-semibold tracking-[0.04em] uppercase text-[#E8EEE8]">
              Evacuation Shelters &amp; Live Capacity
            </h2>
            <p className="text-[13.5px] text-[#82958A] mt-0.5">
              Sorted by road accessibility from{' '}
              <span className="text-[#E8EEE8]">{safeRoute.settlement.settlementName}</span>, then distance. Demonstration figures only.
            </p>
          </div>
          <span className="font-mono text-[11px] text-[#82958A]">
            Thresholds: ≥75% Filling Fast · 100% Full
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {shelters.map((shelter) => {
            const capMeta = SHELTER_STATUS_META[shelter.capacityStatus];
            const accMeta = ACCESSIBILITY_META[shelter.accessibility];
            const isFocused = highlightedShelterId === shelter.id;

            const liveDest = destinationSupplies?.[shelter.id];
            const liveWater = shelterWater?.[shelter.id];

            const makeSynced = (
              metric: { current: number; max: number; dailyUsage: number; unit: string },
              updatedAt: string
            ) => {
              const days = computeSupplyDaysLeft(metric);
              const low = isSupplyMetricLow(metric);
              return {
                level: low ? ('low' as const) : ('available' as const),
                detail: `${metric.current.toLocaleString()} / ${metric.max.toLocaleString()} ${metric.unit} (${days.toFixed(1)} days left · synced with Resources & Dispatch)`,
                updatedAt,
              };
            };

            const syncedWaterData = liveDest
              ? makeSynced(liveDest.water, liveDest.lastUpdated)
              : liveWater
                ? (() => {
                    const daysLeft = computeShelterWaterDaysLeft(liveWater);
                    const low = isShelterWaterLow(liveWater);
                    return {
                      level: low ? ('low' as const) : ('available' as const),
                      detail: `${liveWater.currentLitres.toLocaleString()} / ${liveWater.maxLitres.toLocaleString()} L (${daysLeft.toFixed(1)} days left · synced with Resources & Dispatch)`,
                      updatedAt: liveWater.lastUpdated,
                    };
                  })()
                : shelter.readiness.drinkingWater;

            const syncedFoodData = liveDest
              ? makeSynced(liveDest.food, liveDest.lastUpdated)
              : shelter.readiness.foodStock;
            const syncedPowerData = liveDest
              ? makeSynced(liveDest.fuel, liveDest.lastUpdated)
              : shelter.readiness.backupPower;
            const syncedAidData = liveDest
              ? makeSynced(liveDest.first_aid, liveDest.lastUpdated)
              : shelter.readiness.firstAid;

            const indicators = [
              { key: 'water', label: 'Drinking Water', icon: Droplets, data: syncedWaterData },
              { key: 'food', label: 'Food Stock', icon: Utensils, data: syncedFoodData },
              { key: 'power', label: 'Backup Power', icon: Zap, data: syncedPowerData },
              { key: 'aid', label: 'First Aid', icon: HeartPulse, data: syncedAidData },
            ];

            return (
              <article
                key={shelter.id}
                className={`rounded-xl bg-[#0b1f19] border p-5 sm:p-6 space-y-4 transition-colors ${
                  isFocused || shelter.isRecommended
                    ? 'border-[#B7E47A]/60 bg-[#0e261f]'
                    : 'border-[rgba(164,185,154,0.2)]'
                }`}
              >
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-[17px] font-semibold text-[#E8EEE8]">
                        {shelter.name}
                      </h3>
                      {shelter.isRecommended && (
                        <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-[#B7E47A]/15 border border-[#B7E47A]/45 text-[#B7E47A]">
                          Next Recommended
                        </span>
                      )}
                    </div>
                    <p className="text-[12.5px] text-[#82958A]">
                      {shelter.facilityType} · {shelter.location}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span
                      className="font-mono text-[11px] font-medium px-2.5 py-0.5 rounded border"
                      style={{
                        color: accMeta.color,
                        borderColor: accMeta.border,
                        backgroundColor: accMeta.bg,
                      }}
                    >
                      {shelter.accessibility}
                    </span>
                    <span
                      className="font-mono text-[11px] font-medium px-2.5 py-0.5 rounded border"
                      style={{
                        color: capMeta.color,
                        borderColor: capMeta.border,
                        backgroundColor: capMeta.bg,
                      }}
                    >
                      {shelter.capacityStatus}
                    </span>
                  </div>
                </div>

                {/* Occupancy Bar */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] font-mono tabular-nums">
                    <span className="text-[#E8EEE8]">
                      {shelter.occupancy} / {shelter.maxCapacity} Occupied
                    </span>
                    <span className="text-[#A4B99A]">
                      {shelter.occupancyPct}% Capacity
                      {shelter.distanceFromSelectedKm !== null && (
                        <span className="text-[#82958A]">
                          {' '}
                          · {shelter.distanceFromSelectedKm} km away
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#071713] border border-[rgba(164,185,154,0.14)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, shelter.occupancyPct)}%`,
                        backgroundColor: capMeta.barColor,
                      }}
                    />
                  </div>
                </div>

                {/* Essential Readiness */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {indicators.map(({ key, label, icon: Icon, data }) => {
                    const rMeta = READINESS_META[data.level];
                    const isActive =
                      selectedIndicator?.shelterId === shelter.id &&
                      selectedIndicator.label === label;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          setSelectedIndicator(
                            isActive
                              ? null
                              : {
                                  shelterId: shelter.id,
                                  label,
                                  detail: data.detail,
                                  updatedAt: data.updatedAt,
                                  level: data.level,
                                }
                          )
                        }
                        className="rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer space-y-1"
                        style={{
                          borderColor: isActive ? '#B7E47A' : rMeta.border,
                          backgroundColor: rMeta.bg,
                        }}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: rMeta.color }} />
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: rMeta.dotColor }}
                          />
                        </div>
                        <p className="text-[11px] font-medium text-[#E8EEE8] leading-tight">
                          {label}
                        </p>
                        <p className="font-mono text-[10px]" style={{ color: rMeta.color }}>
                          {rMeta.label}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {selectedIndicator?.shelterId === shelter.id && (
                  <div className="rounded-lg bg-[#071713] border border-[rgba(164,185,154,0.2)] px-3.5 py-2.5 text-[12px] text-[#A4B99A] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong className="text-[#E8EEE8]">{selectedIndicator.label}:</strong>{' '}
                      {selectedIndicator.detail}
                    </span>
                    <span className="font-mono text-[10.5px] text-[#82958A]">
                      Sim update: {selectedIndicator.updatedAt}
                    </span>
                  </div>
                )}

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={shelter.occupancy >= shelter.maxCapacity}
                    onClick={() => onAdjustShelterOccupancy(shelter, 10)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[rgba(164,185,154,0.28)] bg-[#071713]/85 text-[12px] font-medium text-[#E8EEE8] hover:border-[#B7E47A]/55 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#B7E47A]" />
                    <span>+10 Evacuees</span>
                  </button>
                  <button
                    type="button"
                    disabled={shelter.occupancy <= 0}
                    onClick={() => onAdjustShelterOccupancy(shelter, -10)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[rgba(164,185,154,0.28)] bg-[#071713]/85 text-[12px] font-medium text-[#E8EEE8] hover:border-[#B7E47A]/55 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5 text-[#A4B99A]" />
                    <span>-10 Evacuees</span>
                  </button>
                  <button
                    type="button"
                    disabled={shelter.capacityStatus === 'FULL'}
                    onClick={() => handleMarkFull(shelter)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#B85A52]/55 bg-[#2a1312]/65 text-[12px] font-medium text-[#f0cdc9] hover:bg-[#3b1b19] disabled:opacity-40 cursor-pointer ml-auto"
                  >
                    <span>{shelter.capacityStatus === 'FULL' ? 'Marked Full' : 'Mark Shelter Full'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* MODULE 4 — HOSPITALS & MEDICAL READINESS */}
      <section
        ref={hospitalsSectionRef}
        aria-label="Hospitals and Medical Readiness"
        className="space-y-4 scroll-mt-24"
      >
        <div>
          <h2 className="font-display text-[18px] font-semibold tracking-[0.04em] uppercase text-[#E8EEE8]">
            Hospitals &amp; Medical Readiness
          </h2>
          <p className="text-[13.5px] text-[#82958A] mt-0.5">
            Approach road accessibility is verified against the active road network before recommending any medical facility (simulated).
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {hospitals.map((hosp) => {
            const accMeta = ACCESSIBILITY_META[hosp.accessibility];
            const oxyMeta = READINESS_META[hosp.oxygen.level];
            const isFocused = highlightedHospitalId === hosp.id;

            return (
              <article
                key={hosp.id}
                className={`rounded-xl bg-[#0b1f19] border p-5 sm:p-6 flex flex-col gap-4 transition-colors ${
                  isFocused
                    ? 'border-[#B7E47A]/65 bg-[#0e261f]'
                    : hosp.accessibility === 'Cut Off'
                      ? 'border-[#B85A52]/55'
                      : 'border-[rgba(164,185,154,0.2)]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4.5 h-4.5 text-[#E88B84] shrink-0" />
                      <h3 className="font-display text-[17.5px] font-semibold text-[#E8EEE8]">
                        {hosp.name}
                      </h3>
                    </div>
                    <p className="font-mono text-[11.5px] text-[#82958A]">
                      {hosp.zoneCode} · {hosp.zoneName} · {hosp.approachStatusSummary}
                    </p>
                  </div>

                  <span
                    className="font-mono text-[11px] font-medium px-2.5 py-0.5 rounded border whitespace-nowrap"
                    style={{
                      color: accMeta.color,
                      borderColor: accMeta.border,
                      backgroundColor: accMeta.bg,
                    }}
                  >
                    {hosp.accessibility}
                  </span>
                </div>

                {/* Access Warning */}
                {hosp.accessWarning && (
                  <div className="rounded-lg bg-[#2a1312]/55 border border-[#B85A52]/45 px-4 py-3 text-[12.5px] text-[#f0cdc9] space-y-1">
                    <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#e88b84]">
                      Access Warning
                    </p>
                    <p>{hosp.accessWarning}</p>
                    <p className="text-[11.5px] text-[#A4B99A]">{hosp.accessGateNote}</p>
                  </div>
                )}

                {!hosp.accessWarning && (
                  <p className="text-[12.5px] text-[#A4B99A] bg-[#071713]/75 rounded-lg border border-[rgba(164,185,154,0.14)] px-3.5 py-2">
                    {hosp.accessGateNote}
                  </p>
                )}

                {/* Bed Availability */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.16)] p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] text-[#82958A]">Emergency / Trauma Beds</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Decrease free trauma beds at ${hosp.name}`}
                          disabled={hosp.traumaBeds.free <= 0}
                          onClick={() => onAdjustHospitalBeds(hosp, 'trauma', -1)}
                          className="w-6 h-6 rounded border border-[rgba(164,185,154,0.25)] text-[#A4B99A] hover:text-[#E8EEE8] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Increase free trauma beds at ${hosp.name}`}
                          disabled={hosp.traumaBeds.free >= hosp.traumaBeds.total}
                          onClick={() => onAdjustHospitalBeds(hosp, 'trauma', 1)}
                          className="w-6 h-6 rounded border border-[rgba(164,185,154,0.25)] text-[#A4B99A] hover:text-[#E8EEE8] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <p className="font-mono text-[17px] font-medium text-[#8bd1a0] tabular-nums">
                      {hosp.traumaBeds.free} / {hosp.traumaBeds.total}{' '}
                      <span className="text-[12.5px] font-normal text-[#82958A]">Free</span>
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#071713]/85 border border-[rgba(164,185,154,0.16)] p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] text-[#82958A]">General Beds</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Decrease free general beds at ${hosp.name}`}
                          disabled={hosp.generalBeds.free <= 0}
                          onClick={() => onAdjustHospitalBeds(hosp, 'general', -1)}
                          className="w-6 h-6 rounded border border-[rgba(164,185,154,0.25)] text-[#A4B99A] hover:text-[#E8EEE8] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Increase free general beds at ${hosp.name}`}
                          disabled={hosp.generalBeds.free >= hosp.generalBeds.total}
                          onClick={() => onAdjustHospitalBeds(hosp, 'general', 1)}
                          className="w-6 h-6 rounded border border-[rgba(164,185,154,0.25)] text-[#A4B99A] hover:text-[#E8EEE8] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <p className="font-mono text-[17px] font-medium text-[#E8EEE8] tabular-nums">
                      {hosp.generalBeds.free} / {hosp.generalBeds.total}{' '}
                      <span className="text-[12.5px] font-normal text-[#82958A]">Free</span>
                    </p>
                  </div>
                </div>

                {/* Critical Utilities */}
                <div className="mt-auto grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[12px]">
                  <div
                    className="rounded-lg border px-3 py-2.5 space-y-0.5"
                    style={{ borderColor: oxyMeta.border, backgroundColor: oxyMeta.bg }}
                  >
                    <span className="inline-flex items-center gap-1.5 text-[#E8EEE8] font-medium">
                      <Wind className="w-3.5 h-3.5" style={{ color: oxyMeta.color }} />
                      Oxygen Supply
                    </span>
                    <p className="font-mono text-[11px]" style={{ color: oxyMeta.color }}>
                      {oxyMeta.label}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[rgba(164,185,154,0.2)] bg-[#071713]/75 px-3 py-2.5 space-y-0.5">
                    <span className="inline-flex items-center gap-1.5 text-[#E8EEE8] font-medium">
                      <Zap className="w-3.5 h-3.5 text-[#B7E47A]" />
                      Generator Power
                    </span>
                    <p className="font-mono text-[11px] text-[#A4B99A]">
                      {hosp.generator.status}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[rgba(164,185,154,0.2)] bg-[#071713]/75 px-3 py-2.5 space-y-0.5">
                    <span className="inline-flex items-center gap-1.5 text-[#E8EEE8] font-medium">
                      <Ambulance className="w-3.5 h-3.5 text-[#8bd1a0]" />
                      Ambulances
                    </span>
                    <p className="font-mono text-[11px] text-[#A4B99A] tabular-nums">
                      {hosp.ambulances.available} Ready / {hosp.ambulances.deployed} Deployed
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Shared Activity Log Preview (synced directly with CommandCentre) */}
      <section
        aria-label="Routes and Shelters activity log"
        className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#A4B99A]" />
            <h2 className="font-display text-[15px] font-semibold tracking-[0.06em] uppercase text-[#E8EEE8]">
              Shared Operational Activity Log
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#B7E47A] uppercase">
            {mode === 'live' ? 'Live Context' : 'DEMO / SIM Log'}
          </span>
        </div>

        <div className="divide-y divide-[rgba(164,185,154,0.1)] max-h-[340px] overflow-y-auto">
          {routeLogs.map((entry) => (
            <div key={entry.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div className="space-y-1 min-w-0">
                <p className="text-[13.5px] font-medium text-[#E8EEE8] leading-snug">
                  {entry.action}
                </p>
                <p className="text-[12px] text-[#82958A]">
                  {entry.zoneName} · {entry.actorRole}
                  {entry.note ? ` — ${entry.note}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
                <span className="px-2 py-0.5 rounded border border-[rgba(183,228,122,0.3)] text-[#B7E47A] uppercase">
                  {entry.status} · {entry.mode === 'simulation' ? 'DEMO/SIM' : 'Live'}
                </span>
                <span className="text-[#82958A] tabular-nums">{entry.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Action Confirmation Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[60] max-w-md rounded-lg bg-[#102820] border border-[#B7E47A]/55 px-4 py-3 text-[13px] text-[#E8EEE8] shadow-2xl flex items-start gap-2.5"
        >
          <ShieldCheck className="w-4 h-4 text-[#B7E47A] shrink-0 mt-0.5" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
