export type UnitCategory = 'pwd' | 'sar' | 'medical';

export type UnitStatus = 'available' | 'en_route' | 'on_site';

export type UtilityType = 'power' | 'water' | 'comms';

export type UtilityStatus =
  | 'operational'
  | 'at_risk'
  | 'warning'
  | 'degraded'
  | 'offline';

export type InventoryCategory = 'water' | 'food' | 'first_aid' | 'fuel';

export type StockStatus = 'SUFFICIENT' | 'LOW STOCK';

export interface ResponseUnit {
  id: string;
  code: string;
  name: string;
  category: UnitCategory;
  equipmentType: string;
  baseLocation: string;
  status: UnitStatus;
  assignedZoneId: string | null;
  assignedAssignment: string | null;
  etaMinutes: number | null;
  isHeavyMachinery?: boolean;
}

export interface DispatchIncidentOption {
  id: string;
  label: string;
  defaultZoneId: string;
  category: UnitCategory | 'any';
}

export interface UtilityAsset {
  id: string;
  name: string;
  type: UtilityType;
  zoneId: string;
  status: UtilityStatus;
  statusHeadline: string;
  cause: string;
  affectedServices: string;
  recommendedResponse: string;
  operationalWarning?: string;
  statusUpdatedAt: string;
  assignedCrewUnitId: string | null;
  assignedCrewName: string | null;
  crewAssignedAt: string | null;
}

export interface WaterTanker {
  id: string;
  code: string;
  name: string;
  capacityLitres: number;
  status: 'available' | 'dispatched';
  assignedShelterId: string | null;
  requestedLitres: number;
  etaMinutes: number | null;
}

export interface ShelterWaterState {
  shelterId: string;
  currentLitres: number;
  maxLitres: number;
  dailyConsumptionLitres: number;
  lastUpdated: string;
}

export interface SupplyInventoryItem {
  id: string;
  category: InventoryCategory;
  name: string;
  totalQuantity: number;
  reservedQuantity: number;
  thresholdQuantity: number;
  unit: string;
  dailyBurnRate: number;
  restockStep: number;
}

export type SupplyDispatchStatus = 'assigned' | 'delivered';

export interface SupplyDispatchRecord {
  id: string;
  itemId: string;
  category: InventoryCategory;
  resourceName: string;
  destinationId: string;
  destinationName: string;
  destinationType: 'shelter' | 'zone';
  quantity: number;
  unit: string;
  status: SupplyDispatchStatus;
  dispatchedAt: string;
  deliveredAt: string | null;
}

export interface DispatchDestinationOption {
  id: string;
  name: string;
  shortLabel: string;
  type: 'shelter' | 'zone';
}

export interface DestinationSupplyMetric {
  current: number;
  max: number;
  dailyUsage: number;
  unit: string;
}

export interface DestinationSuppliesState {
  destinationId: string;
  water: DestinationSupplyMetric;
  food: DestinationSupplyMetric;
  first_aid: DestinationSupplyMetric;
  fuel: DestinationSupplyMetric;
  lastUpdated: string;
}

export interface ResourcesSimulationState {
  units: ResponseUnit[];
  utilities: UtilityAsset[];
  tankers: WaterTanker[];
  shelterWater: Record<string, ShelterWaterState>;
  inventory: SupplyInventoryItem[];
  supplyDispatches: SupplyDispatchRecord[];
  destinationSupplies: Record<string, DestinationSuppliesState>;
}

export interface InventoryItemMetrics {
  item: SupplyInventoryItem;
  availableQuantity: number;
  status: StockStatus;
  levelPct: number;
  estimatedDaysLeft: number;
}

export interface ResourcesOperationalSummary {
  unitsAvailable: number;
  unitsEnRoute: number;
  unitsOnSite: number;
  totalUnits: number;
  heavyMachineryReady: number;
  heavyMachineryTotal: number;
  earthmoversReady: number;
  utilitiesOffline: number;
  utilitiesDegraded: number;
  utilitiesWarning: number;
  utilitiesOperational: number;
  tankersAvailable: number;
  tankersDispatched: number;
  lowStockCount: number;
  lowStockNames: string[];
}
