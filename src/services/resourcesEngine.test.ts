import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialResourcesState } from '../data/resourcesDispatchData';
import { SHELTER_DEFINITIONS } from '../data/routesSheltersData';
import {
  applyAssignUtilityCrew,
  applyCompleteSupplyDelivery,
  applyCompleteWaterDelivery,
  applyCreateSupplyDispatch,
  applyDispatchUnit,
  applyDispatchWaterTanker,
  applyMarkUnitOnSite,
  applyRecallUnit,
  applyRestockInventory,
  applyUpdateUtilityStatus,
  computeInventoryMetrics,
  computeResourcesSummary,
  computeShelterWaterDaysLeft,
  computeSupplyDaysLeft,
  isShelterWaterLow,
} from './resourcesEngine';

test('baseline summary matches actual initial fleet, utility, tanker, and inventory counts', () => {
  const state = createInitialResourcesState();
  const summary = computeResourcesSummary(state);

  assert.equal(summary.unitsAvailable, 6);
  assert.equal(summary.unitsEnRoute, 3);
  assert.equal(summary.unitsOnSite, 2);
  assert.equal(summary.totalUnits, 11);
  assert.equal(summary.earthmoversReady, 2);
  assert.equal(summary.utilitiesOffline, 1);
  assert.equal(summary.utilitiesDegraded, 1);
  assert.equal(summary.utilitiesWarning, 3);
  assert.equal(summary.tankersAvailable, 3);
  assert.equal(summary.tankersDispatched, 0);
  assert.equal(summary.lowStockCount, 2);
});

test('shelter water state keys align exactly with existing SHELTER_DEFINITIONS without duplicates', () => {
  const state = createInitialResourcesState();
  const shelterIds = SHELTER_DEFINITIONS.map((s) => s.id).sort();
  const waterIds = Object.keys(state.shelterWater).sort();
  assert.deepEqual(waterIds, shelterIds);

  const school = state.shelterWater['sh-kedar-school'];
  assert.equal(computeShelterWaterDaysLeft(school), 1.5);
  assert.equal(isShelterWaterLow(school), true);

  const relief = state.shelterWater['sh-kedar-relief'];
  assert.equal(computeShelterWaterDaysLeft(relief), 5.0);
  assert.equal(isShelterWaterLow(relief), false);
});

test('unit dispatch lifecycle enforces AVAILABLE -> EN ROUTE -> ON SITE -> AVAILABLE and rejects double dispatch', () => {
  const base = createInitialResourcesState();

  const dispatched = applyDispatchUnit(
    base,
    'unit-pwd-em1',
    'zone-north-slope',
    'Clear NH-7 Debris',
    20
  );
  const em1AfterDispatch = dispatched.units.find((u) => u.id === 'unit-pwd-em1')!;
  assert.equal(em1AfterDispatch.status, 'en_route');
  assert.equal(em1AfterDispatch.assignedZoneId, 'zone-north-slope');
  assert.equal(em1AfterDispatch.etaMinutes, 20);
  assert.equal(computeResourcesSummary(dispatched).unitsAvailable, 5);
  assert.equal(computeResourcesSummary(dispatched).unitsEnRoute, 4);
  assert.equal(computeResourcesSummary(dispatched).earthmoversReady, 1);

  // Double dispatch must be rejected (no state change)
  const doubleDispatch = applyDispatchUnit(
    dispatched,
    'unit-pwd-em1',
    'zone-confluence',
    'Duplicate assignment',
    10
  );
  assert.equal(doubleDispatch, dispatched);

  const onSite = applyMarkUnitOnSite(dispatched, 'unit-pwd-em1');
  const em1OnSite = onSite.units.find((u) => u.id === 'unit-pwd-em1')!;
  assert.equal(em1OnSite.status, 'on_site');
  assert.equal(em1OnSite.etaMinutes, null);
  assert.equal(computeResourcesSummary(onSite).unitsOnSite, 3);
  assert.equal(computeResourcesSummary(onSite).unitsEnRoute, 3);

  const recalled = applyRecallUnit(onSite, 'unit-pwd-em1');
  const em1Recalled = recalled.units.find((u) => u.id === 'unit-pwd-em1')!;
  assert.equal(em1Recalled.status, 'available');
  assert.equal(em1Recalled.assignedZoneId, null);
  assert.equal(em1Recalled.assignedAssignment, null);
  assert.equal(computeResourcesSummary(recalled).unitsAvailable, 6);
  assert.equal(computeResourcesSummary(recalled).earthmoversReady, 2);
});

test('assigning a utility crew records crew without auto-restoring offline status', () => {
  const base = createInitialResourcesState();
  const flagged = applyAssignUtilityCrew(
    base,
    'util-devgar-tower',
    'Telecom Restoration Team (Simulated)',
    null,
    '08:00 UTC'
  );
  const tower = flagged.utilities.find((u) => u.id === 'util-devgar-tower')!;
  assert.equal(tower.status, 'offline');
  assert.equal(tower.assignedCrewName, 'Telecom Restoration Team (Simulated)');
  assert.equal(tower.crewAssignedAt, '08:00 UTC');
  assert.match(tower.operationalWarning ?? '', /VHF Radio/i);

  const updated = applyUpdateUtilityStatus(
    flagged,
    'util-devgar-tower',
    'degraded',
    '08:15 UTC'
  );
  const towerAfterUpdate = updated.utilities.find((u) => u.id === 'util-devgar-tower')!;
  assert.equal(towerAfterUpdate.status, 'degraded');
  assert.equal(towerAfterUpdate.statusUpdatedAt, '08:15 UTC');
});

test('water tanker dispatch reserves stock without increasing shelter water until delivery completes', () => {
  const base = createInitialResourcesState();
  const dispatched = applyDispatchWaterTanker(
    base,
    'tanker-1',
    'sh-kedar-school',
    2400
  );

  const tanker = dispatched.tankers.find((t) => t.id === 'tanker-1')!;
  const waterItemAfterDispatch = dispatched.inventory.find((i) => i.category === 'water')!;
  const schoolAfterDispatch = dispatched.shelterWater['sh-kedar-school'];

  assert.equal(tanker.status, 'dispatched');
  assert.equal(tanker.assignedShelterId, 'sh-kedar-school');
  assert.equal(waterItemAfterDispatch.reservedQuantity, 2400);
  assert.equal(waterItemAfterDispatch.totalQuantity, 12000);
  assert.equal(schoolAfterDispatch.currentLitres, 1800); // Unchanged on dispatch!
  assert.equal(computeShelterWaterDaysLeft(schoolAfterDispatch), 1.5);

  // Over-capacity / negative requests rejected
  assert.equal(
    applyDispatchWaterTanker(dispatched, 'tanker-1', 'sh-devgar-hall', 1000),
    dispatched
  );
  assert.equal(
    applyDispatchWaterTanker(dispatched, 'tanker-2', 'sh-devgar-hall', 5000),
    dispatched
  );

  const delivered = applyCompleteWaterDelivery(dispatched, 'tanker-1', '08:25 UTC');
  const tankerAfterDelivery = delivered.tankers.find((t) => t.id === 'tanker-1')!;
  const waterItemAfterDelivery = delivered.inventory.find((i) => i.category === 'water')!;
  const schoolAfterDelivery = delivered.shelterWater['sh-kedar-school'];

  assert.equal(tankerAfterDelivery.status, 'available');
  assert.equal(tankerAfterDelivery.assignedShelterId, null);
  assert.equal(waterItemAfterDelivery.reservedQuantity, 0);
  assert.equal(waterItemAfterDelivery.totalQuantity, 9600);
  assert.equal(schoolAfterDelivery.currentLitres, 4200);
  assert.equal(computeShelterWaterDaysLeft(schoolAfterDelivery), 3.5);
  assert.equal(isShelterWaterLow(schoolAfterDelivery), false);
});

test('restocking inventory updates LOW STOCK to SUFFICIENT and never produces negative counts', () => {
  const base = createInitialResourcesState();
  const firstAidBefore = base.inventory.find((i) => i.id === 'inv-first-aid')!;
  assert.equal(computeInventoryMetrics(firstAidBefore).status, 'LOW STOCK');

  const restocked = applyRestockInventory(base, 'inv-first-aid', 50);
  const firstAidAfter = restocked.inventory.find((i) => i.id === 'inv-first-aid')!;
  assert.equal(computeInventoryMetrics(firstAidAfter).availableQuantity, 200);
  assert.equal(computeInventoryMetrics(firstAidAfter).status, 'SUFFICIENT');
  assert.equal(computeResourcesSummary(restocked).lowStockCount, 1);

  // Reject non-positive restock
  assert.equal(applyRestockInventory(restocked, 'inv-first-aid', -10), restocked);
});

test('all four inventory resources follow AVAILABLE -> ASSIGNED -> DELIVERED without mixing categories', () => {
  let state = createInitialResourcesState();

  // Reject negative, zero, and exceeding-available dispatches
  assert.equal(
    applyCreateSupplyDispatch(state, {
      itemId: 'inv-food',
      destinationId: 'sh-kedar-school',
      quantity: -50,
      dispatchId: 'd-neg',
      timestamp: '09:00 UTC',
    }),
    state
  );
  assert.equal(
    applyCreateSupplyDispatch(state, {
      itemId: 'inv-first-aid',
      destinationId: 'zone-north-slope',
      quantity: 999,
      dispatchId: 'd-over',
      timestamp: '09:00 UTC',
    }),
    state
  );

  // Dispatch 2,000 L water to Devgar Community Hall
  state = applyCreateSupplyDispatch(state, {
    itemId: 'inv-water',
    destinationId: 'sh-devgar-hall',
    quantity: 2000,
    dispatchId: 'd-water',
    timestamp: '09:01 UTC',
  });
  const waterAfterDispatch = state.inventory.find((i) => i.id === 'inv-water')!;
  assert.equal(computeInventoryMetrics(waterAfterDispatch).availableQuantity, 10000);
  assert.equal(waterAfterDispatch.reservedQuantity, 2000);
  assert.equal(state.destinationSupplies['sh-devgar-hall'].water.current, 2600);
  assert.equal(state.shelterWater['sh-devgar-hall'].currentLitres, 2600);

  // Dispatch 200 food packets to Kedar High School Shelter
  state = applyCreateSupplyDispatch(state, {
    itemId: 'inv-food',
    destinationId: 'sh-kedar-school',
    quantity: 200,
    dispatchId: 'd-food',
    timestamp: '09:02 UTC',
  });
  // Dispatch 25 first-aid kits to Z-01
  state = applyCreateSupplyDispatch(state, {
    itemId: 'inv-first-aid',
    destinationId: 'zone-north-slope',
    quantity: 25,
    dispatchId: 'd-aid',
    timestamp: '09:03 UTC',
  });
  // Dispatch 150 L generator fuel to Ridge Village Panchayat Bhavan
  state = applyCreateSupplyDispatch(state, {
    itemId: 'inv-fuel',
    destinationId: 'sh-panchayat',
    quantity: 150,
    dispatchId: 'd-fuel',
    timestamp: '09:04 UTC',
  });

  assert.equal(state.supplyDispatches.length, 4);
  assert.ok(state.supplyDispatches.every((d) => d.status === 'assigned'));

  // Complete deliveries
  state = applyCompleteSupplyDelivery(state, 'd-water', '09:10 UTC');
  state = applyCompleteSupplyDelivery(state, 'd-food', '09:11 UTC');
  state = applyCompleteSupplyDelivery(state, 'd-aid', '09:12 UTC');
  state = applyCompleteSupplyDelivery(state, 'd-fuel', '09:13 UTC');

  // Verify double-delivery is rejected
  const afterDouble = applyCompleteSupplyDelivery(state, 'd-food', '09:14 UTC');
  assert.equal(afterDouble, state);

  // Verify destination stocks updated accurately per category only
  assert.equal(state.destinationSupplies['sh-devgar-hall'].water.current, 4600);
  assert.equal(state.shelterWater['sh-devgar-hall'].currentLitres, 4600);
  assert.equal(state.destinationSupplies['sh-devgar-hall'].food.current, 560); // unchanged

  assert.equal(state.destinationSupplies['sh-kedar-school'].food.current, 620);
  assert.equal(state.destinationSupplies['sh-kedar-school'].water.current, 1800); // unchanged

  assert.equal(state.destinationSupplies['zone-north-slope'].first_aid.current, 39);
  assert.equal(state.destinationSupplies['sh-panchayat'].fuel.current, 235);
  assert.equal(
    computeSupplyDaysLeft(state.destinationSupplies['sh-panchayat'].fuel),
    5.2
  );

  // Verify central reserves decremented accurately without negatives
  assert.equal(state.inventory.find((i) => i.id === 'inv-water')!.totalQuantity, 10000);
  assert.equal(state.inventory.find((i) => i.id === 'inv-water')!.reservedQuantity, 0);
  assert.equal(state.inventory.find((i) => i.id === 'inv-food')!.totalQuantity, 2200);
  assert.equal(state.inventory.find((i) => i.id === 'inv-food')!.reservedQuantity, 400);
  assert.equal(state.inventory.find((i) => i.id === 'inv-first-aid')!.totalQuantity, 155);
  assert.equal(state.inventory.find((i) => i.id === 'inv-first-aid')!.reservedQuantity, 30);
  assert.equal(state.inventory.find((i) => i.id === 'inv-fuel')!.totalQuantity, 700);
  assert.equal(state.inventory.find((i) => i.id === 'inv-fuel')!.reservedQuantity, 200);
});
