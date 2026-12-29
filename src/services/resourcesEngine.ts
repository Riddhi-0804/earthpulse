import { SUPPLY_DISPATCH_DESTINATIONS } from '../data/resourcesDispatchData';
import type {
  DestinationSupplyMetric,
  InventoryItemMetrics,
  ResourcesOperationalSummary,
  ResourcesSimulationState,
  ShelterWaterState,
  SupplyDispatchRecord,
  SupplyInventoryItem,
  UtilityStatus,
} from '../types/resourcesDispatch';

export const LOW_STOCK_DURATION_DAYS_THRESHOLD = 2.0;

export function computeShelterWaterDaysLeft(water: ShelterWaterState): number {
  if (water.dailyConsumptionLitres <= 0) return 0;
  return Number((water.currentLitres / water.dailyConsumptionLitres).toFixed(1));
}

export function isShelterWaterLow(water: ShelterWaterState): boolean {
  return computeShelterWaterDaysLeft(water) < LOW_STOCK_DURATION_DAYS_THRESHOLD;
}

export function computeSupplyDaysLeft(metric: DestinationSupplyMetric): number {
  if (metric.dailyUsage <= 0) return 0;
  return Number((metric.current / metric.dailyUsage).toFixed(1));
}

export function isSupplyMetricLow(metric: DestinationSupplyMetric): boolean {
  return computeSupplyDaysLeft(metric) < LOW_STOCK_DURATION_DAYS_THRESHOLD;
}

export function computeInventoryMetrics(
  item: SupplyInventoryItem
): InventoryItemMetrics {
  const availableQuantity = Math.max(0, item.totalQuantity - item.reservedQuantity);
  const status =
    availableQuantity < item.thresholdQuantity ? 'LOW STOCK' : 'SUFFICIENT';
  const denom = Math.max(1, item.thresholdQuantity * 1.5);
  const levelPct = Math.min(100, Math.round((availableQuantity / denom) * 100));
  const estimatedDaysLeft =
    item.dailyBurnRate > 0
      ? Number((availableQuantity / item.dailyBurnRate).toFixed(1))
      : 0;

  return {
    item,
    availableQuantity,
    status,
    levelPct,
    estimatedDaysLeft,
  };
}

export function computeResourcesSummary(
  state: ResourcesSimulationState
): ResourcesOperationalSummary {
  const unitsAvailable = state.units.filter((u) => u.status === 'available').length;
  const unitsEnRoute = state.units.filter((u) => u.status === 'en_route').length;
  const unitsOnSite = state.units.filter((u) => u.status === 'on_site').length;

  const heavyAll = state.units.filter((u) => u.isHeavyMachinery);
  const heavyReady = heavyAll.filter((u) => u.status === 'available');
  const earthmoversReady = heavyReady.filter((u) =>
    u.name.toLowerCase().includes('earthmover')
  ).length;

  const utilitiesOffline = state.utilities.filter((u) => u.status === 'offline').length;
  const utilitiesDegraded = state.utilities.filter((u) => u.status === 'degraded').length;
  const utilitiesWarning = state.utilities.filter(
    (u) => u.status === 'warning' || u.status === 'at_risk'
  ).length;
  const utilitiesOperational = state.utilities.filter(
    (u) => u.status === 'operational'
  ).length;

  const tankersAvailable = state.tankers.filter((t) => t.status === 'available').length;
  const tankersDispatched = state.tankers.filter((t) => t.status === 'dispatched').length;

  const invMetrics = state.inventory.map(computeInventoryMetrics);
  const lowItems = invMetrics.filter((m) => m.status === 'LOW STOCK');

  return {
    unitsAvailable,
    unitsEnRoute,
    unitsOnSite,
    totalUnits: state.units.length,
    heavyMachineryReady: heavyReady.length,
    heavyMachineryTotal: heavyAll.length,
    earthmoversReady,
    utilitiesOffline,
    utilitiesDegraded,
    utilitiesWarning,
    utilitiesOperational,
    tankersAvailable,
    tankersDispatched,
    lowStockCount: lowItems.length,
    lowStockNames: lowItems.map((m) => m.item.name),
  };
}

export function applyDispatchUnit(
  state: ResourcesSimulationState,
  unitId: string,
  zoneId: string,
  assignment: string,
  etaMinutes = 18
): ResourcesSimulationState {
  const target = state.units.find((u) => u.id === unitId);
  if (!target || target.status !== 'available') return state;

  return {
    ...state,
    units: state.units.map((u) =>
      u.id === unitId
        ? {
            ...u,
            status: 'en_route',
            assignedZoneId: zoneId,
            assignedAssignment: assignment,
            etaMinutes,
          }
        : u
    ),
  };
}

export function applyMarkUnitOnSite(
  state: ResourcesSimulationState,
  unitId: string
): ResourcesSimulationState {
  const target = state.units.find((u) => u.id === unitId);
  if (!target || target.status !== 'en_route') return state;

  return {
    ...state,
    units: state.units.map((u) =>
      u.id === unitId ? { ...u, status: 'on_site', etaMinutes: null } : u
    ),
  };
}

export function applyRecallUnit(
  state: ResourcesSimulationState,
  unitId: string
): ResourcesSimulationState {
  const target = state.units.find((u) => u.id === unitId);
  if (!target || target.status === 'available') return state;

  return {
    ...state,
    units: state.units.map((u) =>
      u.id === unitId
        ? {
            ...u,
            status: 'available',
            assignedZoneId: null,
            assignedAssignment: null,
            etaMinutes: null,
          }
        : u
    ),
  };
}

export function applyAssignUtilityCrew(
  state: ResourcesSimulationState,
  utilityId: string,
  crewLabel: string,
  crewUnitId: string | null,
  timestamp: string
): ResourcesSimulationState {
  const target = state.utilities.find((u) => u.id === utilityId);
  if (!target) return state;

  // Intentionally does NOT restore the utility status automatically
  return {
    ...state,
    utilities: state.utilities.map((u) =>
      u.id === utilityId
        ? {
            ...u,
            assignedCrewUnitId: crewUnitId,
            assignedCrewName: crewLabel,
            crewAssignedAt: timestamp,
          }
        : u
    ),
  };
}

const UTILITY_HEADLINES: Record<UtilityStatus, string> = {
  operational: 'OPERATIONAL — NOMINAL (SIMULATED)',
  at_risk: 'AT RISK — HAZARD EXPOSURE',
  warning: 'WARNING — MONITORING REQUIRED',
  degraded: 'DEGRADED — LIMITED SERVICE',
  offline: 'OFFLINE — SERVICE DISRUPTED',
};

export function applyUpdateUtilityStatus(
  state: ResourcesSimulationState,
  utilityId: string,
  nextStatus: UtilityStatus,
  timestamp: string
): ResourcesSimulationState {
  return {
    ...state,
    utilities: state.utilities.map((u) =>
      u.id === utilityId
        ? {
            ...u,
            status: nextStatus,
            statusHeadline: UTILITY_HEADLINES[nextStatus],
            statusUpdatedAt: timestamp,
            operationalWarning:
              nextStatus === 'offline' && u.type === 'comms'
                ? `Use VHF Radio for ${u.name.replace(' Cell Tower', '')} — Mobile Network Unavailable.`
                : nextStatus === 'operational'
                  ? undefined
                  : u.operationalWarning,
          }
        : u
    ),
  };
}

export function applyDispatchWaterTanker(
  state: ResourcesSimulationState,
  tankerId: string,
  shelterId: string,
  requestedLitres: number
): ResourcesSimulationState {
  const tanker = state.tankers.find((t) => t.id === tankerId);
  const waterItem = state.inventory.find((i) => i.category === 'water');
  if (!tanker || tanker.status !== 'available' || !waterItem) return state;
  if (requestedLitres <= 0 || requestedLitres > tanker.capacityLitres) return state;

  const availableWater = waterItem.totalQuantity - waterItem.reservedQuantity;
  if (requestedLitres > availableWater) return state;

  // Dispatch reserves water & marks tanker dispatched; shelter stock is NOT incremented yet
  return {
    ...state,
    tankers: state.tankers.map((t) =>
      t.id === tankerId
        ? {
            ...t,
            status: 'dispatched',
            assignedShelterId: shelterId,
            requestedLitres,
            etaMinutes: 24,
          }
        : t
    ),
    inventory: state.inventory.map((i) =>
      i.id === waterItem.id
        ? { ...i, reservedQuantity: i.reservedQuantity + requestedLitres }
        : i
    ),
  };
}

export function applyCompleteWaterDelivery(
  state: ResourcesSimulationState,
  tankerId: string,
  timestamp: string
): ResourcesSimulationState {
  const tanker = state.tankers.find((t) => t.id === tankerId);
  if (!tanker || tanker.status !== 'dispatched' || !tanker.assignedShelterId) {
    return state;
  }

  const shelterId = tanker.assignedShelterId;
  const delivered = tanker.requestedLitres;
  const existingWater = state.shelterWater[shelterId];
  const waterItem = state.inventory.find((i) => i.category === 'water');

  return {
    ...state,
    tankers: state.tankers.map((t) =>
      t.id === tankerId
        ? {
            ...t,
            status: 'available',
            assignedShelterId: null,
            requestedLitres: 0,
            etaMinutes: null,
          }
        : t
    ),
    shelterWater: existingWater
      ? {
          ...state.shelterWater,
          [shelterId]: {
            ...existingWater,
            currentLitres: Math.min(
              existingWater.maxLitres,
              existingWater.currentLitres + delivered
            ),
            lastUpdated: timestamp,
          },
        }
      : state.shelterWater,
    inventory: waterItem
      ? state.inventory.map((i) =>
          i.id === waterItem.id
            ? {
                ...i,
                totalQuantity: Math.max(0, i.totalQuantity - delivered),
                reservedQuantity: Math.max(0, i.reservedQuantity - delivered),
              }
            : i
        )
      : state.inventory,
  };
}

export function applyRestockInventory(
  state: ResourcesSimulationState,
  itemId: string,
  amount: number
): ResourcesSimulationState {
  if (amount <= 0) return state;
  return {
    ...state,
    inventory: state.inventory.map((i) =>
      i.id === itemId
        ? { ...i, totalQuantity: Math.max(0, i.totalQuantity + amount) }
        : i
    ),
  };
}

export interface CreateSupplyDispatchInput {
  itemId: string;
  destinationId: string;
  quantity: number;
  dispatchId: string;
  timestamp: string;
}

export function applyCreateSupplyDispatch(
  state: ResourcesSimulationState,
  input: CreateSupplyDispatchInput
): ResourcesSimulationState {
  const item = state.inventory.find((i) => i.id === input.itemId);
  const destination = SUPPLY_DISPATCH_DESTINATIONS.find(
    (d) => d.id === input.destinationId
  );
  if (!item || !destination) return state;
  if (!Number.isFinite(input.quantity) || input.quantity <= 0) return state;

  const qty = Math.floor(input.quantity);
  const available = Math.max(0, item.totalQuantity - item.reservedQuantity);
  if (qty <= 0 || qty > available) return state;

  const record: SupplyDispatchRecord = {
    id: input.dispatchId,
    itemId: item.id,
    category: item.category,
    resourceName: item.name,
    destinationId: destination.id,
    destinationName: destination.name,
    destinationType: destination.type,
    quantity: qty,
    unit: item.unit,
    status: 'assigned',
    dispatchedAt: input.timestamp,
    deliveredAt: null,
  };

  // Stage 2 (Assigned): deducts from available stock by increasing reservedQuantity.
  // Destination stock intentionally remains unchanged until Stage 3 (Delivered).
  return {
    ...state,
    inventory: state.inventory.map((i) =>
      i.id === item.id
        ? { ...i, reservedQuantity: i.reservedQuantity + qty }
        : i
    ),
    supplyDispatches: [record, ...state.supplyDispatches],
  };
}

export function applyCompleteSupplyDelivery(
  state: ResourcesSimulationState,
  dispatchId: string,
  timestamp: string
): ResourcesSimulationState {
  const record = state.supplyDispatches.find((d) => d.id === dispatchId);
  if (!record || record.status !== 'assigned') return state;

  const existingDest = state.destinationSupplies[record.destinationId];
  const existingShelterWater = state.shelterWater[record.destinationId];

  return {
    ...state,
    inventory: state.inventory.map((i) =>
      i.id === record.itemId
        ? {
            ...i,
            totalQuantity: Math.max(0, i.totalQuantity - record.quantity),
            reservedQuantity: Math.max(0, i.reservedQuantity - record.quantity),
          }
        : i
    ),
    supplyDispatches: state.supplyDispatches.map((d) =>
      d.id === dispatchId
        ? { ...d, status: 'delivered', deliveredAt: timestamp }
        : d
    ),
    destinationSupplies: existingDest
      ? {
          ...state.destinationSupplies,
          [record.destinationId]: {
            ...existingDest,
            [record.category]: {
              ...existingDest[record.category],
              current: Math.min(
                existingDest[record.category].max,
                existingDest[record.category].current + record.quantity
              ),
            },
            lastUpdated: timestamp,
          },
        }
      : state.destinationSupplies,
    shelterWater:
      record.category === 'water' && existingShelterWater
        ? {
            ...state.shelterWater,
            [record.destinationId]: {
              ...existingShelterWater,
              currentLitres: Math.min(
                existingShelterWater.maxLitres,
                existingShelterWater.currentLitres + record.quantity
              ),
              lastUpdated: timestamp,
            },
          }
        : state.shelterWater,
  };
}
