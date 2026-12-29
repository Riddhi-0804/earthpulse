import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BASELINE_SIMULATION_PARAMS,
  RISK_ZONES,
} from '../data/commandCentreData';
import {
  INITIAL_ROUTES_SIMULATION_STATE,
  SHELTER_DEFINITIONS,
} from '../data/routesSheltersData';
import { evaluateAllZones } from './riskEngine';
import {
  computeRoutesOperationalSummary,
  computeSafeRouteRecommendation,
  evaluateCorridors,
  evaluateHospitals,
  evaluateSettlements,
  evaluateShelters,
} from './routesEngine';

function buildSnapshot(overrides = INITIAL_ROUTES_SIMULATION_STATE) {
  const zoneEvals = evaluateAllZones(RISK_ZONES, BASELINE_SIMULATION_PARAMS);
  const corridors = evaluateCorridors(RISK_ZONES, zoneEvals, overrides);
  const settlements = evaluateSettlements(corridors, overrides);
  const selected =
    settlements.find((s) => s.settlementId === overrides.selectedSettlementId) ??
    settlements[0];
  const shelters = evaluateShelters(corridors, selected.nodeId, overrides);
  const hospitals = evaluateHospitals(
    RISK_ZONES,
    corridors,
    selected.nodeId,
    overrides
  );
  const safeRoute = computeSafeRouteRecommendation(
    selected,
    shelters,
    hospitals,
    corridors
  );
  const summary = computeRoutesOperationalSummary(
    corridors,
    settlements,
    shelters,
    hospitals
  );
  return { corridors, settlements, selected, shelters, hospitals, safeRoute, summary };
}

test('baseline summary matches corridor, shelter, and hospital totals coherently', () => {
  const { summary } = buildSnapshot();
  assert.equal(summary.blockedCount, 2);
  assert.equal(summary.restrictedCount, 1);
  assert.equal(summary.openCount, 3);
  assert.equal(summary.totalShelterOccupied, 410);
  assert.equal(summary.totalShelterCapacity, 850);
  assert.equal(summary.shelterOccupancyPct, 48);
  assert.equal(summary.totalTraumaBedsFree, 18);
});

test('Devgar Ridge Village gets reachable shelter, diversion-aware hospital route, and Kedar Bazaar gets its own route', () => {
  const devgar = buildSnapshot({
    ...INITIAL_ROUTES_SIMULATION_STATE,
    selectedSettlementId: 'set-1',
  });
  assert.equal(devgar.safeRoute.noSafeDestination, false);
  assert.ok(devgar.safeRoute.nearestShelter !== null);
  assert.ok(devgar.safeRoute.nearestHospital !== null);
  assert.equal(devgar.safeRoute.nearestHospital?.accessibility, 'Reachable with Diversion');

  const kedar = buildSnapshot({
    ...INITIAL_ROUTES_SIMULATION_STATE,
    selectedSettlementId: 'set-2',
  });
  assert.equal(kedar.safeRoute.noSafeDestination, false);
  assert.equal(kedar.safeRoute.nearestShelter?.id, 'sh-kedar-school');
  assert.equal(kedar.safeRoute.nearestHospital?.id, 'hosp-devgar');
  assert.equal(kedar.safeRoute.nearestHospital?.accessibility, 'Reachable');
});

test('clearing Kedar Bridge Access makes Kedar Bazaar Relief Centre reachable and lowers blocked count', () => {
  const cleared = buildSnapshot({
    ...INITIAL_ROUTES_SIMULATION_STATE,
    selectedSettlementId: 'set-2',
    corridorStatusOverrides: {
      'cor-kedar-bridge': 'open',
    },
  });
  assert.equal(cleared.summary.blockedCount, 1);
  const relief = cleared.shelters.find((s) => s.id === 'sh-kedar-relief');
  assert.equal(relief?.accessibility, 'Reachable');
});

test('blocking SH-34 Pokhri Link severs Devgar Ridge Village hospital access without falsely claiming reachable', () => {
  const cut = buildSnapshot({
    ...INITIAL_ROUTES_SIMULATION_STATE,
    selectedSettlementId: 'set-1',
    corridorStatusOverrides: {
      'cor-sh34-pokhri': 'blocked',
    },
  });
  const hospDevgar = cut.hospitals.find((h) => h.id === 'hosp-devgar');
  const hospUkhimath = cut.hospitals.find((h) => h.id === 'hosp-ukhimath');
  assert.equal(hospDevgar?.accessibility, 'Cut Off');
  assert.equal(hospUkhimath?.accessibility, 'Cut Off');
  assert.equal(cut.safeRoute.nearestHospital, null);
});

test('marking the nearest shelter full automatically recommends the next suitable open shelter', () => {
  const firstRun = buildSnapshot();
  const initialRecommendedId = firstRun.safeRoute.nearestShelter?.id;
  assert.ok(initialRecommendedId);
  const def = SHELTER_DEFINITIONS.find((s) => s.id === initialRecommendedId)!;

  const afterFull = buildSnapshot({
    ...INITIAL_ROUTES_SIMULATION_STATE,
    shelterOccupancies: {
      ...INITIAL_ROUTES_SIMULATION_STATE.shelterOccupancies,
      [initialRecommendedId]: def.maxCapacity,
    },
  });
  const marked = afterFull.shelters.find((s) => s.id === initialRecommendedId);
  assert.equal(marked?.capacityStatus, 'FULL');
  assert.notEqual(afterFull.safeRoute.nearestShelter?.id, initialRecommendedId);
  assert.ok(afterFull.safeRoute.nearestShelter !== null);
});

test('if all accessible shelters are full and roads cut, settlement becomes isolated and warns NO safe destination', () => {
  const isolated = buildSnapshot({
    ...INITIAL_ROUTES_SIMULATION_STATE,
    selectedSettlementId: 'set-1',
    corridorStatusOverrides: {
      'cor-nh7-devgar': 'blocked',
      'cor-ridge-spur': 'blocked',
    },
    shelterOccupancies: {
      ...INITIAL_ROUTES_SIMULATION_STATE.shelterOccupancies,
      'sh-panchayat': 150,
    },
  });
  const devgar = isolated.settlements.find((s) => s.settlementId === 'set-1');
  assert.equal(devgar?.isIsolated, true);
  assert.equal(isolated.safeRoute.noSafeDestination, true);
  assert.equal(isolated.safeRoute.nearestShelter, null);
  assert.equal(isolated.safeRoute.nearestHospital, null);
});
