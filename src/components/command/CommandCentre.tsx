import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CloudRain,
  RefreshCw,
  RotateCcw,
  Shield,
  Thermometer,
  Wind,
} from 'lucide-react';
import {
  BASELINE_SIMULATION_PARAMS,
  CRITICAL_INFRASTRUCTURE,
  DEMO_REGION_META,
  INITIAL_ACTIVITY_LOG,
  RISK_ZONES,
  SCENARIO_PRESETS,
  SETTLEMENTS,
  TRANSPORT_CORRIDORS,
} from '../../data/commandCentreData';
import {
  createIdleLiveSnapshot,
  fetchOpenMeteoSnapshot,
} from '../../services/environmentalDataService';
import {
  buildChainReaction,
  compareBaselineToScenario,
  computeCommandSummary,
  computePriorityQueue,
  evaluateAllZones,
} from '../../services/riskEngine';
import type {
  ActivityLogEntry,
  LiveWeatherSnapshot,
  MapLayerId,
  OperatingMode,
  PriorityQueueItem,
  ScenarioPreset,
  SimulationParams,
} from '../../types/commandCentre';
import { ActionPulsePanel } from './ActionPulsePanel';
import { ChainReactionPanel } from './ChainReactionPanel';
import { CommandHeader, type CommandNavId } from './CommandHeader';
import { GISMap } from './GISMap';
import { ScenarioSimulator } from './ScenarioSimulator';
import {
  createInitialResourcesState,
  SUPPLY_DISPATCH_DESTINATIONS,
} from '../../data/resourcesDispatchData';
import {
  applyAssignUtilityCrew,
  applyCompleteSupplyDelivery,
  applyCreateSupplyDispatch,
  applyDispatchUnit,
  applyMarkUnitOnSite,
  applyRecallUnit,
  applyRestockInventory,
  applyUpdateUtilityStatus,
} from '../../services/resourcesEngine';
import type {
  InventoryCategory,
  ResourcesSimulationState,
  ResponseUnit,
  SupplyDispatchRecord,
  SupplyInventoryItem,
  UtilityAsset,
  UtilityStatus,
} from '../../types/resourcesDispatch';
import { ResourcesDispatchView } from '../resources/ResourcesDispatchView';
import {
  INITIAL_ROUTES_SIMULATION_STATE,
  ROUTE_SETTLEMENTS,
} from '../../data/routesSheltersData';
import {
  computeRoutesOperationalSummary,
  computeSafeRouteRecommendation,
  evaluateCorridors,
  evaluateHospitals,
  evaluateSettlements,
  evaluateShelters,
} from '../../services/routesEngine';
import type {
  CorridorEvaluation,
  CorridorStatus,
  HospitalEvaluation,
  RoutesSimulationState,
  ShelterEvaluation,
} from '../../types/routesShelters';
import { RoutesSheltersView } from '../routes/RoutesSheltersView';
import { createInitialPlaybookState } from '../../data/emergencyPlaybookData';
import {
  applyActivatePlaybook,
  applyClosePlaybook,
  applyDeactivatePlaybook,
  applyToggleSopTask,
  computePlaybookSummary,
  evaluatePlaybooks,
} from '../../services/playbookEngine';
import type {
  CrossTabShortcut,
  EvaluatedPlaybook,
  PlaybookId,
  PlaybookSimulationState,
  PlaybookTaskDefinition,
} from '../../types/emergencyPlaybook';
import { EmergencyPlaybookView } from '../playbook/EmergencyPlaybookView';
import {
  type AssetHighlightFilter,
  TopCommandStrip,
} from './TopCommandStrip';
import {
  createInitialInternalSafetyVerifications,
  type InternalSafetyVerificationRecord,
} from '../../data/internalSafetyVerifications';
import { buildEmergencyReportData } from '../../services/emergencyReportBuilder';
import { downloadEmergencyReportPdf } from '../../services/emergencyPdfGenerator';

interface CommandCentreProps {
  organisationName: string;
  userName: string;
  roleTitle: string;
  isDemoMode: boolean;
  onResetWorkspace?: () => void;
  onSignOut: () => void;
  onHome: () => void;
}

const DEFAULT_LAYERS: Record<MapLayerId, boolean> = {
  heatmap: true,
  hazardZones: true,
  corridors: true,
  infrastructure: true,
  settlements: true,
};

function formatUtcTime(date = new Date()): string {
  return `${String(date.getUTCHours()).padStart(2, '0')}:${String(
    date.getUTCMinutes()
  ).padStart(2, '0')} UTC`;
}

export function CommandCentre({
  organisationName,
  userName,
  roleTitle,
  isDemoMode,
  onResetWorkspace,
  onSignOut,
  onHome,
}: CommandCentreProps) {
  const [activeNav, setActiveNav] = useState<CommandNavId>('overview');
  const [mode, setMode] = useState<OperatingMode>('simulation');
  const [selectedZoneId, setSelectedZoneId] = useState<string>(RISK_ZONES[0].id);
  const [activeLayers, setActiveLayers] =
    useState<Record<MapLayerId, boolean>>(DEFAULT_LAYERS);
  const [activeHighlight, setActiveHighlight] =
    useState<AssetHighlightFilter>('none');

  // Shared FutureScope simulation state
  const [simParams, setSimParams] = useState<SimulationParams>({
    ...BASELINE_SIMULATION_PARAMS,
  });
  const [activePresetId, setActivePresetId] = useState<
    ScenarioPreset['id'] | 'custom'
  >('baseline');

  // ActionPulse state (isolated in memory)
  const [acknowledgedZoneIds, setAcknowledgedZoneIds] = useState<string[]>([]);
  const [advisoryZoneIds, setAdvisoryZoneIds] = useState<string[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(
    INITIAL_ACTIVITY_LOG
  );
  const [resetNotice, setResetNotice] = useState(false);
  const [reportNotice, setReportNotice] = useState<string | null>(null);

  // Shared Routes & Shelters simulation state
  const [routesSimState, setRoutesSimState] = useState<RoutesSimulationState>(
    () => ({
      ...INITIAL_ROUTES_SIMULATION_STATE,
      corridorStatusOverrides: {},
      activeDiversionIds: [],
      shelterOccupancies: {
        ...INITIAL_ROUTES_SIMULATION_STATE.shelterOccupancies,
      },
      hospitalBedOverrides: {},
    })
  );

  // Shared Resources & Dispatch simulation state
  const [resourcesSimState, setResourcesSimState] =
    useState<ResourcesSimulationState>(() => createInitialResourcesState());

  // Shared Emergency Playbook simulation state
  const [playbookSimState, setPlaybookSimState] =
    useState<PlaybookSimulationState>(() => createInitialPlaybookState());
  const [pendingScrollSelector, setPendingScrollSelector] = useState<
    string | null
  >(null);

  // Internal-only pending safety verifications (used strictly for PDF Section 6B; no Tab 4 UI)
  const [internalSafetyVerifications, setInternalSafetyVerifications] =
    useState<InternalSafetyVerificationRecord[]>(() =>
      createInitialInternalSafetyVerifications()
    );

  // Live Open-Meteo state
  const [liveSnapshot, setLiveSnapshot] = useState<LiveWeatherSnapshot>(() =>
    createIdleLiveSnapshot(DEMO_REGION_META.center)
  );

  // Scroll to target section after cross-tab shortcut navigation
  useEffect(() => {
    if (!pendingScrollSelector) return;
    const timer = window.setTimeout(() => {
      const target = document.querySelector(pendingScrollSelector);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setPendingScrollSelector(null);
    }, 80);
    return () => window.clearTimeout(timer);
  }, [activeNav, pendingScrollSelector]);

  const loadLiveWeather = useCallback(async (forceRefresh = false) => {
    setLiveSnapshot((prev) => ({ ...prev, status: 'loading', errorMessage: null }));
    const result = await fetchOpenMeteoSnapshot(DEMO_REGION_META.center, {
      forceRefresh,
    });
    setLiveSnapshot(result);
  }, []);

  useEffect(() => {
    if (mode === 'live' && liveSnapshot.status === 'idle') {
      void loadLiveWeather(false);
    }
  }, [mode, liveSnapshot.status, loadLiveWeather]);

  // Derived synchronized evaluations
  const baselineEvaluations = useMemo(
    () => evaluateAllZones(RISK_ZONES, BASELINE_SIMULATION_PARAMS),
    []
  );

  const activeEvaluations = useMemo(
    () => evaluateAllZones(RISK_ZONES, simParams),
    [simParams]
  );

  const selectedZone = useMemo(
    () => RISK_ZONES.find((z) => z.id === selectedZoneId) ?? RISK_ZONES[0],
    [selectedZoneId]
  );

  const selectedEval = useMemo(
    () =>
      activeEvaluations.find((e) => e.zoneId === selectedZone.id) ??
      activeEvaluations[0],
    [activeEvaluations, selectedZone.id]
  );

  const isScenarioModified =
    simParams.additionalRainfallMm > 0 ||
    simParams.temperatureDeltaC > 0 ||
    simParams.drySpellDaysDelta > 0;

  const commandSummary = useMemo(
    () =>
      computeCommandSummary(
        RISK_ZONES,
        activeEvaluations,
        CRITICAL_INFRASTRUCTURE,
        SETTLEMENTS,
        TRANSPORT_CORRIDORS,
        mode === 'live' && liveSnapshot.observationTime
          ? `Obs: ${liveSnapshot.observationTime}`
          : DEMO_REGION_META.baselineDisplayTime
      ),
    [activeEvaluations, mode, liveSnapshot.observationTime]
  );

  const chainReaction = useMemo(
    () =>
      buildChainReaction(
        selectedZone,
        selectedEval,
        CRITICAL_INFRASTRUCTURE,
        SETTLEMENTS,
        TRANSPORT_CORRIDORS
      ),
    [selectedZone, selectedEval]
  );

  const priorityQueue = useMemo(
    () =>
      computePriorityQueue(
        RISK_ZONES,
        activeEvaluations,
        CRITICAL_INFRASTRUCTURE,
        SETTLEMENTS,
        TRANSPORT_CORRIDORS,
        acknowledgedZoneIds,
        advisoryZoneIds
      ),
    [activeEvaluations, acknowledgedZoneIds, advisoryZoneIds]
  );

  // Synchronized Routes & Shelters graph evaluations
  const corridorEvaluations = useMemo(
    () => evaluateCorridors(RISK_ZONES, activeEvaluations, routesSimState),
    [activeEvaluations, routesSimState]
  );

  const settlementEvaluations = useMemo(
    () => evaluateSettlements(corridorEvaluations, routesSimState),
    [corridorEvaluations, routesSimState]
  );

  const selectedRouteSettlement = useMemo(
    () =>
      settlementEvaluations.find(
        (s) => s.settlementId === routesSimState.selectedSettlementId
      ) ?? settlementEvaluations[0],
    [settlementEvaluations, routesSimState.selectedSettlementId]
  );

  const shelterEvaluations = useMemo(
    () =>
      evaluateShelters(
        corridorEvaluations,
        selectedRouteSettlement.nodeId,
        routesSimState
      ),
    [corridorEvaluations, selectedRouteSettlement.nodeId, routesSimState]
  );

  const hospitalEvaluations = useMemo(
    () =>
      evaluateHospitals(
        RISK_ZONES,
        corridorEvaluations,
        selectedRouteSettlement.nodeId,
        routesSimState
      ),
    [corridorEvaluations, selectedRouteSettlement.nodeId, routesSimState]
  );

  const safeRouteRecommendation = useMemo(
    () =>
      computeSafeRouteRecommendation(
        selectedRouteSettlement,
        shelterEvaluations,
        hospitalEvaluations,
        corridorEvaluations
      ),
    [
      selectedRouteSettlement,
      shelterEvaluations,
      hospitalEvaluations,
      corridorEvaluations,
    ]
  );

  const routesSummary = useMemo(
    () =>
      computeRoutesOperationalSummary(
        corridorEvaluations,
        settlementEvaluations,
        shelterEvaluations,
        hospitalEvaluations
      ),
    [
      corridorEvaluations,
      settlementEvaluations,
      shelterEvaluations,
      hospitalEvaluations,
    ]
  );

  const scenarioComparison = useMemo(
    () =>
      compareBaselineToScenario(
        RISK_ZONES,
        baselineEvaluations,
        activeEvaluations,
        CRITICAL_INFRASTRUCTURE,
        SETTLEMENTS,
        TRANSPORT_CORRIDORS
      ),
    [baselineEvaluations, activeEvaluations]
  );

  const handleToggleLayer = (layer: MapLayerId) => {
    setActiveLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  const handleChangeParams = (next: SimulationParams) => {
    setSimParams(next);
    const matchingPreset = SCENARIO_PRESETS.find(
      (p) =>
        p.params.additionalRainfallMm === next.additionalRainfallMm &&
        p.params.temperatureDeltaC === next.temperatureDeltaC &&
        p.params.drySpellDaysDelta === next.drySpellDaysDelta
    );
    setActivePresetId(matchingPreset ? matchingPreset.id : 'custom');
  };

  const handleApplyPreset = (preset: ScenarioPreset) => {
    setSimParams({ ...preset.params });
    setActivePresetId(preset.id);
    setActivityLog((prev) => [
      {
        id: `log-sc-${Date.now()}`,
        action: `FutureScope preset applied: ${preset.label}`,
        zoneId: null,
        zoneName: 'All Zones (Z-01 to Z-06)',
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode: 'simulation',
        status: 'LOGGED',
        note: `Rainfall +${preset.params.additionalRainfallMm}mm · Temp +${preset.params.temperatureDeltaC}°C · Dry +${preset.params.drySpellDaysDelta}d`,
      },
      ...prev,
    ]);
  };

  const handleResetScenario = () => {
    setSimParams({ ...BASELINE_SIMULATION_PARAMS });
    setActivePresetId('baseline');
  };

  const handleResetWorkspace = () => {
    setActiveNav('overview');
    setMode('simulation');
    setSelectedZoneId(RISK_ZONES[0].id);
    setActiveLayers(DEFAULT_LAYERS);
    setActiveHighlight('none');
    setSimParams({ ...BASELINE_SIMULATION_PARAMS });
    setActivePresetId('baseline');
    setAcknowledgedZoneIds([]);
    setAdvisoryZoneIds([]);
    setRoutesSimState({
      ...INITIAL_ROUTES_SIMULATION_STATE,
      corridorStatusOverrides: {},
      activeDiversionIds: [],
      shelterOccupancies: {
        ...INITIAL_ROUTES_SIMULATION_STATE.shelterOccupancies,
      },
      hospitalBedOverrides: {},
    });
    setResourcesSimState(createInitialResourcesState());
    setPlaybookSimState(createInitialPlaybookState());
    setInternalSafetyVerifications(createInitialInternalSafetyVerifications());
    setPendingScrollSelector(null);
    setActivityLog([
      {
        id: `log-reset-${Date.now()}`,
        action: 'Demonstration workspace restored to baseline dataset',
        zoneId: null,
        zoneName: 'All Zones (Z-01 to Z-06)',
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode: 'simulation',
        status: 'RESET',
        note: 'All simulated overrides, route clearances, shelter updates, unit dispatches, utility flags, stock levels, playbooks, and logs were restored.',
      },
      ...INITIAL_ACTIVITY_LOG,
    ]);
    onResetWorkspace?.();
    setResetNotice(true);
    window.setTimeout(() => setResetNotice(false), 2600);
  };

  // Routes & Shelters connected handlers with single timestamped DEMO/SIM log entries
  const handleSelectRouteSettlement = (settlementId: string) => {
    setRoutesSimState((prev) => ({ ...prev, selectedSettlementId: settlementId }));
    const meta = ROUTE_SETTLEMENTS.find((s) => s.id === settlementId);
    if (meta) {
      setActivityLog((prev) => [
        {
          id: `log-route-sel-${Date.now()}`,
          action: `ROUTE RECOMMENDATION UPDATED — ${meta.name}`,
          zoneId: meta.zoneId,
          zoneName: `${meta.zoneCode} · ${meta.name}`,
          actorRole: roleTitle,
          actorName: userName,
          timestamp: formatUtcTime(),
          mode: 'simulation',
          status: 'SIMULATED',
          note: 'Evacuation shelter, route, and hospital recommendations recalculated from active road graph.',
        },
        ...prev,
      ]);
    }
  };

  const handleSetCorridorStatus = (
    corridor: CorridorEvaluation,
    status: CorridorStatus
  ) => {
    setRoutesSimState((prev) => ({
      ...prev,
      corridorStatusOverrides: {
        ...prev.corridorStatusOverrides,
        [corridor.id]: status,
      },
      activeDiversionIds:
        status === 'open'
          ? prev.activeDiversionIds.filter((id) => id !== corridor.id)
          : prev.activeDiversionIds,
    }));
    const verb =
      status === 'open' ? 'CLEARED' : status.toUpperCase();
    setActivityLog((prev) => [
      {
        id: `log-cor-${Date.now()}`,
        action: `ROAD STATUS SIMULATED AS ${verb} — ${corridor.name}`,
        zoneId: corridor.hazardZoneId,
        zoneName: `${corridor.hazardZoneCode} · ${corridor.hazardZoneName}`,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode: 'simulation',
        status: 'SIMULATED',
        note: `Corridor ${corridor.code} updated to ${status.toUpperCase()} in demo state. Shelter & hospital accessibility recalculated.`,
      },
      ...prev,
    ]);
  };

  const handleActivateDiversion = (corridor: CorridorEvaluation) => {
    setRoutesSimState((prev) => ({
      ...prev,
      activeDiversionIds: prev.activeDiversionIds.includes(corridor.id)
        ? prev.activeDiversionIds
        : [...prev.activeDiversionIds, corridor.id],
      selectedCorridorId: corridor.id,
    }));
    setActivityLog((prev) => [
      {
        id: `log-div-${Date.now()}`,
        action: `DIVERSION ACTIVATED — ${corridor.name}`,
        zoneId: corridor.hazardZoneId,
        zoneName: `${corridor.hazardZoneCode} · ${corridor.name}`,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode: 'simulation',
        status: 'SIMULATED',
        note: corridor.recommendedDiversion
          ? `${corridor.recommendedDiversion.label} (+${corridor.recommendedDiversion.additionalDistanceKm} km / +${corridor.recommendedDiversion.additionalTimeMin} min). Demo mode only — no public alert sent.`
          : 'Simulated diversion flag recorded.',
      },
      ...prev,
    ]);
  };

  const handleAdjustShelterOccupancy = (
    shelter: ShelterEvaluation,
    delta: number
  ) => {
    const nextOcc = Math.max(0, Math.min(shelter.maxCapacity, shelter.occupancy + delta));
    if (nextOcc === shelter.occupancy) return;
    setRoutesSimState((prev) => ({
      ...prev,
      shelterOccupancies: {
        ...prev.shelterOccupancies,
        [shelter.id]: nextOcc,
      },
    }));
    const isNowFull = nextOcc >= shelter.maxCapacity;
    setActivityLog((prev) => [
      {
        id: `log-sh-${Date.now()}`,
        action: isNowFull
          ? `SHELTER MARKED FULL — ${shelter.name}`
          : `SHELTER CAPACITY UPDATED — ${shelter.name}`,
        zoneId: shelter.zoneId,
        zoneName: shelter.location,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode: 'simulation',
        status: 'SIMULATED',
        note: `Simulated occupancy changed from ${shelter.occupancy} to ${nextOcc} / ${shelter.maxCapacity}.`,
      },
      ...prev,
    ]);
  };

  const handleMarkShelterFull = (shelter: ShelterEvaluation) => {
    setRoutesSimState((prev) => ({
      ...prev,
      shelterOccupancies: {
        ...prev.shelterOccupancies,
        [shelter.id]: shelter.maxCapacity,
      },
    }));
    setActivityLog((prev) => [
      {
        id: `log-sh-full-${Date.now()}`,
        action: `SHELTER MARKED FULL — ${shelter.name}`,
        zoneId: shelter.zoneId,
        zoneName: shelter.location,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode: 'simulation',
        status: 'SIMULATED',
        note: `Occupancy set to ${shelter.maxCapacity} / ${shelter.maxCapacity}. Removed from available route recommendations.`,
      },
      ...prev,
    ]);
  };

  const handleAdjustHospitalBeds = (
    hospital: HospitalEvaluation,
    type: 'trauma' | 'general',
    delta: number
  ) => {
    const nextTrauma =
      type === 'trauma'
        ? Math.max(0, Math.min(hospital.traumaBeds.total, hospital.traumaBeds.free + delta))
        : hospital.traumaBeds.free;
    const nextGeneral =
      type === 'general'
        ? Math.max(0, Math.min(hospital.generalBeds.total, hospital.generalBeds.free + delta))
        : hospital.generalBeds.free;

    setRoutesSimState((prev) => ({
      ...prev,
      hospitalBedOverrides: {
        ...prev.hospitalBedOverrides,
        [hospital.id]: { traumaFree: nextTrauma, generalFree: nextGeneral },
      },
    }));
    setActivityLog((prev) => [
      {
        id: `log-hosp-${Date.now()}`,
        action: `HOSPITAL CAPACITY UPDATED — ${hospital.name}`,
        zoneId: hospital.zoneId,
        zoneName: `${hospital.zoneCode} · ${hospital.zoneName}`,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode: 'simulation',
        status: 'SIMULATED',
        note:
          type === 'trauma'
            ? `Emergency/Trauma beds updated to ${nextTrauma}/${hospital.traumaBeds.total} free.`
            : `General beds updated to ${nextGeneral}/${hospital.generalBeds.total} free.`,
      },
      ...prev,
    ]);
  };

  const handleLogPreventiveAction = (item: PriorityQueueItem, note: string) => {
    setAcknowledgedZoneIds((prev) =>
      prev.includes(item.zoneId) ? prev : [...prev, item.zoneId]
    );
    setActivityLog((prev) => [
      {
        id: `log-ack-${Date.now()}`,
        action: `Preventive action acknowledged (${item.priority})`,
        zoneId: item.zoneId,
        zoneName: item.zoneName,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode,
        status: 'ACKNOWLEDGED',
        note: note || item.recommendations[0]?.text,
      },
      ...prev,
    ]);
  };

  const handleSendSimulatedAdvisory = (
    item: PriorityQueueItem,
    message: string
  ) => {
    setAdvisoryZoneIds((prev) =>
      prev.includes(item.zoneId) ? prev : [...prev, item.zoneId]
    );
    setActivityLog((prev) => [
      {
        id: `log-adv-${Date.now()}`,
        action: `Simulated advisory recorded (${item.priority}) — NOT dispatched`,
        zoneId: item.zoneId,
        zoneName: item.zoneName,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode,
        status: 'SIMULATED',
        note: message,
      },
      ...prev,
    ]);
  };

  // Resources & Dispatch connected handlers (each emits 1 timestamped DEMO/SIM log entry)
  const handleDispatchUnit = (
    unit: ResponseUnit,
    zoneId: string,
    assignment: string,
    etaMinutes: number
  ) => {
    setResourcesSimState((prev) =>
      applyDispatchUnit(prev, unit.id, zoneId, assignment, etaMinutes)
    );
    const zone = RISK_ZONES.find((z) => z.id === zoneId);
    setActivityLog((prev) => [
      {
        id: `log-disp-${Date.now()}`,
        action: `UNIT DISPATCHED (SIM) — ${unit.name}`,
        zoneId,
        zoneName: zone ? `${zone.code} · ${zone.name}` : zoneId,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode: 'simulation',
        status: 'SIMULATED',
        note: `Assigned "${assignment}" · Status: EN ROUTE · Est. ETA ${etaMinutes} min.`,
      },
      ...prev,
    ]);
  };

  const handleMarkUnitOnSite = (unit: ResponseUnit) => {
    setResourcesSimState((prev) => applyMarkUnitOnSite(prev, unit.id));
    const zone = unit.assignedZoneId
      ? RISK_ZONES.find((z) => z.id === unit.assignedZoneId)
      : null;
    setActivityLog((prev) => [
      {
        id: `log-onsite-${Date.now()}`,
        action: `UNIT ON SITE — ${unit.name}`,
        zoneId: unit.assignedZoneId,
        zoneName: zone ? `${zone.code} · ${zone.name}` : 'Assigned Field Sector',
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode: 'simulation',
        status: 'SIMULATED',
        note: `Confirmed on-site arrival for "${unit.assignedAssignment ?? 'active incident'}".`,
      },
      ...prev,
    ]);
  };

  const handleRecallUnit = (unit: ResponseUnit) => {
    setResourcesSimState((prev) => applyRecallUnit(prev, unit.id));
    const zone = unit.assignedZoneId
      ? RISK_ZONES.find((z) => z.id === unit.assignedZoneId)
      : null;
    setActivityLog((prev) => [
      {
        id: `log-recall-${Date.now()}`,
        action: `UNIT RECALLED TO BASE — ${unit.name}`,
        zoneId: unit.assignedZoneId,
        zoneName: zone ? `${zone.code} · ${zone.name}` : unit.baseLocation,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode: 'simulation',
        status: 'SIMULATED',
        note: `Assignment cleared. Unit returned to AVAILABLE status.`,
      },
      ...prev,
    ]);
  };

  const handleAssignUtilityCrew = (
    utility: UtilityAsset,
    crewLabel: string,
    crewUnitId: string | null
  ) => {
    const ts = formatUtcTime();
    setResourcesSimState((prev) =>
      applyAssignUtilityCrew(prev, utility.id, crewLabel, crewUnitId, ts)
    );
    const zone = RISK_ZONES.find((z) => z.id === utility.zoneId);
    setActivityLog((prev) => [
      {
        id: `log-util-crew-${Date.now()}`,
        action: `UTILITY CREW FLAGGED — ${utility.name}`,
        zoneId: utility.zoneId,
        zoneName: zone ? `${zone.code} · ${zone.name}` : utility.zoneId,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: ts,
        mode: 'simulation',
        status: 'SIMULATED',
        note: `Assigned ${crewLabel}. Asset remains ${utility.status.toUpperCase()} pending verification.`,
      },
      ...prev,
    ]);
  };

  const handleUpdateUtilityStatus = (
    utility: UtilityAsset,
    nextStatus: UtilityStatus
  ) => {
    const ts = formatUtcTime();
    setResourcesSimState((prev) =>
      applyUpdateUtilityStatus(prev, utility.id, nextStatus, ts)
    );
    const zone = RISK_ZONES.find((z) => z.id === utility.zoneId);
    setActivityLog((prev) => [
      {
        id: `log-util-st-${Date.now()}`,
        action: `UTILITY STATUS UPDATED — ${utility.name}`,
        zoneId: utility.zoneId,
        zoneName: zone ? `${zone.code} · ${zone.name}` : utility.zoneId,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: ts,
        mode: 'simulation',
        status: 'SIMULATED',
        note: `Simulated asset status changed from ${utility.status.toUpperCase()} to ${nextStatus.toUpperCase()}.`,
      },
      ...prev,
    ]);
  };

  const formatResourceActionPrefix = (category: InventoryCategory): string => {
    switch (category) {
      case 'water':
        return 'WATER';
      case 'food':
        return 'FOOD';
      case 'first_aid':
        return 'FIRST-AID KITS';
      case 'fuel':
        return 'GENERATOR FUEL';
    }
  };

  const formatShortUnit = (unit: string): string =>
    unit === 'Litres' ? 'L' : unit.toUpperCase();

  const handleCreateSupplyDispatch = (
    item: SupplyInventoryItem,
    destinationId: string,
    quantity: number
  ) => {
    const ts = formatUtcTime();
    const dest = SUPPLY_DISPATCH_DESTINATIONS.find((d) => d.id === destinationId);
    const dispatchId = `disp-${Date.now()}`;
    setResourcesSimState((prev) =>
      applyCreateSupplyDispatch(prev, {
        itemId: item.id,
        destinationId,
        quantity,
        dispatchId,
        timestamp: ts,
      })
    );
    const prefix = formatResourceActionPrefix(item.category);
    const unitTag = formatShortUnit(item.unit);
    const destLabel = (dest?.shortLabel ?? dest?.name ?? destinationId).toUpperCase();
    setActivityLog((prev) => [
      {
        id: `log-sdisp-${Date.now()}`,
        action: `${prefix} DISPATCHED — ${quantity.toLocaleString()} ${unitTag} → ${destLabel}`,
        zoneId: dest?.type === 'zone' ? dest.id : null,
        zoneName: dest?.name ?? destinationId,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: ts,
        mode: 'simulation',
        status: 'SIMULATED',
        note: `Moved to ASSIGNED / IN TRANSIT. Destination stock updates when marked delivered.`,
      },
      ...prev,
    ]);
  };

  const handleCompleteSupplyDelivery = (record: SupplyDispatchRecord) => {
    const ts = formatUtcTime();
    const dest = SUPPLY_DISPATCH_DESTINATIONS.find(
      (d) => d.id === record.destinationId
    );
    setResourcesSimState((prev) =>
      applyCompleteSupplyDelivery(prev, record.id, ts)
    );
    const prefix = formatResourceActionPrefix(record.category);
    const unitTag = formatShortUnit(record.unit);
    const destLabel = (
      dest?.shortLabel ??
      record.destinationName
    ).toUpperCase();
    setActivityLog((prev) => [
      {
        id: `log-sdel-${Date.now()}`,
        action: `${prefix} DELIVERY COMPLETED — ${record.quantity.toLocaleString()} ${unitTag} → ${destLabel}`,
        zoneId: record.destinationType === 'zone' ? record.destinationId : null,
        zoneName: record.destinationName,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: ts,
        mode: 'simulation',
        status: 'SIMULATED',
        note: `Reserved stock released and added to ${record.destinationName} ${prefix.toLowerCase()} reserve.`,
      },
      ...prev,
    ]);
  };

  const handleRestockInventory = (
    itemId: string,
    itemName: string,
    amount: number,
    unit: string
  ) => {
    setResourcesSimState((prev) =>
      applyRestockInventory(prev, itemId, amount)
    );
    const unitTag = formatShortUnit(unit);
    setActivityLog((prev) => [
      {
        id: `log-stock-${Date.now()}`,
        action: `${itemName.toUpperCase()} RESTOCKED — +${amount.toLocaleString()} ${unitTag}`,
        zoneId: null,
        zoneName: 'Central Logistics Depot',
        actorRole: roleTitle,
        actorName: userName,
        timestamp: formatUtcTime(),
        mode: 'simulation',
        status: 'SIMULATED',
        note: `Added +${amount.toLocaleString()} ${unit} to simulated reserve inventory.`,
      },
      ...prev,
    ]);
  };

  // Emergency Playbook derived evaluations (synced live with FutureScope)
  const evaluatedPlaybooks = useMemo(
    () =>
      evaluatePlaybooks(
        activeEvaluations,
        simParams,
        activePresetId,
        playbookSimState
      ),
    [activeEvaluations, simParams, activePresetId, playbookSimState]
  );

  const playbookSummary = useMemo(
    () => computePlaybookSummary(evaluatedPlaybooks),
    [evaluatedPlaybooks]
  );

  // Emergency Playbook handlers (exactly 1 Activity Log entry per meaningful action)
  const handleSelectPlaybook = (id: PlaybookId) => {
    setPlaybookSimState((prev) => ({ ...prev, selectedPlaybookId: id }));
  };

  const handleToggleSopTask = (
    playbook: EvaluatedPlaybook,
    task: PlaybookTaskDefinition
  ) => {
    const ts = formatUtcTime();
    const wasCompleted = Boolean(
      playbookSimState.taskStates[task.id]?.completed
    );
    setPlaybookSimState((prev) =>
      applyToggleSopTask(prev, task.id, 'DEMO ANALYST', ts)
    );
    const zoneId = task.relatedZoneId ?? playbook.zoneIds[0] ?? null;
    const zone = RISK_ZONES.find((z) => z.id === zoneId);
    setActivityLog((prev) => [
      {
        id: `log-sop-task-${Date.now()}`,
        action: wasCompleted
          ? `TASK REOPENED — ${task.title}`
          : `TASK DONE — ${task.title}`,
        zoneId,
        zoneName: zone ? `${zone.code} · ${zone.name}` : playbook.zoneLabel,
        actorRole: roleTitle,
        actorName: 'DEMO ANALYST',
        timestamp: ts,
        mode: 'simulation',
        status: 'SIMULATED',
        note: `${playbook.shortName} · Phase ${task.phaseNumber} (${task.departmentLabel})`,
      },
      ...prev,
    ]);
  };

  const handleActivatePlaybook = (playbook: EvaluatedPlaybook) => {
    const ts = formatUtcTime();
    setPlaybookSimState((prev) => applyActivatePlaybook(prev, playbook.id, ts));
    const zoneId = playbook.zoneIds[0] ?? null;
    const zone = RISK_ZONES.find((z) => z.id === zoneId);
    setActivityLog((prev) => [
      {
        id: `log-sop-act-${Date.now()}`,
        action: `PLAYBOOK STARTED — ${playbook.name}`,
        zoneId,
        zoneName: zone ? `${zone.code} · ${zone.name}` : playbook.zoneLabel,
        actorRole: roleTitle,
        actorName: 'DEMO ANALYST',
        timestamp: ts,
        mode: 'simulation',
        status: 'SIMULATED',
        note: `${playbook.totalCount} checklist tasks ready.`,
      },
      ...prev,
    ]);
  };

  const handleDeactivatePlaybook = (playbook: EvaluatedPlaybook) => {
    const ts = formatUtcTime();
    setPlaybookSimState((prev) => applyDeactivatePlaybook(prev, playbook.id));
    const zoneId = playbook.zoneIds[0] ?? null;
    const zone = RISK_ZONES.find((z) => z.id === zoneId);
    setActivityLog((prev) => [
      {
        id: `log-sop-deact-${Date.now()}`,
        action: `PLAYBOOK ON STANDBY — ${playbook.name}`,
        zoneId,
        zoneName: zone ? `${zone.code} · ${zone.name}` : playbook.zoneLabel,
        actorRole: roleTitle,
        actorName: 'DEMO ANALYST',
        timestamp: ts,
        mode: 'simulation',
        status: 'SIMULATED',
        note: `Moved to standby. Completed tasks are saved.`,
      },
      ...prev,
    ]);
  };

  const handleClosePlaybook = (playbook: EvaluatedPlaybook) => {
    const ts = formatUtcTime();
    setPlaybookSimState((prev) => applyClosePlaybook(prev, playbook.id, ts));
    const zoneId = playbook.zoneIds[0] ?? null;
    const zone = RISK_ZONES.find((z) => z.id === zoneId);
    setActivityLog((prev) => [
      {
        id: `log-sop-close-${Date.now()}`,
        action: `PLAYBOOK CLOSED — ${playbook.name}`,
        zoneId,
        zoneName: zone ? `${zone.code} · ${zone.name}` : playbook.zoneLabel,
        actorRole: roleTitle,
        actorName: 'DEMO ANALYST',
        timestamp: ts,
        mode: 'simulation',
        status: 'SIMULATED',
        note: `All ${playbook.totalCount} tasks completed.`,
      },
      ...prev,
    ]);
  };

  const handleGenerateEmergencyReport = useCallback(() => {
    const reportData = buildEmergencyReportData({
      regionName: DEMO_REGION_META.name,
      commandSummary,
      mode,
      isDemoMode,
      liveSnapshot,
      zones: RISK_ZONES,
      corridors: corridorEvaluations,
      settlements: settlementEvaluations,
      shelters: shelterEvaluations,
      hospitals: hospitalEvaluations,
      resourcesState: resourcesSimState,
      safetyVerifications: internalSafetyVerifications,
    });

    downloadEmergencyReportPdf(reportData);

    const ts = formatUtcTime(reportData.generatedAt);
    setActivityLog((prev) => [
      {
        id: `log-report-${Date.now()}`,
        action: `EMERGENCY REPORT EXPORTED — ${reportData.dataMode}`,
        zoneId: null,
        zoneName: DEMO_REGION_META.name,
        actorRole: roleTitle,
        actorName: userName,
        timestamp: ts,
        mode,
        status: reportData.dataMode === 'LIVE' ? 'LOGGED' : 'SIMULATED',
        note: `Downloaded ${reportData.filename} (${reportData.blockedRoutes.length} blocked/at-risk routes, ${reportData.activeDispatches.length} en-route dispatches).`,
      },
      ...prev,
    ]);

    setReportNotice(reportData.filename);
    window.setTimeout(() => {
      setReportNotice((current) =>
        current === reportData.filename ? null : current
      );
    }, 3200);
  }, [
    commandSummary,
    corridorEvaluations,
    hospitalEvaluations,
    internalSafetyVerifications,
    isDemoMode,
    liveSnapshot,
    mode,
    resourcesSimState,
    roleTitle,
    settlementEvaluations,
    shelterEvaluations,
    userName,
  ]);

  const handleCrossTabShortcut = (shortcut: CrossTabShortcut) => {
    if (shortcut.zoneId) {
      setSelectedZoneId(shortcut.zoneId);
    }
    switch (shortcut.target) {
      case 'overview':
        setPendingScrollSelector(null);
        setActiveNav('overview');
        break;
      case 'routes-corridors':
        setPendingScrollSelector(
          '[aria-label="Blocked Routes and Safe Diversions"]'
        );
        setActiveNav('routes');
        break;
      case 'routes-shelters':
        setPendingScrollSelector(
          '[aria-label="Evacuation Shelters and Live Capacity"]'
        );
        setActiveNav('routes');
        break;
      case 'resources-fleet':
        setPendingScrollSelector(
          '[aria-label="Fleet and response unit dispatch"]'
        );
        setActiveNav('resources');
        break;
      case 'resources-inventory':
        setPendingScrollSelector(
          '[aria-label="Essential relief and water stock"]'
        );
        setActiveNav('resources');
        break;
      case 'resources-utilities':
        setPendingScrollSelector(
          '[aria-label="Utility and communications status board"]'
        );
        setActiveNav('resources');
        break;
    }
  };

  return (
    <div className="min-h-screen bg-[#071713] text-[#E8EEE8] flex flex-col overflow-x-hidden">
      {/* Header */}
      <CommandHeader
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        organisationName={organisationName}
        userName={userName}
        roleTitle={roleTitle}
        mode={mode}
        isDemoMode={isDemoMode}
        priorityAlerts={priorityQueue}
        onSelectZoneFromAlert={(id) => setSelectedZoneId(id)}
        onResetDemo={handleResetWorkspace}
        onSignOut={onSignOut}
        onHome={onHome}
      />

      {/* Persistent Demo / Mode Transparency Ribbon */}
      <div className="bg-[#061310] border-b border-[rgba(164,185,154,0.14)] px-5 lg:px-7 py-2.5">
        <div className="max-w-[1920px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12.5px]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#A4B99A]">
            {isDemoMode ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] font-medium text-[#e6c976] uppercase tracking-[0.08em]">
                <Shield className="w-3.5 h-3.5" />
                DEMO MODE
              </span>
            ) : (
              <span className="font-mono text-[11.5px] font-medium text-[#B7E47A] uppercase tracking-[0.08em]">
                AUTHORITY WORKSPACE
              </span>
            )}
            <span aria-hidden="true" className="text-[#315C43]">
              ·
            </span>
            <span>
              {mode === 'live'
                ? 'Live atmospheric feed via Open-Meteo paired with clearly labeled synthetic terrain & asset layers.'
                : 'Preconfigured fictional Himalayan basin dataset — simulated demonstration estimates, not official warnings.'}
            </span>
          </div>

          {isDemoMode && (
            <button
              type="button"
              onClick={handleResetWorkspace}
              className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[#A4B99A] hover:text-[#B7E47A] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Workspace</span>
            </button>
          )}
        </div>
      </div>

      {/* Division 1: Dashboard Overview Top Command Strip */}
      {activeNav === 'overview' && (
        <TopCommandStrip
          summary={commandSummary}
          mode={mode}
          activeHighlight={activeHighlight}
          onChangeMode={setMode}
          onHighlight={setActiveHighlight}
          onGenerateReport={handleGenerateEmergencyReport}
          isScenarioModified={isScenarioModified}
        />
      )}

      {/* Live Mode Open-Meteo Status Banner */}
      {mode === 'live' && (
        <div className="bg-[#0a1d18] border-b border-[rgba(86,158,107,0.28)] px-5 lg:px-7 py-3.5">
          <div className="max-w-[1920px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.1em]">
                <span className="text-[#9ce0b0]">Open-Meteo Public API</span>
                <span aria-hidden="true" className="text-[#315C43]">
                  ·
                </span>
                <span className="text-[#82958A]">
                  {liveSnapshot.status === 'loading'
                    ? 'Fetching current observations...'
                    : liveSnapshot.status === 'ready'
                      ? `Observed ${liveSnapshot.observationTime}`
                      : liveSnapshot.status === 'stale'
                        ? `Stale observation (${liveSnapshot.observationTime})`
                        : liveSnapshot.status === 'error'
                          ? 'Unavailable'
                          : 'Ready to query'}
                </span>
              </div>

              {liveSnapshot.status === 'error' ? (
                <p className="flex items-start gap-2 text-[13px] text-[#f0cdc9]">
                  <AlertCircle className="w-4 h-4 text-[#B85A52] shrink-0 mt-0.5" />
                  <span>{liveSnapshot.errorMessage}</span>
                </p>
              ) : liveSnapshot.status === 'ready' || liveSnapshot.status === 'stale' ? (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[13px] text-[#E8EEE8] tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Thermometer className="w-3.5 h-3.5 text-[#D48046]" />
                    {liveSnapshot.temperatureC ?? 'N/A'} °C
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CloudRain className="w-3.5 h-3.5 text-[#7BB8E0]" />
                    {liveSnapshot.precipitationMm ?? 'N/A'} mm precip
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Wind className="w-3.5 h-3.5 text-[#A4B99A]" />
                    {liveSnapshot.windSpeedKmh ?? 'N/A'} km/h wind
                  </span>
                  <span className="text-[#82958A]">
                    RH: {liveSnapshot.relativeHumidityPct ?? 'N/A'}%
                  </span>
                </div>
              ) : null}

              <p className="text-[12px] text-[#82958A]">
                Unavailable from Open-Meteo (kept synthetic/unpopulated):{' '}
                {liveSnapshot.unavailableVariables.slice(0, 2).join(' · ')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadLiveWeather(true)}
              disabled={liveSnapshot.status === 'loading'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#569E6B]/45 bg-[#102820] text-[12px] font-mono text-[#9ce0b0] hover:border-[#9ce0b0]/70 disabled:opacity-55 cursor-pointer shrink-0 self-start lg:self-auto"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  liveSnapshot.status === 'loading' ? 'animate-spin' : ''
                }`}
              />
              <span>Refresh Live Feed</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1920px] w-full mx-auto px-5 lg:px-7 py-6 lg:py-7 space-y-6 lg:space-y-8">
        {/* OVERVIEW — ALL 5 PRIMARY DIVISIONS */}
        {activeNav === 'overview' && (
          <>
            {/* Divisions 2 & 3: GIS Map (~60%) beside ChainReaction (~40%) */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
              <div className="xl:col-span-7 flex flex-col min-w-0">
                <GISMap
                  zones={RISK_ZONES}
                  evaluations={activeEvaluations}
                  infrastructure={CRITICAL_INFRASTRUCTURE}
                  settlements={SETTLEMENTS}
                  corridors={TRANSPORT_CORRIDORS}
                  selectedZoneId={selectedZone.id}
                  activeLayers={activeLayers}
                  activeHighlight={activeHighlight}
                  mode={mode}
                  liveSnapshot={liveSnapshot}
                  onToggleLayer={handleToggleLayer}
                  onSelectZone={setSelectedZoneId}
                />
              </div>

              <div className="xl:col-span-5 flex flex-col min-w-0">
                <ChainReactionPanel pathway={chainReaction} mode={mode} />
              </div>
            </div>

            {/* Division 4: FutureScope — What If? */}
            <ScenarioSimulator
              params={simParams}
              activePresetId={activePresetId}
              selectedZone={selectedZone}
              comparison={scenarioComparison}
              onChangeParams={handleChangeParams}
              onApplyPreset={handleApplyPreset}
              onReset={handleResetScenario}
              isLiveMode={mode === 'live'}
            />

            {/* Division 5: ActionPulse — Priority Response & Activity Log */}
            <ActionPulsePanel
              priorityQueue={priorityQueue}
              selectedZoneId={selectedZone.id}
              activityLog={activityLog}
              mode={mode}
              onSelectZone={setSelectedZoneId}
              onLogPreventiveAction={handleLogPreventiveAction}
              onSendSimulatedAdvisory={handleSendSimulatedAdvisory}
            />
          </>
        )}

        {/* TAB 2: ROUTES & SHELTERS */}
        {activeNav === 'routes' && (
          <RoutesSheltersView
            zones={RISK_ZONES}
            zoneEvaluations={activeEvaluations}
            corridors={corridorEvaluations}
            settlements={settlementEvaluations}
            shelters={shelterEvaluations}
            hospitals={hospitalEvaluations}
            safeRoute={safeRouteRecommendation}
            summary={routesSummary}
            selectedSettlementId={routesSimState.selectedSettlementId}
            selectedCorridorId={routesSimState.selectedCorridorId}
            activityLog={activityLog}
            mode={mode}
            onSelectSettlement={handleSelectRouteSettlement}
            onSelectCorridor={(id) =>
              setRoutesSimState((prev) => ({ ...prev, selectedCorridorId: id }))
            }
            onSetCorridorStatus={handleSetCorridorStatus}
            onActivateDiversion={handleActivateDiversion}
            onAdjustShelterOccupancy={handleAdjustShelterOccupancy}
            onMarkShelterFull={handleMarkShelterFull}
            onAdjustHospitalBeds={handleAdjustHospitalBeds}
            onInspectHazardZone={(zoneId) => {
              setSelectedZoneId(zoneId);
              setActiveNav('overview');
            }}
            shelterWater={resourcesSimState.shelterWater}
            destinationSupplies={resourcesSimState.destinationSupplies}
          />
        )}

        {/* TAB 3: RESOURCES & DISPATCH */}
        {activeNav === 'resources' && (
          <ResourcesDispatchView
            zones={RISK_ZONES}
            state={resourcesSimState}
            activityLog={activityLog}
            mode={mode}
            onDispatchUnit={handleDispatchUnit}
            onMarkUnitOnSite={handleMarkUnitOnSite}
            onRecallUnit={handleRecallUnit}
            onAssignUtilityCrew={handleAssignUtilityCrew}
            onUpdateUtilityStatus={handleUpdateUtilityStatus}
            onCreateSupplyDispatch={handleCreateSupplyDispatch}
            onCompleteSupplyDelivery={handleCompleteSupplyDelivery}
            onRestockInventory={handleRestockInventory}
            onInspectHazardZone={(zoneId) => {
              setSelectedZoneId(zoneId);
              setActiveNav('overview');
            }}
          />
        )}

        {/* TAB 4: EMERGENCY PLAYBOOK */}
        {activeNav === 'playbook' && (
          <EmergencyPlaybookView
            playbooks={evaluatedPlaybooks}
            summary={playbookSummary}
            state={playbookSimState}
            activityLog={activityLog}
            mode={mode}
            onSelectPlaybook={handleSelectPlaybook}
            onToggleTask={handleToggleSopTask}
            onActivatePlaybook={handleActivatePlaybook}
            onDeactivatePlaybook={handleDeactivatePlaybook}
            onClosePlaybook={handleClosePlaybook}
            onCrossTabShortcut={handleCrossTabShortcut}
          />
        )}
      </main>

      {/* Reset Toast */}
      {resetNotice && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-[60] rounded-lg bg-[#102820] border border-[#B7E47A]/55 px-4 py-3 text-[12.5px] text-[#E8EEE8] shadow-2xl flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#B7E47A]" />
          <span>Demo workspace restored to initial baseline state.</span>
        </div>
      )}

      {/* Report Export Toast */}
      {reportNotice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[60] rounded-lg bg-[#102820] border border-[#B7E47A]/55 px-4 py-3 text-[12.5px] text-[#E8EEE8] shadow-2xl flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#B7E47A]" />
          <span>PDF report saved: {reportNotice}</span>
        </div>
      )}
    </div>
  );
}
