import type { InternalSafetyVerificationRecord } from '../data/internalSafetyVerifications';
import type {
  CommandSummary,
  LiveWeatherSnapshot,
  OperatingMode,
  RiskZoneDefinition,
} from '../types/commandCentre';
import type { ResourcesSimulationState } from '../types/resourcesDispatch';
import type {
  CorridorEvaluation,
  HospitalEvaluation,
  SettlementAccessEvaluation,
  ShelterEvaluation,
} from '../types/routesShelters';

export type ReportDataMode = 'LIVE' | 'SIMULATED';

export interface EmergencyReportRouteRow {
  routeName: string;
  status: 'BLOCKED' | 'AT RISK';
  reason: string;
  safeAlternative: string;
  extraTravelTime: string;
  vehicleRestriction: string;
}

export interface EmergencyReportSettlementRow {
  villageName: string;
  estimatedPopulation: string;
  accessStatus: 'CUT OFF' | 'PARTIALLY ACCESSIBLE';
  communicationsWarning: string;
}

export interface EmergencyReportShelterRow {
  shelterName: string;
  occupancyText: string;
  isFull: boolean;
  isLowStock: boolean;
  drinkingWaterRemaining: string;
  foodPacketsRemaining: string;
  backupPowerRemaining: string;
}

export interface EmergencyReportHospitalRow {
  hospitalName: string;
  traumaBedsFree: number;
  traumaBedsTotal: number;
  isLowTrauma: boolean;
  generalBedsFree: number;
  generalBedsTotal: number;
  ambulancesReady: number;
  oxygenStatus: string;
  isLowOxygen: boolean;
  generatorFuelHours: string;
  accessAlert: string;
  isAccessRestricted: boolean;
}

export interface EmergencyReportOutageRow {
  utilityName: string;
  currentStatus: string;
  location: string;
  impact: string;
  assignedAgency: string;
}

export interface EmergencyReportVerificationRow {
  name: string;
  location: string;
  requirement: string;
  status: string;
  responsibleDepartment: string;
}

export interface EmergencyReportDispatchRow {
  unitName: string;
  assignedDepartment: string;
  destination: string;
  eta: string;
  status: 'EN ROUTE';
}

export interface EmergencyReportData {
  generatedAt: Date;
  generatedTimestampDisplay: string;
  filename: string;
  regionName: string;
  overallThreatScore: number;
  threatLevel: string;
  dataMode: ReportDataMode;
  blockedRoutes: EmergencyReportRouteRow[];
  affectedSettlements: EmergencyReportSettlementRow[];
  shelters: EmergencyReportShelterRow[];
  hospitals: EmergencyReportHospitalRow[];
  utilityOutages: EmergencyReportOutageRow[];
  pendingSafetyVerifications: EmergencyReportVerificationRow[];
  activeDispatches: EmergencyReportDispatchRow[];
}

export interface BuildEmergencyReportInput {
  generatedAt?: Date;
  regionName: string;
  commandSummary: CommandSummary;
  mode: OperatingMode;
  isDemoMode: boolean;
  liveSnapshot?: LiveWeatherSnapshot;
  zones: RiskZoneDefinition[];
  corridors: CorridorEvaluation[];
  settlements: SettlementAccessEvaluation[];
  shelters: ShelterEvaluation[];
  hospitals: HospitalEvaluation[];
  resourcesState: ResourcesSimulationState;
  safetyVerifications: InternalSafetyVerificationRecord[];
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatReportFilename(date: Date): string {
  const yyyy = date.getUTCFullYear();
  const mm = pad2(date.getUTCMonth() + 1);
  const dd = pad2(date.getUTCDate());
  const hh = pad2(date.getUTCHours());
  const min = pad2(date.getUTCMinutes());
  return `EarthPulse_Emergency_Report_${yyyy}-${mm}-${dd}_${hh}-${min}.pdf`;
}

export function formatReportTimestamp(date: Date): string {
  const yyyy = date.getUTCFullYear();
  const mm = pad2(date.getUTCMonth() + 1);
  const dd = pad2(date.getUTCDate());
  const hh = pad2(date.getUTCHours());
  const min = pad2(date.getUTCMinutes());
  return `${yyyy}-${mm}-${dd} ${hh}:${min} UTC`;
}

function extractGeneratorHours(detail: string): string {
  const match = detail.match(/~?\s*(\d+)\s*h(?:rs?|ours?)?\b/i);
  if (!match) return 'Not tracked';
  const hasApprox = detail.includes('~');
  return `${hasApprox ? '~' : ''}${match[1]} hrs`;
}

function departmentLabelFromUnit(category: string): string {
  switch (category) {
    case 'pwd':
      return 'PWD';
    case 'sar':
      return 'SDRF / Police';
    case 'medical':
      return 'Health / Ambulance';
    default:
      return 'Not tracked';
  }
}

export function resolveReportDataMode(
  isDemoMode: boolean,
  mode: OperatingMode,
  liveSnapshot?: LiveWeatherSnapshot
): ReportDataMode {
  // Data integrity rule: NEVER label demo or simulated datasets as LIVE.
  if (isDemoMode || mode === 'simulation') {
    return 'SIMULATED';
  }
  if (liveSnapshot && liveSnapshot.status === 'ready') {
    return 'LIVE';
  }
  return 'SIMULATED';
}

export function buildEmergencyReportData(
  input: BuildEmergencyReportInput
): EmergencyReportData {
  const generatedAt = input.generatedAt ?? new Date();
  const zoneById = new Map(input.zones.map((z) => [z.id, z]));
  const dataMode = resolveReportDataMode(
    input.isDemoMode,
    input.mode,
    input.liveSnapshot
  );

  // SECTION 2 — Blocked & At-Risk Routes ONLY (exclude open & non-blocked/at-risk)
  const blockedRoutes: EmergencyReportRouteRow[] = input.corridors
    .filter((c) => c.status === 'blocked' || c.status === 'at_risk')
    .map((c) => {
      const hasAlt = Boolean(c.recommendedDiversion);
      return {
        routeName: `${c.code} — ${c.name}`,
        status: c.status === 'blocked' ? 'BLOCKED' : 'AT RISK',
        reason: c.causeText || 'Data unavailable',
        safeAlternative: hasAlt
          ? c.recommendedDiversion!.label
          : 'No confirmed alternative',
        extraTravelTime: hasAlt
          ? `+${c.recommendedDiversion!.additionalTimeMin} min`
          : 'Not tracked',
        vehicleRestriction: c.vehicleSuitability || 'Not tracked',
      };
    });

  // SECTION 3 — Affected settlements ONLY (isolated OR blocked corridors impacting access)
  const affectedSettlements: EmergencyReportSettlementRow[] = input.settlements
    .filter((s) => s.isIsolated || s.blockedCorridorNames.length > 0)
    .map((s) => {
      const commsIssue = input.resourcesState.utilities.find(
        (u) =>
          u.type === 'comms' &&
          u.zoneId === s.zoneId &&
          u.status !== 'operational'
      );
      const commsWarning = commsIssue
        ? commsIssue.operationalWarning ||
          `${commsIssue.name}: ${commsIssue.status.toUpperCase()} — use VHF backup if needed.`
        : 'No active comms outage reported';

      return {
        villageName: `${s.zoneCode} — ${s.settlementName}`,
        estimatedPopulation:
          s.population > 0 ? s.population.toLocaleString('en-US') : 'Data unavailable',
        accessStatus: s.isIsolated ? 'CUT OFF' : 'PARTIALLY ACCESSIBLE',
        communicationsWarning: commsWarning,
      };
    });

  // SECTION 4 — Every active shelter with real capacity & live supply stock
  const shelters: EmergencyReportShelterRow[] = input.shelters.map((sh) => {
    const supplies = input.resourcesState.destinationSupplies[sh.id];
    const isFull =
      sh.capacityStatus === 'FULL' || sh.occupancy >= sh.maxCapacity;

    const waterText = supplies
      ? `${supplies.water.current.toLocaleString('en-US')} L`
      : 'Not tracked';
    const foodText = supplies
      ? `${supplies.food.current.toLocaleString('en-US')} packets`
      : 'Not tracked';
    const powerParts: string[] = [];
    if (sh.readiness.backupPower.detail) {
      powerParts.push(sh.readiness.backupPower.level.toUpperCase());
    }
    if (supplies) {
      powerParts.push(`${supplies.fuel.current.toLocaleString('en-US')} L fuel`);
    }
    const backupPowerRemaining =
      powerParts.length > 0 ? powerParts.join(' · ') : 'Not tracked';

    const waterLow = supplies
      ? supplies.water.dailyUsage > 0 &&
        supplies.water.current / supplies.water.dailyUsage <= 2
      : sh.readiness.drinkingWater.level === 'low' ||
        sh.readiness.drinkingWater.level === 'unavailable';
    const foodLow = supplies
      ? supplies.food.dailyUsage > 0 &&
        supplies.food.current / supplies.food.dailyUsage <= 2
      : sh.readiness.foodStock.level === 'low' ||
        sh.readiness.foodStock.level === 'unavailable';
    const powerLow =
      sh.readiness.backupPower.level === 'low' ||
      sh.readiness.backupPower.level === 'unavailable';

    return {
      shelterName: sh.name,
      occupancyText: `${sh.occupancy} / ${sh.maxCapacity} — ${sh.occupancyPct}%`,
      isFull,
      isLowStock: waterLow || foodLow || powerLow,
      drinkingWaterRemaining: waterText,
      foodPacketsRemaining: foodText,
      backupPowerRemaining,
    };
  });

  // SECTION 5 — Every hospital with real bed, ambulance, oxygen, fuel & access alerts
  const hospitals: EmergencyReportHospitalRow[] = input.hospitals.map((h) => {
    const isLowTrauma =
      h.traumaBeds.total > 0 && h.traumaBeds.free / h.traumaBeds.total <= 0.35;
    const isLowOxygen =
      h.oxygen.level === 'low' || h.oxygen.level === 'unavailable';
    const isAccessRestricted = h.accessibility !== 'Reachable';
    const accessAlert =
      h.accessWarning || h.accessGateNote || 'Data unavailable';

    return {
      hospitalName: h.name,
      traumaBedsFree: h.traumaBeds.free,
      traumaBedsTotal: h.traumaBeds.total,
      isLowTrauma,
      generalBedsFree: h.generalBeds.free,
      generalBedsTotal: h.generalBeds.total,
      ambulancesReady: h.ambulances.available,
      oxygenStatus:
        h.oxygen.level === 'available'
          ? 'Available'
          : h.oxygen.level === 'low'
            ? 'Low'
            : 'Unavailable',
      isLowOxygen,
      generatorFuelHours: extractGeneratorHours(h.generator.detail),
      accessAlert,
      isAccessRestricted,
    };
  });

  // SECTION 6A — Critical Utility Outages (exclude operational utilities)
  const utilityOutages: EmergencyReportOutageRow[] =
    input.resourcesState.utilities
      .filter((u) => u.status !== 'operational')
      .map((u) => {
        const zone = zoneById.get(u.zoneId);
        return {
          utilityName: u.name,
          currentStatus: u.status.replace('_', ' ').toUpperCase(),
          location: zone ? `${zone.code} — ${zone.name}` : u.zoneId,
          impact: u.affectedServices || u.cause || 'Data unavailable',
          assignedAgency: u.assignedCrewName || 'Unassigned',
        };
      });

  // SECTION 6B — Pending Safety Verifications ONLY (internal state, no Tab 4 UI)
  const pendingSafetyVerifications: EmergencyReportVerificationRow[] =
    input.safetyVerifications
      .filter((v) => v.status === 'PENDING')
      .map((v) => ({
        name: v.name,
        location: v.location,
        requirement: v.requirement,
        status: v.status,
        responsibleDepartment: v.responsibleDepartment,
      }));

  // SECTION 7 — Active Dispatches (EN ROUTE ONLY — exclude available & on_site)
  const activeDispatches: EmergencyReportDispatchRow[] =
    input.resourcesState.units
      .filter((u) => u.status === 'en_route')
      .map((u) => {
        const zone = u.assignedZoneId ? zoneById.get(u.assignedZoneId) : null;
        const destination =
          u.assignedAssignment ||
          (zone ? `${zone.code} — ${zone.name}` : 'Data unavailable');
        return {
          unitName: `${u.code} — ${u.name}`,
          assignedDepartment: departmentLabelFromUnit(u.category),
          destination,
          eta: u.etaMinutes != null ? `${u.etaMinutes} min` : 'Not tracked',
          status: 'EN ROUTE',
        };
      });

  return {
    generatedAt,
    generatedTimestampDisplay: formatReportTimestamp(generatedAt),
    filename: formatReportFilename(generatedAt),
    regionName: input.regionName,
    overallThreatScore: input.commandSummary.overallScore,
    threatLevel: input.commandSummary.threatLevel,
    dataMode,
    blockedRoutes,
    affectedSettlements,
    shelters,
    hospitals,
    utilityOutages,
    pendingSafetyVerifications,
    activeDispatches,
  };
}
