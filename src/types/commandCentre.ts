export type OperatingMode = 'simulation' | 'live';

export type DataProvenance = 'observed' | 'derived' | 'model_prediction' | 'simulated';

export type ThreatClassification = 'NORMAL' | 'WATCH' | 'CRITICAL';

export type HazardSeverity = 'low' | 'moderate' | 'high' | 'critical';

export type HazardCategory = 'flood' | 'landslide' | 'heatwave' | 'drought' | 'wildfire';

export type PriorityTier = 'P1' | 'P2' | 'P3';

export type InfrastructureCategory = 'hospital' | 'highway' | 'dam' | 'power' | 'water';

export type MapLayerId =
  | 'heatmap'
  | 'infrastructure'
  | 'settlements'
  | 'corridors'
  | 'hazardZones';

export type LatLng = [number, number];

export interface TelemetryReading {
  value: number;
  unit: string;
  source: string;
  timestamp: string;
  status: 'fresh' | 'stale' | 'unavailable';
  provenance: DataProvenance;
}

export interface RiskZoneDefinition {
  id: string;
  code: string;
  name: string;
  sector: string;
  primaryHazard: HazardCategory;
  center: LatLng;
  polygon: LatLng[];
  radiusMeters: number;
  baseline: {
    rainfallMm: number; // 24h cumulative mm
    soilMoisturePct: number; // % saturation
    temperatureC: number; // °C daytime peak
    elevationM: number; // m ASL
    slopeDeg: number; // degrees
    vegetationIdx: number; // 0.0 - 1.0 NDVI-equivalent
    drySpellDays: number; // consecutive days < 2mm
  };
  susceptibility: {
    floodWeight: number;
    landslideWeight: number;
    heatWeight: number;
    droughtWeight: number;
    wildfireWeight: number;
  };
  terrainContext: string;
  baselineTimestamp: string;
  dataSource: string;
  dataConfidencePct: number;
}

export interface CriticalInfrastructure {
  id: string;
  name: string;
  category: InfrastructureCategory;
  coordinates: LatLng;
  zoneId: string;
  criticalityWeight: number; // 1-3
  capacityNote: string;
  ownerAgency: string;
}

export interface Settlement {
  id: string;
  name: string;
  coordinates: LatLng;
  zoneId: string;
  population: number;
  elevationM: number;
  dependencies: string[]; // e.g. ["NH-7 Corridor", "District Hospital North"]
}

export interface TransportCorridor {
  id: string;
  name: string;
  code: string;
  type: 'National Highway' | 'State Highway' | 'Supply Track';
  coordinates: LatLng[];
  intersectingZoneIds: string[];
  impactedSettlementIds: string[];
  alternativeRouteNote: string;
  hazardVulnerability: HazardCategory;
}

export interface SimulationParams {
  additionalRainfallMm: number; // 0 to +160
  temperatureDeltaC: number; // 0 to +8
  drySpellDaysDelta: number; // 0 to +21
}

export interface ScenarioPreset {
  id: 'baseline' | 'cloudburst' | 'heatwave' | 'drought' | 'compound';
  label: string;
  shortLabel: string;
  description: string;
  params: SimulationParams;
}

export interface EvaluatedZone {
  zoneId: string;
  riskScore: number; // 0 - 100
  severity: HazardSeverity;
  primaryHazard: HazardCategory;
  dominantHazardLabel: string;
  estimatedLikelihoodPct: number; // likelihood of hazard trigger occurring (distinct from confidence)
  confidencePct: number; // model/data confidence in the assessment
  confidenceLabel: 'High' | 'Moderate' | 'Low';
  simulatedRainfallMm: number;
  simulatedSoilMoisturePct: number;
  simulatedTemperatureC: number;
  simulatedDrySpellDays: number;
  simulatedVegetationIdx: number;
  isHotspot: boolean; // score >= 55
  triggerSummary: string;
  thresholdNote: string;
  contributingScores: Record<HazardCategory, number>;
}

export interface CascadeNodeData {
  id: string;
  step: number;
  stageLabel: string;
  title: string;
  measurement: string;
  severity: HazardSeverity;
  explanation: string;
  precedingTrigger: string;
  downstreamConsequence: string;
  supportingData: string;
  likelihoodPct: number;
  confidencePct: number;
  provenance: DataProvenance;
}

export interface ChainReactionPathway {
  zoneId: string;
  zoneName: string;
  headline: string;
  triggerCondition: string;
  configuredThreshold: string;
  currentValue: string;
  estimatedLikelihoodPct: number;
  confidencePct: number;
  confidenceLabel: 'High' | 'Moderate' | 'Low';
  dataSource: string;
  whyItMatters: string;
  nodes: CascadeNodeData[];
}

export interface ExposedAssetSummary {
  settlements: Settlement[];
  highways: TransportCorridor[];
  criticalFacilities: CriticalInfrastructure[];
  waterAssets: CriticalInfrastructure[];
  allExposedInfrastructure: CriticalInfrastructure[];
}

export interface CommandSummary {
  threatLevel: ThreatClassification;
  overallScore: number;
  highestHazardLabel: string;
  highestZoneId: string;
  highestZoneName: string;
  activeHotspotIds: string[];
  activeHotspotCount: number;
  exposedAssets: ExposedAssetSummary;
  lastUpdated: string;
}

export interface PreparednessRecommendation {
  id: string;
  text: string;
  rationale: string;
  department: string;
  supportingIndicator: string;
}

export interface PriorityQueueItem {
  zoneId: string;
  zoneCode: string;
  zoneName: string;
  sector: string;
  hazardLabel: string;
  riskScore: number;
  priorityScore: number;
  estimatedLikelihoodPct: number;
  confidencePct: number;
  priority: PriorityTier;
  exposedPopulation: number;
  exposedSettlementNames: string[];
  exposedInfrastructureNames: string[];
  cascadingConsequenceCount: number;
  status: 'PENDING REVIEW' | 'ACKNOWLEDGED' | 'ADVISORY SIMULATED';
  recommendations: PreparednessRecommendation[];
  rankingFactors: {
    severityWeight: number;
    likelihoodWeight: number;
    populationWeight: number;
    infrastructureWeight: number;
    cascadeWeight: number;
    confidenceWeight: number;
  };
}

export interface ScenarioComparisonResult {
  baselineScore: number;
  scenarioScore: number;
  scoreDelta: number;
  baselineHotspots: number;
  scenarioHotspots: number;
  newlyAffectedZones: string[];
  baselineExposedPopulation: number;
  scenarioExposedPopulation: number;
  populationDelta: number;
  baselineExposedInfraCount: number;
  scenarioExposedInfraCount: number;
  infraDelta: number;
  newCascadingImpacts: string[];
}

export interface ActivityLogEntry {
  id: string;
  action: string;
  zoneId: string | null;
  zoneName: string;
  actorRole: string;
  actorName: string;
  timestamp: string;
  mode: OperatingMode;
  status: 'LOGGED' | 'ACKNOWLEDGED' | 'SIMULATED' | 'RESET';
  note?: string;
}

export interface LiveWeatherSnapshot {
  status: 'idle' | 'loading' | 'ready' | 'stale' | 'error';
  source: string;
  fetchedAt: string | null;
  observationTime: string | null;
  coordinates: LatLng;
  temperatureC: number | null;
  precipitationMm: number | null;
  relativeHumidityPct: number | null;
  windSpeedKmh: number | null;
  errorMessage: string | null;
  unavailableVariables: string[];
}
