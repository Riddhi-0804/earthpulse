import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BASELINE_SIMULATION_PARAMS,
  CRITICAL_INFRASTRUCTURE,
  DEMO_REGION_META,
  RISK_ZONES,
  SETTLEMENTS,
  TRANSPORT_CORRIDORS,
} from '../data/commandCentreData';
import { createInitialInternalSafetyVerifications } from '../data/internalSafetyVerifications';
import { createInitialResourcesState } from '../data/resourcesDispatchData';
import { INITIAL_ROUTES_SIMULATION_STATE } from '../data/routesSheltersData';
import { createIdleLiveSnapshot } from './environmentalDataService';
import {
  buildEmergencyReportData,
  formatReportFilename,
  formatReportTimestamp,
  resolveReportDataMode,
} from './emergencyReportBuilder';
import { createEmergencyReportPdf } from './emergencyPdfGenerator';
import { applyDispatchUnit, applyMarkUnitOnSite } from './resourcesEngine';
import { computeCommandSummary, evaluateAllZones } from './riskEngine';
import {
  evaluateCorridors,
  evaluateHospitals,
  evaluateSettlements,
  evaluateShelters,
} from './routesEngine';

function buildBaselineFixture(options?: {
  mode?: 'live' | 'simulation';
  isDemoMode?: boolean;
  liveStatus?: 'idle' | 'loading' | 'ready' | 'stale' | 'error';
}) {
  const mode = options?.mode ?? 'simulation';
  const isDemoMode = options?.isDemoMode ?? true;
  const activeEvaluations = evaluateAllZones(
    RISK_ZONES,
    BASELINE_SIMULATION_PARAMS
  );
  const commandSummary = computeCommandSummary(
    RISK_ZONES,
    activeEvaluations,
    CRITICAL_INFRASTRUCTURE,
    SETTLEMENTS,
    TRANSPORT_CORRIDORS,
    DEMO_REGION_META.baselineDisplayTime
  );
  const routesState = {
    ...INITIAL_ROUTES_SIMULATION_STATE,
    corridorStatusOverrides: {},
    activeDiversionIds: [],
    shelterOccupancies: {
      ...INITIAL_ROUTES_SIMULATION_STATE.shelterOccupancies,
    },
    hospitalBedOverrides: {},
  };
  const corridors = evaluateCorridors(
    RISK_ZONES,
    activeEvaluations,
    routesState
  );
  const settlements = evaluateSettlements(corridors, routesState);
  const selectedSettlement = settlements[0];
  const shelters = evaluateShelters(
    corridors,
    selectedSettlement.nodeId,
    routesState
  );
  const hospitals = evaluateHospitals(
    RISK_ZONES,
    corridors,
    selectedSettlement.nodeId,
    routesState
  );
  const resourcesState = createInitialResourcesState();
  const safetyVerifications = createInitialInternalSafetyVerifications();
  const liveSnapshot = {
    ...createIdleLiveSnapshot(DEMO_REGION_META.center),
    status: options?.liveStatus ?? 'idle',
  };

  return {
    generatedAt: new Date('2026-12-28T07:15:00.000Z'),
    regionName: DEMO_REGION_META.name,
    commandSummary,
    mode,
    isDemoMode,
    liveSnapshot,
    zones: RISK_ZONES,
    corridors,
    settlements,
    shelters,
    hospitals,
    resourcesState,
    safetyVerifications,
    routesState,
    activeEvaluations,
  };
}

test('formatReportFilename and formatReportTimestamp use UTC with exact format', () => {
  const date = new Date('2026-03-09T04:07:59.000Z');
  assert.equal(
    formatReportFilename(date),
    'EarthPulse_Emergency_Report_2026-03-09_04-07.pdf'
  );
  assert.equal(formatReportTimestamp(date), '2026-03-09 04:07 UTC');
});

test('resolveReportDataMode strictly forbids LIVE label in demo or simulation mode', () => {
  const readySnap = {
    ...createIdleLiveSnapshot(DEMO_REGION_META.center),
    status: 'ready' as const,
  };
  const staleSnap = {
    ...createIdleLiveSnapshot(DEMO_REGION_META.center),
    status: 'stale' as const,
  };

  assert.equal(resolveReportDataMode(true, 'live', readySnap), 'SIMULATED');
  assert.equal(
    resolveReportDataMode(false, 'simulation', readySnap),
    'SIMULATED'
  );
  assert.equal(resolveReportDataMode(false, 'live', staleSnap), 'SIMULATED');
  assert.equal(resolveReportDataMode(false, 'live', undefined), 'SIMULATED');
  assert.equal(resolveReportDataMode(false, 'live', readySnap), 'LIVE');
});

test('Section 2 excludes open roads and surfaces BLOCKED and AT RISK alternatives', () => {
  const fixture = buildBaselineFixture();
  const report = buildEmergencyReportData(fixture);

  const openCorridorIds = fixture.corridors
    .filter((c) => c.status === 'open')
    .map((c) => c.code);

  assert.ok(report.blockedRoutes.length > 0);
  for (const row of report.blockedRoutes) {
    assert.ok(row.status === 'BLOCKED' || row.status === 'AT RISK');
    assert.ok(
      !openCorridorIds.some((code) => row.routeName.startsWith(`${code} —`))
    );
  }
});

test('Section 2 shows "No confirmed alternative" and "Not tracked" when diversion is absent', () => {
  const fixture = buildBaselineFixture();
  const corridorsWithoutDiversion = fixture.corridors.map((c) =>
    c.status === 'blocked' ? { ...c, recommendedDiversion: null } : c
  );
  const report = buildEmergencyReportData({
    ...fixture,
    corridors: corridorsWithoutDiversion,
  });

  const blocked = report.blockedRoutes.find((r) => r.status === 'BLOCKED');
  assert.ok(blocked);
  assert.equal(blocked.safeAlternative, 'No confirmed alternative');
  assert.equal(blocked.extraTravelTime, 'Not tracked');
});

test('Section 3 includes only affected settlements and reflects comms warnings', () => {
  const fixture = buildBaselineFixture();
  const report = buildEmergencyReportData(fixture);

  const unaffectedCount = fixture.settlements.filter(
    (s) => !s.isIsolated && s.blockedCorridorNames.length === 0
  ).length;
  assert.equal(
    report.affectedSettlements.length,
    fixture.settlements.length - unaffectedCount
  );
  for (const row of report.affectedSettlements) {
    assert.ok(
      row.accessStatus === 'CUT OFF' ||
        row.accessStatus === 'PARTIALLY ACCESSIBLE'
    );
    assert.ok(row.communicationsWarning.length > 0);
  }
});

test('Section 4 computes real occupancy percentages, FULL flags, and live stock', () => {
  const fixture = buildBaselineFixture();
  const firstShelter = fixture.shelters[0];
  const fullShelters = fixture.shelters.map((s) =>
    s.id === firstShelter.id
      ? {
          ...s,
          occupancy: s.maxCapacity,
          occupancyPct: 100,
          capacityStatus: 'FULL' as const,
        }
      : s
  );

  const report = buildEmergencyReportData({
    ...fixture,
    shelters: fullShelters,
  });

  const row = report.shelters.find((s) => s.shelterName === firstShelter.name);
  assert.ok(row);
  assert.equal(row.isFull, true);
  assert.equal(
    row.occupancyText,
    `${firstShelter.maxCapacity} / ${firstShelter.maxCapacity} — 100%`
  );
  assert.match(row.drinkingWaterRemaining, /L$/);
  assert.match(row.foodPacketsRemaining, /packets$/);
});

test('Section 5 avoids fabricating generator hours when missing', () => {
  const fixture = buildBaselineFixture();
  const report = buildEmergencyReportData(fixture);

  assert.equal(report.hospitals.length, fixture.hospitals.length);
  const tracked = report.hospitals.find((h) => h.generatorFuelHours !== 'Not tracked');
  const untracked = report.hospitals.find((h) => h.generatorFuelHours === 'Not tracked');
  assert.ok(tracked);
  assert.ok(untracked);
  assert.match(tracked.generatorFuelHours, /hrs$/);
});

test('Section 6 excludes operational utilities and verified safety checks', () => {
  const fixture = buildBaselineFixture();
  const modifiedUtilities = fixture.resourcesState.utilities.map((u, idx) =>
    idx === 0 ? { ...u, status: 'operational' as const } : u
  );
  const modifiedVerifications = fixture.safetyVerifications.map((v, idx) =>
    idx === 0 ? { ...v, status: 'VERIFIED' as const } : v
  );

  const report = buildEmergencyReportData({
    ...fixture,
    resourcesState: {
      ...fixture.resourcesState,
      utilities: modifiedUtilities,
    },
    safetyVerifications: modifiedVerifications,
  });

  assert.ok(
    report.utilityOutages.every((u) => u.currentStatus !== 'OPERATIONAL')
  );
  assert.equal(
    report.pendingSafetyVerifications.length,
    fixture.safetyVerifications.length - 1
  );
  assert.ok(
    report.pendingSafetyVerifications.every((v) => v.status === 'PENDING')
  );
});

test('Section 7 includes strictly en_route dispatches (excludes available and on_site)', () => {
  const fixture = buildBaselineFixture();
  const availableUnit = fixture.resourcesState.units.find(
    (u) => u.status === 'available'
  );
  const secondAvailable = fixture.resourcesState.units.find(
    (u) => u.status === 'available' && u.id !== availableUnit?.id
  );
  assert.ok(availableUnit && secondAvailable);

  let nextResources = applyDispatchUnit(
    fixture.resourcesState,
    availableUnit.id,
    RISK_ZONES[0].id,
    'Clear NH-7 debris',
    25
  );
  nextResources = applyDispatchUnit(
    nextResources,
    secondAvailable.id,
    RISK_ZONES[1].id,
    'Medical triage',
    18
  );
  nextResources = applyMarkUnitOnSite(nextResources, secondAvailable.id);

  const report = buildEmergencyReportData({
    ...fixture,
    resourcesState: nextResources,
  });

  assert.ok(
    report.activeDispatches.some((d) =>
      d.unitName.startsWith(`${availableUnit.code} —`)
    )
  );
  assert.ok(
    !report.activeDispatches.some((d) =>
      d.unitName.startsWith(`${secondAvailable.code} —`)
    )
  );
  assert.ok(report.activeDispatches.every((d) => d.status === 'EN ROUTE'));
});

test('Empty safety verifications and empty active dispatches yield empty arrays cleanly', () => {
  const fixture = buildBaselineFixture();
  const allVerified = fixture.safetyVerifications.map((v) => ({
    ...v,
    status: 'VERIFIED' as const,
  }));
  const noEnRouteUnits = fixture.resourcesState.units.map((u) =>
    u.status === 'en_route' ? { ...u, status: 'on_site' as const } : u
  );

  const report = buildEmergencyReportData({
    ...fixture,
    safetyVerifications: allVerified,
    resourcesState: {
      ...fixture.resourcesState,
      units: noEnRouteUnits,
    },
  });

  assert.equal(report.pendingSafetyVerifications.length, 0);
  assert.equal(report.activeDispatches.length, 0);

  const doc = createEmergencyReportPdf(report);
  const buffer = doc.output('arraybuffer');
  const header = new TextDecoder().decode(new Uint8Array(buffer.slice(0, 5)));
  assert.equal(header, '%PDF-');
  assert.ok(buffer.byteLength > 2000);
});
