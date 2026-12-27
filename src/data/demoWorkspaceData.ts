import type { RiskLevel } from './earthpulseData';

export type DemoScenarioId = 'baseline' | 'storm' | 'heat_dry';
export type DemoHazardId = 'flood' | 'heatwave' | 'drought' | 'landslide';

export interface DemoTimeSeriesPoint {
  time: string;
  rainfallMm: number;
  tempAnomalyC: number;
  soilMoisturePct: number;
  slopeWetnessIdx: number;
}

export interface DemoScenario {
  id: DemoScenarioId;
  name: string;
  shortLabel: string;
  timeframe: string;
  summary: string;
  assumptions: string[];
  cascadeNote: string;
  series: DemoTimeSeriesPoint[];
  hazardLevels: Record<DemoHazardId, { level: RiskLevel; label: string; scoreNote: string }>;
  sectorModifiers: Record<string, RiskLevel>;
}

export interface DemoHazardMetric {
  id: DemoHazardId;
  name: string;
  shortTag: string;
  summary: string;
  indicators: { label: string; value: string; delta: string; note: string }[];
  exposedSectors: string[];
  cascadeSummary: string;
  recommendedFocus: string[];
  semanticColor: string;
}

export interface DemoSector {
  id: string;
  code: string;
  name: string;
  description: string;
  populationEstimate: string;
  primaryHazard: DemoHazardId;
  secondaryHazard: DemoHazardId;
  baseRisk: RiskLevel;
  elevationProfile: string;
  assetsCount: number;
  svgPath: string;
  labelX: number;
  labelY: number;
}

export interface DemoInfraAsset {
  id: string;
  name: string;
  category: 'Power' | 'Water' | 'Transport' | 'Healthcare' | 'Shelter';
  sectorId: string;
  sectorName: string;
  primaryDriver: DemoHazardId;
  exposure: RiskLevel;
  statusNote: string;
}

export interface DemoAlert {
  id: string;
  timestamp: string;
  sector: string;
  hazard: DemoHazardId;
  severity: RiskLevel;
  title: string;
  detail: string;
}

export interface DemoRecommendation {
  id: string;
  priority: 'Immediate Review' | 'Near-Term Readiness' | 'Strategic Planning';
  hazard: DemoHazardId;
  sector: string;
  title: string;
  rationale: string;
  suggestedAction: string;
  sourceChain: string;
}

export const DEMO_META = {
  dataStamp: 'SIMULATED DATA',
  regionLabel: 'Demonstration Region',
  snapshotLabel: 'Fictional Scenario Snapshot · Cycle T+00 to T+24h',
  disclaimer:
    'All readings, alerts, assessments, and recommendations shown in this workspace are fictional simulated data created solely for demonstration and evaluation. They are not real-world observations or official warnings.',
};

export const DEMO_SECTORS: DemoSector[] = [
  {
    id: 'sec-a',
    code: 'SEC-A',
    name: 'Riverine Basin',
    description:
      'Low-lying alluvial valley bordering the demonstration river channel with dense stormwater drainage intersections.',
    populationEstimate: '~84,000 residents (simulated)',
    primaryHazard: 'flood',
    secondaryHazard: 'landslide',
    baseRisk: 'high',
    elevationProfile: 'Low basin · 12–28 m',
    assetsCount: 14,
    svgPath: 'M 44 185 L 155 152 L 245 190 L 222 288 L 95 302 L 42 248 Z',
    labelX: 142,
    labelY: 230,
  },
  {
    id: 'sec-b',
    code: 'SEC-B',
    name: 'Central Metro',
    description:
      'High-density commercial and civic corridor characterised by impervious surfaces, transit hubs, and hospital access roads.',
    populationEstimate: '~162,000 residents (simulated)',
    primaryHazard: 'heatwave',
    secondaryHazard: 'flood',
    baseRisk: 'moderate',
    elevationProfile: 'Urban plateau · 34–52 m',
    assetsCount: 22,
    svgPath: 'M 155 152 L 295 108 L 368 175 L 332 252 L 245 190 Z',
    labelX: 274,
    labelY: 175,
  },
  {
    id: 'sec-c',
    code: 'SEC-C',
    name: 'East Ridge',
    description:
      'Steep upland watershed crossed by a primary ridge highway, transmission lines, and hillside settlements.',
    populationEstimate: '~38,000 residents (simulated)',
    primaryHazard: 'landslide',
    secondaryHazard: 'flood',
    baseRisk: 'moderate',
    elevationProfile: 'Steep slope · 180–460 m',
    assetsCount: 9,
    svgPath: 'M 295 108 L 435 58 L 548 118 L 498 205 L 368 175 Z',
    labelX: 432,
    labelY: 132,
  },
  {
    id: 'sec-d',
    code: 'SEC-D',
    name: 'South Plains',
    description:
      'Peri-urban agricultural belt reliant on seasonal rainfall recharge, feeder canals, and decentralised water storage.',
    populationEstimate: '~51,000 residents (simulated)',
    primaryHazard: 'drought',
    secondaryHazard: 'heatwave',
    baseRisk: 'moderate',
    elevationProfile: 'Open plains · 48–68 m',
    assetsCount: 11,
    svgPath: 'M 245 190 L 332 252 L 456 268 L 418 338 L 222 332 L 222 288 Z',
    labelX: 332,
    labelY: 294,
  },
  {
    id: 'sec-e',
    code: 'SEC-E',
    name: 'North Watershed',
    description:
      'Forested upper catchment reservoir and upland monitoring buffer governing downstream runoff behaviour.',
    populationEstimate: '~19,000 residents (simulated)',
    primaryHazard: 'flood',
    secondaryHazard: 'drought',
    baseRisk: 'low',
    elevationProfile: 'Upper catchment · 95–210 m',
    assetsCount: 7,
    svgPath: 'M 65 92 L 198 44 L 295 108 L 155 152 Z',
    labelX: 186,
    labelY: 98,
  },
];

export const DEMO_INFRA_ASSETS: DemoInfraAsset[] = [
  {
    id: 'ast-1',
    name: 'Northbank Underpass Arterial',
    category: 'Transport',
    sectorId: 'sec-a',
    sectorName: 'Riverine Basin',
    primaryDriver: 'flood',
    exposure: 'high',
    statusNote: 'Low-lying culvert intersection flagged in simulated runoff model.',
  },
  {
    id: 'ast-2',
    name: 'Basin Substation West-02',
    category: 'Power',
    sectorId: 'sec-a',
    sectorName: 'Riverine Basin',
    primaryDriver: 'flood',
    exposure: 'high',
    statusNote: 'Perimeter elevation sits close to projected basin pooling envelope.',
  },
  {
    id: 'ast-3',
    name: 'Civic General Medical Hub',
    category: 'Healthcare',
    sectorId: 'sec-b',
    sectorName: 'Central Metro',
    primaryDriver: 'heatwave',
    exposure: 'moderate',
    statusNote: 'Cooling load sensitivity rises under extended nighttime warmth.',
  },
  {
    id: 'ast-4',
    name: 'Central Transit Exchange',
    category: 'Transport',
    sectorId: 'sec-b',
    sectorName: 'Central Metro',
    primaryDriver: 'flood',
    exposure: 'moderate',
    statusNote: 'Approach ramps share catchment outflow with adjacent plazas.',
  },
  {
    id: 'ast-5',
    name: 'Ridgeway Pass Highway',
    category: 'Transport',
    sectorId: 'sec-c',
    sectorName: 'East Ridge',
    primaryDriver: 'landslide',
    exposure: 'high',
    statusNote: 'Single-corridor connector crossing steep cut-slope strata.',
  },
  {
    id: 'ast-6',
    name: 'East Ridge Relay Tower',
    category: 'Power',
    sectorId: 'sec-c',
    sectorName: 'East Ridge',
    primaryDriver: 'landslide',
    exposure: 'moderate',
    statusNote: 'Downslope debris margin monitored conceptually under wet soil.',
  },
  {
    id: 'ast-7',
    name: 'South Feeder Water Plant',
    category: 'Water',
    sectorId: 'sec-d',
    sectorName: 'South Plains',
    primaryDriver: 'drought',
    exposure: 'high',
    statusNote: 'Simulated reserve buffer narrows during sustained deficit weeks.',
  },
  {
    id: 'ast-8',
    name: 'District Community Shelter 04',
    category: 'Shelter',
    sectorId: 'sec-b',
    sectorName: 'Central Metro',
    primaryDriver: 'heatwave',
    exposure: 'low',
    statusNote: 'Backup cooling capacity available in fictional planning baseline.',
  },
  {
    id: 'ast-9',
    name: 'Upper Catchment Spillway',
    category: 'Water',
    sectorId: 'sec-e',
    sectorName: 'North Watershed',
    primaryDriver: 'flood',
    exposure: 'low',
    statusNote: 'Operating within normal simulated buffer across baseline cycle.',
  },
];

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'baseline',
    name: 'Baseline Conditions',
    shortLabel: 'Baseline',
    timeframe: 'Simulated Next 24 Hours',
    summary:
      'Moderate seasonal precipitation approaching an already warm metropolitan corridor, with localized drainage pressure in Riverine Basin.',
    assumptions: [
      'Moderate convective bands passing over North Watershed & Riverine Basin.',
      'Warm daytime surface temperatures persisting across Central Metro.',
      'Typical seasonal soil moisture deficit across South Plains.',
    ],
    cascadeNote:
      'Localized waterlogging may briefly slow transit near Northbank Underpass if peak rainfall overlaps evening demand.',
    series: [
      { time: '00h', rainfallMm: 6, tempAnomalyC: 1.4, soilMoisturePct: 54, slopeWetnessIdx: 38 },
      { time: '04h', rainfallMm: 11, tempAnomalyC: 1.2, soilMoisturePct: 57, slopeWetnessIdx: 42 },
      { time: '08h', rainfallMm: 18, tempAnomalyC: 1.9, soilMoisturePct: 62, slopeWetnessIdx: 48 },
      { time: '12h', rainfallMm: 14, tempAnomalyC: 2.6, soilMoisturePct: 60, slopeWetnessIdx: 46 },
      { time: '16h', rainfallMm: 22, tempAnomalyC: 2.4, soilMoisturePct: 66, slopeWetnessIdx: 53 },
      { time: '20h', rainfallMm: 15, tempAnomalyC: 1.8, soilMoisturePct: 64, slopeWetnessIdx: 51 },
      { time: '24h', rainfallMm: 9, tempAnomalyC: 1.5, soilMoisturePct: 61, slopeWetnessIdx: 47 },
    ],
    hazardLevels: {
      flood: {
        level: 'moderate',
        label: 'Moderate',
        scoreNote: 'Localized basin drainage stress',
      },
      heatwave: {
        level: 'moderate',
        label: 'Moderate',
        scoreNote: 'Elevated urban afternoon heat',
      },
      drought: {
        level: 'low',
        label: 'Low–Moderate',
        scoreNote: 'Seasonal plains dryness',
      },
      landslide: {
        level: 'moderate',
        label: 'Moderate',
        scoreNote: 'Watch steep cut-slopes after rain',
      },
    },
    sectorModifiers: {
      'sec-a': 'moderate',
      'sec-b': 'moderate',
      'sec-c': 'moderate',
      'sec-d': 'low',
      'sec-e': 'low',
    },
  },
  {
    id: 'storm',
    name: 'Intensified Storm Surge',
    shortLabel: 'Heavy Storm',
    timeframe: 'Simulated 24h Stress Test',
    summary:
      'Compounding heavy rainfall cell stalls over saturated upland slopes, elevating runoff into Riverine Basin and pore pressure on East Ridge.',
    assumptions: [
      'Sustained rainfall peaks above 42 mm/hr in fictional upper catchment.',
      'High antecedent moisture limits natural ground absorption.',
      'Concurrent runoff pressure along basin underpasses and hillside culverts.',
    ],
    cascadeNote:
      'Simulated chain links heavy rainfall to drainage overflow, road closures in Riverine Basin, and temporary East Ridge corridor restrictions.',
    series: [
      { time: '00h', rainfallMm: 14, tempAnomalyC: 0.6, soilMoisturePct: 68, slopeWetnessIdx: 56 },
      { time: '04h', rainfallMm: 26, tempAnomalyC: 0.4, soilMoisturePct: 76, slopeWetnessIdx: 65 },
      { time: '08h', rainfallMm: 39, tempAnomalyC: 0.2, soilMoisturePct: 84, slopeWetnessIdx: 76 },
      { time: '12h', rainfallMm: 46, tempAnomalyC: 0.1, soilMoisturePct: 90, slopeWetnessIdx: 84 },
      { time: '16h', rainfallMm: 35, tempAnomalyC: 0.3, soilMoisturePct: 88, slopeWetnessIdx: 81 },
      { time: '20h', rainfallMm: 24, tempAnomalyC: 0.5, soilMoisturePct: 83, slopeWetnessIdx: 74 },
      { time: '24h', rainfallMm: 16, tempAnomalyC: 0.6, soilMoisturePct: 79, slopeWetnessIdx: 68 },
    ],
    hazardLevels: {
      flood: {
        level: 'critical',
        label: 'Critical (Sim)',
        scoreNote: 'Widespread basin pooling possible',
      },
      heatwave: {
        level: 'low',
        label: 'Low',
        scoreNote: 'Suppressed by dense cloud cover',
      },
      drought: {
        level: 'low',
        label: 'Low',
        scoreNote: 'Short-term moisture surplus',
      },
      landslide: {
        level: 'high',
        label: 'High (Sim)',
        scoreNote: 'Elevated East Ridge slope risk',
      },
    },
    sectorModifiers: {
      'sec-a': 'critical',
      'sec-b': 'high',
      'sec-c': 'high',
      'sec-d': 'moderate',
      'sec-e': 'moderate',
    },
  },
  {
    id: 'heat_dry',
    name: 'Compounding Heat & Dryness',
    shortLabel: 'Heat & Drought',
    timeframe: 'Simulated Multi-Day Ridge',
    summary:
      'Extended dry high-pressure system depletes South Plains root-zone moisture while amplifying overnight heat retention across Central Metro.',
    assumptions: [
      'Negligible rainfall across all five fictional demonstration sectors.',
      'Surface temperature anomaly climbs above +4.5 °C during peak hours.',
      'Reduced canopy evaporation intensifies cooling demand on power feeders.',
    ],
    cascadeNote:
      'Simulated chain links rainfall deficit and soil drying to elevated heat amplification, utility load strain, and water-reserve pressure.',
    series: [
      { time: '00h', rainfallMm: 0, tempAnomalyC: 3.1, soilMoisturePct: 32, slopeWetnessIdx: 18 },
      { time: '04h', rainfallMm: 0, tempAnomalyC: 2.9, soilMoisturePct: 31, slopeWetnessIdx: 17 },
      { time: '08h', rainfallMm: 1, tempAnomalyC: 3.8, soilMoisturePct: 29, slopeWetnessIdx: 16 },
      { time: '12h', rainfallMm: 0, tempAnomalyC: 4.9, soilMoisturePct: 26, slopeWetnessIdx: 15 },
      { time: '16h', rainfallMm: 0, tempAnomalyC: 5.2, soilMoisturePct: 24, slopeWetnessIdx: 14 },
      { time: '20h', rainfallMm: 0, tempAnomalyC: 4.3, soilMoisturePct: 23, slopeWetnessIdx: 14 },
      { time: '24h', rainfallMm: 0, tempAnomalyC: 3.7, soilMoisturePct: 22, slopeWetnessIdx: 13 },
    ],
    hazardLevels: {
      flood: {
        level: 'low',
        label: 'Low',
        scoreNote: 'Negligible runoff anticipated',
      },
      heatwave: {
        level: 'critical',
        label: 'Critical (Sim)',
        scoreNote: 'Persistent urban heat retention',
      },
      drought: {
        level: 'high',
        label: 'High (Sim)',
        scoreNote: 'Acute plains moisture deficit',
      },
      landslide: {
        level: 'low',
        label: 'Low',
        scoreNote: 'Dry slope profile baseline',
      },
    },
    sectorModifiers: {
      'sec-a': 'moderate',
      'sec-b': 'critical',
      'sec-c': 'low',
      'sec-d': 'high',
      'sec-e': 'moderate',
    },
  },
];

export const DEMO_HAZARD_METRICS: DemoHazardMetric[] = [
  {
    id: 'flood',
    name: 'Flood Risk Assessment',
    shortTag: 'Hydrological · Basin & Drainage',
    summary:
      'Simulated evaluation linking catchment rainfall accumulation, drainage conveyance load, and low-lying arterial exposure.',
    indicators: [
      { label: 'Simulated Peak Rainfall', value: '22 mm/h', delta: '+6 vs avg', note: 'Baseline scenario peak' },
      { label: 'Catchment Saturation', value: '66%', delta: '+12% 24h', note: 'Simulated topsoil proxy' },
      { label: 'Drainage Headroom', value: '31%', delta: 'Narrowing', note: 'Riverine Basin conduits' },
      { label: 'Corridors Monitored', value: '04', delta: '2 priority', note: 'Low-elevation links' },
    ],
    exposedSectors: ['Riverine Basin', 'Central Metro', 'North Watershed'],
    cascadeSummary:
      'Runoff exceedance in Riverine Basin can trigger standing water at Northbank Underpass, affecting access toward Central Metro emergency hubs.',
    recommendedFocus: [
      'Review drainage clearance status near Northbank Underpass.',
      'Confirm contingency rerouting options for Basin Substation West-02.',
      'Maintain observation on North Watershed upper spillway inflow.',
    ],
    semanticColor: '#569E6B',
  },
  {
    id: 'heatwave',
    name: 'Heatwave Monitoring',
    shortTag: 'Thermal · Surface & Canopy',
    summary:
      'Simulated urban heat-island assessment tracking daytime surface anomalies, nighttime cooling margin, and canopy gaps.',
    indicators: [
      { label: 'Surface Temp Anomaly', value: '+2.6 °C', delta: 'Diurnal peak', note: 'Central Metro sector' },
      { label: 'Overnight Relief Margin', value: 'Low', delta: 'Narrowing', note: 'Dense built surfaces' },
      { label: 'Canopy Shade Deficit', value: '41%', delta: 'Elevated', note: 'Simulated ward index' },
      { label: 'Sensitive Facilities', value: '06', delta: 'Monitored', note: 'Healthcare & transit' },
    ],
    exposedSectors: ['Central Metro', 'South Plains'],
    cascadeSummary:
      'Sustained urban heat elevates cooling demand on electrical distribution assets while reducing thermal comfort margins for outdoor transit corridors.',
    recommendedFocus: [
      'Verify cooling continuity assumptions at Civic General Medical Hub.',
      'Map shaded rest intervals for Central Metro daytime maintenance.',
      'Monitor evening power-load sensitivity across substations.',
    ],
    semanticColor: '#D48046',
  },
  {
    id: 'drought',
    name: 'Drought Indicators',
    shortTag: 'Moisture · Soil & Reserve',
    summary:
      'Simulated slow-onset moisture balance analysis covering seasonal rainfall departure, root-zone stress, and water reserves.',
    indicators: [
      { label: '30-Day Rain Deficit', value: '-24%', delta: 'Seasonal', note: 'South Plains sector' },
      { label: 'Root-Zone Moisture', value: '54%', delta: '-4% wk', note: 'Baseline average' },
      { label: 'Vegetation Stress Proxy', value: '0.42', delta: 'Watch', note: 'Fictional NDVI delta' },
      { label: 'Reserve Buffer', value: '68%', delta: 'Moderate', note: 'South Feeder Plant' },
    ],
    exposedSectors: ['South Plains', 'North Watershed'],
    cascadeSummary:
      'Prolonged dryness depletes reserve margins for South Feeder Water Plant and can harden topsoil, worsening surface runoff during future storms.',
    recommendedFocus: [
      'Review seasonal water-reserve allocation options for South Plains.',
      'Track dry-to-wet permeability shifts ahead of monsoon transitions.',
      'Coordinate agricultural advisory briefings with local partners.',
    ],
    semanticColor: '#D1B159',
  },
  {
    id: 'landslide',
    name: 'Landslide Susceptibility',
    shortTag: 'Terrain · Slope & Cover',
    summary:
      'Simulated slope-stability screening combining antecedent precipitation wetness, terrain gradient, and highway cut-slope exposure.',
    indicators: [
      { label: 'Slope Wetness Index', value: '53 / 100', delta: '+15 16h', note: 'East Ridge baseline' },
      { label: 'Priority Slope Corridors', value: '03', delta: 'Watch', note: 'Steep > 28° zones' },
      { label: 'Canopy Anchor Rating', value: 'Moderate', delta: 'Mixed cover', note: 'Simulated survey' },
      { label: 'Lifeline Intersections', value: '02', delta: 'Single-link', note: 'Highway & relay' },
    ],
    exposedSectors: ['East Ridge', 'Riverine Basin'],
    cascadeSummary:
      'Accumulating hillside wetness along Ridgeway Pass Highway increases the chance of debris slowing access or impairing East Ridge relay links.',
    recommendedFocus: [
      'Prioritise visual slope inspections after multi-hour rain bursts.',
      'Document alternative ridge access routes for utility crews.',
      'Track culvert discharge stability along cut-slope retaining walls.',
    ],
    semanticColor: '#B85A52',
  },
];

export const DEMO_ALERTS: DemoAlert[] = [
  {
    id: 'al-1',
    timestamp: 'Simulated · 14:20',
    sector: 'Riverine Basin',
    hazard: 'flood',
    severity: 'high',
    title: 'Drainage conveyance margin narrowing near Northbank',
    detail:
      'Fictional precipitation band intersects already moist catchment soils; underpass pooling becomes plausible during peak inflow.',
  },
  {
    id: 'al-2',
    timestamp: 'Simulated · 13:45',
    sector: 'Central Metro',
    hazard: 'heatwave',
    severity: 'moderate',
    title: 'Elevated land surface warmth persisting into evening',
    detail:
      'Illustrative thermal index indicates reduced overnight cooling across high-density impervious zones.',
  },
  {
    id: 'al-3',
    timestamp: 'Simulated · 12:10',
    sector: 'East Ridge',
    hazard: 'landslide',
    severity: 'moderate',
    title: 'Antecedent wetness approaching slope watch band',
    detail:
      'Simulated soil saturation along Ridgeway Pass Highway warrants contextual monitoring if rainfall intensifies.',
  },
  {
    id: 'al-4',
    timestamp: 'Simulated · 09:30',
    sector: 'South Plains',
    hazard: 'drought',
    severity: 'low',
    title: 'Seasonal rainfall departure remains under review',
    detail:
      'Demonstration reserve tracking flags steady evaporative demand ahead of projected dry intervals.',
  },
  {
    id: 'al-5',
    timestamp: 'Simulated · 08:15',
    sector: 'North Watershed',
    hazard: 'flood',
    severity: 'low',
    title: 'Upper catchment spillway inflow within normal band',
    detail:
      'No simulated threshold exceedance observed during morning baseline check.',
  },
];

export const DEMO_RECOMMENDATIONS: DemoRecommendation[] = [
  {
    id: 'rec-1',
    priority: 'Immediate Review',
    hazard: 'flood',
    sector: 'Riverine Basin',
    title: 'Inspect Northbank Underpass drainage grates & pump readiness',
    rationale:
      'Simulated chain links elevated catchment saturation with potential arterial disruption near Basin Substation West-02.',
    suggestedAction: 'Add corridor to next scheduled field inspection briefing (human sign-off required).',
    sourceChain: 'Heavy Rainfall → Drainage Stress → Road Disruption',
  },
  {
    id: 'rec-2',
    priority: 'Immediate Review',
    hazard: 'landslide',
    sector: 'East Ridge',
    title: 'Confirm secondary access routing past Ridgeway Pass cut-slopes',
    rationale:
      'Single-link dependency means any debris event could temporarily delay utility maintenance access.',
    suggestedAction: 'Verify contingency route map during routine operations review.',
    sourceChain: 'Slope Saturation → Ground Movement → Lifeline Interruption',
  },
  {
    id: 'rec-3',
    priority: 'Near-Term Readiness',
    hazard: 'heatwave',
    sector: 'Central Metro',
    title: 'Brief cooling-load resilience assumptions for Civic General Medical Hub',
    rationale:
      'Multi-day urban surface warmth compounds afternoon electricity demand alongside dense canopy gaps.',
    suggestedAction: 'Cross-check utility backup readiness notes with facility liaison.',
    sourceChain: 'Thermal Anomaly → Heat Amplification → Utility Strain',
  },
  {
    id: 'rec-4',
    priority: 'Strategic Planning',
    hazard: 'drought',
    sector: 'South Plains',
    title: 'Assess dry-to-wet soil permeability shift ahead of next season',
    rationale:
      'Extended dry periods reduce topsoil infiltration, raising rapid runoff risk when seasonal storms return.',
    suggestedAction: 'Include retention-basin options in long-horizon resilience briefing.',
    sourceChain: 'Rainfall Deficit → Soil Moisture Drop → Reserve Strain',
  },
];

export const DEMO_ACTIVITY_LOG = [
  {
    id: 'act-1',
    time: 'Sim · 14:25',
    actor: 'EarthWatch (Demo)',
    message: 'Refreshed fictional basin moisture snapshot for Demonstration Region.',
  },
  {
    id: 'act-2',
    time: 'Sim · 13:50',
    actor: 'ChainReaction (Demo)',
    message: 'Flagged rainfall-to-transit dependency link in Riverine Basin pathway.',
  },
  {
    id: 'act-3',
    time: 'Sim · 12:15',
    actor: 'GeoRisk (Demo)',
    message: 'Mapped 9 illustrative critical assets against current scenario envelopes.',
  },
  {
    id: 'act-4',
    time: 'Sim · 10:05',
    actor: 'ActionPulse (Demo)',
    message: 'Prepared 4 simulated preparedness considerations for analyst review.',
  },
];
