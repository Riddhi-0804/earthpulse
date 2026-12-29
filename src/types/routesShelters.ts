import type { HazardCategory, LatLng } from './commandCentre';

export type CorridorStatus = 'blocked' | 'at_risk' | 'restricted' | 'open';

export type VehicleSuitability =
  | 'All Vehicles'
  | '4x4 / Heavy Vehicles Only'
  | 'Foot Access Only'
  | 'Airlift Required'
  | 'No Access';

export type ReadinessLevel = 'available' | 'low' | 'unavailable';

export type ShelterCapacityStatus = 'OPEN' | 'FILLING FAST' | 'FULL';

export type AccessibilityStatus =
  | 'Reachable'
  | 'Reachable with Diversion'
  | 'Restricted Access'
  | 'Cut Off';

export interface ShelterCapacityConfig {
  fillingFastThresholdPct: number;
  fullThresholdPct: number;
}

export interface RoadNode {
  id: string;
  name: string;
  coordinates: LatLng;
  type: 'settlement' | 'junction' | 'shelter' | 'hospital';
  entityId?: string;
}

export interface RoadCorridorDefinition {
  id: string;
  code: string;
  name: string;
  type: 'National Highway' | 'State Highway' | 'Local Access' | 'Bypass Corridor';
  fromNodeId: string;
  toNodeId: string;
  coordinates: LatLng[];
  distanceKm: number;
  travelTimeMin: number;
  hazardZoneId: string;
  hazardCategory: HazardCategory;
  defaultStatus: CorridorStatus;
  defaultCause: string;
  defaultVehicleSuitability: VehicleSuitability;
  isDiversionCorridor?: boolean;
  recommendedDiversionId?: string | null;
  diversionNote?: string;
  /** Optional link to existing Overview transport corridor ID */
  linkedOverviewCorridorId?: string;
}

export interface EssentialIndicator {
  level: ReadinessLevel;
  detail: string;
  updatedAt: string;
}

export interface ShelterDefinition {
  id: string;
  name: string;
  facilityType: string;
  location: string;
  zoneId: string;
  nodeId: string;
  coordinates: LatLng;
  initialOccupancy: number;
  maxCapacity: number;
  readiness: {
    drinkingWater: EssentialIndicator;
    foodStock: EssentialIndicator;
    backupPower: EssentialIndicator;
    firstAid: EssentialIndicator;
  };
}

export interface HospitalDefinition {
  id: string;
  name: string;
  zoneId: string;
  nodeId: string;
  coordinates: LatLng;
  traumaBeds: { free: number; total: number };
  generalBeds: { free: number; total: number };
  oxygen: { level: ReadinessLevel; detail: string };
  generator: { status: 'Operational' | 'Backup Only' | 'Unavailable'; detail: string };
  ambulances: { available: number; deployed: number };
  approachCorridorIds: string[];
  accessGateNote: string;
  hazardExposureNote?: string;
}

export interface RoutePathResult {
  reachable: boolean;
  nodeIds: string[];
  corridorIds: string[];
  corridorNames: string[];
  totalDistanceKm: number;
  totalTravelTimeMin: number;
  usedDiversion: boolean;
  usedRestricted: boolean;
  usedAtRisk: boolean;
  blockedCorridorsOnShortest: string[];
  additionalDistanceKm: number;
  additionalTimeMin: number;
  vehicleSuitability: VehicleSuitability;
}

export interface CorridorEvaluation {
  id: string;
  code: string;
  name: string;
  type: RoadCorridorDefinition['type'];
  status: CorridorStatus;
  isOverridden: boolean;
  hazardZoneId: string;
  hazardZoneCode: string;
  hazardZoneName: string;
  hazardCategory: HazardCategory;
  causeText: string;
  triggerReading: string;
  vehicleSuitability: VehicleSuitability;
  distanceKm: number;
  travelTimeMin: number;
  diversionActive: boolean;
  recommendedDiversion: {
    corridorId: string;
    label: string;
    additionalDistanceKm: number;
    additionalTimeMin: number;
    isAccessible: boolean;
    corridorIds: string[];
  } | null;
  coordinates: LatLng[];
  fromNodeId: string;
  toNodeId: string;
  isDiversionCorridor: boolean;
}

export interface SettlementAccessEvaluation {
  settlementId: string;
  settlementName: string;
  zoneId: string;
  zoneCode: string;
  nodeId: string;
  coordinates: LatLng;
  population: number;
  isIsolated: boolean;
  blockedCorridorNames: string[];
  reachableShelterCount: number;
  reachableHospitalCount: number;
}

export interface ShelterEvaluation {
  id: string;
  name: string;
  facilityType: string;
  location: string;
  zoneId: string;
  nodeId: string;
  coordinates: LatLng;
  occupancy: number;
  maxCapacity: number;
  availableBeds: number;
  occupancyPct: number;
  capacityStatus: ShelterCapacityStatus;
  accessibility: AccessibilityStatus;
  distanceFromSelectedKm: number | null;
  travelTimeFromSelectedMin: number | null;
  route: RoutePathResult | null;
  readiness: ShelterDefinition['readiness'];
  isRecommended: boolean;
}

export interface HospitalEvaluation {
  id: string;
  name: string;
  zoneId: string;
  zoneCode: string;
  zoneName: string;
  nodeId: string;
  coordinates: LatLng;
  traumaBeds: { free: number; total: number };
  generalBeds: { free: number; total: number };
  oxygen: HospitalDefinition['oxygen'];
  generator: HospitalDefinition['generator'];
  ambulances: HospitalDefinition['ambulances'];
  accessibility: AccessibilityStatus;
  distanceFromSelectedKm: number | null;
  travelTimeFromSelectedMin: number | null;
  route: RoutePathResult | null;
  approachStatusSummary: string;
  accessWarning: string | null;
  accessGateNote: string;
  hazardExposureNote?: string;
}

export interface SafeRouteRecommendation {
  settlement: SettlementAccessEvaluation;
  nearestShelter: ShelterEvaluation | null;
  nearestHospital: HospitalEvaluation | null;
  safestRoute: {
    targetLabel: string;
    corridorIds: string[];
    corridorNames: string[];
    blockedSegmentsAvoided: string[];
    totalDistanceKm: number;
    totalTravelTimeMin: number;
    additionalDistanceKm: number;
    additionalTimeMin: number;
    usedDiversion: boolean;
    vehicleSuitability: VehicleSuitability;
  } | null;
  noSafeDestination: boolean;
  blockedConnections: string[];
  explanation: string;
}

export interface RoutesOperationalSummary {
  blockedCount: number;
  atRiskCount: number;
  restrictedCount: number;
  openCount: number;
  isolatedSettlements: SettlementAccessEvaluation[];
  totalShelterOccupied: number;
  totalShelterCapacity: number;
  shelterOccupancyPct: number;
  totalTraumaBedsFree: number;
  totalTraumaBedsTotal: number;
  totalGeneralBedsFree: number;
  totalGeneralBedsTotal: number;
}

export interface RoutesSimulationState {
  corridorStatusOverrides: Record<string, CorridorStatus>;
  activeDiversionIds: string[];
  shelterOccupancies: Record<string, number>;
  hospitalBedOverrides: Record<
    string,
    { traumaFree: number; generalFree: number }
  >;
  selectedSettlementId: string;
  selectedCorridorId: string | null;
}
