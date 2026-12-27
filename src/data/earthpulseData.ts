export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface NavItem {
  label: string;
  href: string;
  sectionId: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home', sectionId: 'home' },
  { label: 'Our Intelligence', href: '#our-intelligence', sectionId: 'our-intelligence' },
  { label: 'How It Works', href: '#how-it-works', sectionId: 'how-it-works' },
  { label: 'Multi-Hazard Approach', href: '#multi-hazard', sectionId: 'multi-hazard' },
  { label: 'Impact', href: '#impact', sectionId: 'impact' },
];

export interface CrisisStep {
  id: string;
  stage: string;
  label: string;
  summary: string;
  nextRelationship: string;
  signal: string;
  risk: RiskLevel;
  riskLabel: string;
}

export interface CrisisPathway {
  id: string;
  title: string;
  triggerContext: string;
  disclaimer: string;
  steps: CrisisStep[];
}

export const CRISIS_PATHWAYS: CrisisPathway[] = [
  {
    id: 'hydro',
    title: 'Hydrological Cascade',
    triggerContext: 'Sustained convective rainfall across saturated urban basins',
    disclaimer:
      'Illustrative demonstration pathway — possible progression, not a guaranteed outcome or official warning.',
    steps: [
      {
        id: 'rain',
        stage: '01',
        label: 'Heavy Rainfall',
        summary:
          'Short-duration precipitation intensity approaches or exceeds typical municipal catchment absorption rates.',
        nextRelationship:
          'When antecedent soil is already wet, excess surface water may rapidly shift into engineered drainage networks.',
        signal: 'Precipitation Rate · Radar Drift',
        risk: 'low',
        riskLabel: 'Baseline Signal',
      },
      {
        id: 'drainage',
        stage: '02',
        label: 'Drainage Stress',
        summary:
          'Stormwater conduits, culverts, and retention basins move closer to peak conveyance capacity.',
        nextRelationship:
          'Localized bottlenecks or debris obstructions can cause runoff to back up toward low-elevation corridors.',
        signal: 'Catchment Load · Soil Saturation',
        risk: 'moderate',
        riskLabel: 'Moderate Stress',
      },
      {
        id: 'waterlogging',
        stage: '03',
        label: 'Waterlogging',
        summary:
          'Standing runoff may accumulate across depression basins, underpasses, and poorly drained arterial stretches.',
        nextRelationship:
          'Pooled water along primary connectors can progressively slow traffic and complicate emergency routing.',
        signal: 'Elevation Gradient · Surface Pooling',
        risk: 'high',
        riskLabel: 'High Susceptibility',
      },
      {
        id: 'roads',
        stage: '04',
        label: 'Road Disruption',
        summary:
          'Key transit arteries, junctions, and service access corridors face elevated likelihood of temporary interruption.',
        nextRelationship:
          'Restricted mobility can delay municipal maintenance crews and reduce access to essential civic facilities.',
        signal: 'Corridor Exposure · Reroute Load',
        risk: 'high',
        riskLabel: 'High Exposure',
      },
      {
        id: 'community',
        stage: '05',
        label: 'Community Exposure',
        summary:
          'Adjacent neighbourhoods and critical services may experience compounding operational and accessibility pressures.',
        nextRelationship:
          'End of illustrative cascade — informs where monitoring, inspection, and readiness briefings may focus.',
        signal: 'Population Density · Facility Reach',
        risk: 'critical',
        riskLabel: 'Critical Attention',
      },
    ],
  },
  {
    id: 'thermal',
    title: 'Thermal & Dryness Cascade',
    triggerContext: 'Extended high-pressure ridge overlapping depleted surface moisture',
    disclaimer:
      'Illustrative demonstration pathway — possible progression, not a guaranteed outcome or official warning.',
    steps: [
      {
        id: 'deficit',
        stage: '01',
        label: 'Rainfall Deficit',
        summary:
          'Multi-week precipitation anomalies gradually reduce recharge across reservoirs and topsoil layers.',
        nextRelationship:
          'Lower recharge reduces available moisture for evaporative cooling during subsequent warm periods.',
        signal: 'Seasonal Anomaly · Evaporative Demand',
        risk: 'moderate',
        riskLabel: 'Moderate Signal',
      },
      {
        id: 'moisture',
        stage: '02',
        label: 'Soil Moisture Drop',
        summary:
          'Root-zone dryness stresses urban vegetation and accelerates daytime landscape heating.',
        nextRelationship:
          'Dry surfaces absorb and re-emit solar radiation more intensely, potentially amplifying local warmth.',
        signal: 'Topsoil Index · Vegetation Stress',
        risk: 'moderate',
        riskLabel: 'Moderate Stress',
      },
      {
        id: 'heat',
        stage: '03',
        label: 'Heat Amplification',
        summary:
          'Impervious surfaces retain radiant heat across successive diurnal cycles, narrowing nighttime recovery.',
        nextRelationship:
          'Sustained warmth can raise simultaneous cooling demand on electrical distribution and water reserves.',
        signal: 'Surface Temp · Nighttime Retention',
        risk: 'high',
        riskLabel: 'High Susceptibility',
      },
      {
        id: 'utility',
        stage: '04',
        label: 'Utility & Crop Strain',
        summary:
          'Cooling electricity loads rise alongside heightened irrigation requirements and reserve management pressure.',
        nextRelationship:
          'Strained infrastructure can reduce thermal relief margins for dense or lower-canopy districts.',
        signal: 'Demand Curve · Water Reserves',
        risk: 'high',
        riskLabel: 'High Exposure',
      },
      {
        id: 'vulnerable',
        stage: '05',
        label: 'Community Exposure',
        summary:
          'Outdoor workers, older residents, and heat-sensitive neighbourhoods may warrant targeted preparedness support.',
        nextRelationship:
          'End of illustrative cascade — highlights priority locations for cooling access and monitoring.',
        signal: 'Shelter Access · Thermal Risk Zone',
        risk: 'critical',
        riskLabel: 'Critical Attention',
      },
    ],
  },
  {
    id: 'slope',
    title: 'Terrain Instability Cascade',
    triggerContext: 'Persistent precipitation falling on steep, altered hillside corridors',
    disclaimer:
      'Illustrative demonstration pathway — possible progression, not a guaranteed outcome or official warning.',
    steps: [
      {
        id: 'antecedent',
        stage: '01',
        label: 'Prolonged Rainfall',
        summary:
          'Antecedent moisture accumulates within layered hillside soil profiles and natural fracture zones.',
        nextRelationship:
          'Ongoing infiltration increases subsurface water weight, particularly across steep or sparse-canopy slopes.',
        signal: 'Cumulative Depth · Duration Index',
        risk: 'low',
        riskLabel: 'Baseline Signal',
      },
      {
        id: 'pore',
        stage: '02',
        label: 'Slope Saturation',
        summary:
          'Reduced root reinforcement and steep terrain gradients can elevate subsurface pore pressure.',
        nextRelationship:
          'When internal friction drops below gravitational shear, shallow ground movement becomes more plausible.',
        signal: 'Slope Angle · Land Cover',
        risk: 'moderate',
        riskLabel: 'Moderate Stress',
      },
      {
        id: 'instability',
        stage: '03',
        label: 'Ground Movement Risk',
        summary:
          'Localized soil creep or shallow debris slides may develop near road cuts and drainage channels.',
        nextRelationship:
          'Material displaced downslope can intersect highways, culverts, and utility pole corridors.',
        signal: 'Terrain Profile · Soil Composition',
        risk: 'high',
        riskLabel: 'High Susceptibility',
      },
      {
        id: 'corridor',
        stage: '04',
        label: 'Lifeline Interruption',
        summary:
          'Hillside roads, power lines, and raw-water mains crossing susceptible chutes risk temporary disruption.',
        nextRelationship:
          'Single-link corridor closures can limit supply movement and emergency vehicle access into valley communities.',
        signal: 'Road Cut Exposure · Utility Proximity',
        risk: 'high',
        riskLabel: 'High Exposure',
      },
      {
        id: 'isolation',
        stage: '05',
        label: 'Community Exposure',
        summary:
          'Downslope and upstream settlements face elevated isolation considerations when redundant routes are limited.',
        nextRelationship:
          'End of illustrative cascade — supports slope inspection priorities and alternate routing plans.',
        signal: 'Access Redundancy · Evacuation Links',
        risk: 'critical',
        riskLabel: 'Critical Attention',
      },
    ],
  },
];

export type EngineCategory =
  | 'trigger'
  | 'hazard'
  | 'infrastructure'
  | 'community'
  | 'action';

export interface EngineNode {
  id: string;
  label: string;
  shortLabel: string;
  category: EngineCategory;
  categoryLabel: string;
  x: number;
  y: number;
  description: string;
  inputs: string[];
  significance: string;
  evidencePlaceholder: string;
  pathwaySample: string[];
}

export interface EngineEdge {
  from: string;
  to: string;
  weight?: 'primary' | 'secondary';
}

export const ENGINE_COLUMNS: { id: EngineCategory; title: string; x: number }[] = [
  { id: 'trigger', title: 'Environmental Triggers', x: 110 },
  { id: 'hazard', title: 'Potential Hazards', x: 330 },
  { id: 'infrastructure', title: 'Infrastructure Impacts', x: 560 },
  { id: 'community', title: 'Community Exposure', x: 780 },
  { id: 'action', title: 'Preparedness Actions', x: 990 },
];

export const ENGINE_NODES: EngineNode[] = [
  {
    id: 'n-rain',
    label: 'Intense Precipitation',
    shortLabel: 'Rainfall Shift',
    category: 'trigger',
    categoryLabel: 'Environmental Trigger',
    x: 110,
    y: 120,
    description:
      'Monitors sustained rainfall accumulation, storm intensity shifts, and antecedent catchment wetness before runoff peaks.',
    inputs: ['Precipitation intensity', 'Catchment moisture baseline', 'Seasonal departure'],
    significance:
      'Acts as a primary catalyst for both rapid hydrological runoff and progressive slope saturation.',
    evidencePlaceholder: 'Illustrative placeholder · Conceptual evidence link (Moderate–High)',
    pathwaySample: ['n-rain', 'n-flood', 'n-transit', 'n-urban', 'n-monitor'],
  },
  {
    id: 'n-temp',
    label: 'Thermal Anomaly',
    shortLabel: 'Thermal Rise',
    category: 'trigger',
    categoryLabel: 'Environmental Trigger',
    x: 110,
    y: 265,
    description:
      'Tracks multi-day surface temperature anomalies, elevated nighttime lows, and atmospheric persistence patterns.',
    inputs: ['Land surface temperature', 'Diurnal cooling margin', 'Urban canopy index'],
    significance:
      'Compounds landscape drying rates while elevating cooling and physiological demand.',
    evidencePlaceholder: 'Illustrative placeholder · Conceptual evidence link (Moderate–High)',
    pathwaySample: ['n-temp', 'n-heat', 'n-grid', 'n-facilities', 'n-stage'],
  },
  {
    id: 'n-terrain',
    label: 'Terrain & Cover Shift',
    shortLabel: 'Terrain & Soil',
    category: 'trigger',
    categoryLabel: 'Environmental Trigger',
    x: 110,
    y: 410,
    description:
      'Evaluates soil moisture depletion, slope steepness, impermeable expansion, and vegetation resilience across regions.',
    inputs: ['Slope gradient data', 'Vegetation cover loss', 'Soil infiltration class'],
    significance:
      'Shapes whether atmospheric shifts translate into absorption or rapid cascading surface exposure.',
    evidencePlaceholder: 'Illustrative placeholder · Conceptual evidence link (High)',
    pathwaySample: ['n-terrain', 'n-landslide', 'n-transit', 'n-urban', 'n-policy'],
  },
  {
    id: 'n-flood',
    label: 'Flood Susceptibility',
    shortLabel: 'Flooding',
    category: 'hazard',
    categoryLabel: 'Potential Hazard',
    x: 330,
    y: 105,
    description:
      'Identifies where drainage stress and basin topography converge to create plausible waterlogging or riverine overflow.',
    inputs: ['Upstream rainfall', 'Drainage network density', 'Elevation depressions'],
    significance:
      'Frequently overlaps with transport corridors, substations, and low-lying residential zones.',
    evidencePlaceholder: 'Illustrative placeholder · Multi-factor terrain overlap (Pending real data)',
    pathwaySample: ['n-rain', 'n-flood', 'n-water', 'n-facilities', 'n-stage'],
  },
  {
    id: 'n-heat',
    label: 'Heatwave Stress',
    shortLabel: 'Heatwave',
    category: 'hazard',
    categoryLabel: 'Potential Hazard',
    x: 330,
    y: 225,
    description:
      'Maps intensifying thermal exposure windows across dense urban districts and sensitive ecological zones.',
    inputs: ['Radiant heat load', 'Impervious surface ratio', 'Humidity factor'],
    significance:
      'Can degrade infrastructure efficiency while raising demand on cooling and emergency health services.',
    evidencePlaceholder: 'Illustrative placeholder · Surface thermal trend review (Pending real data)',
    pathwaySample: ['n-temp', 'n-heat', 'n-grid', 'n-urban', 'n-monitor'],
  },
  {
    id: 'n-drought',
    label: 'Drought Conditions',
    shortLabel: 'Drought',
    category: 'hazard',
    categoryLabel: 'Potential Hazard',
    x: 330,
    y: 345,
    description:
      'Assesses compounding rainfall deficits, declining root-zone moisture, and vegetation water stress indicators.',
    inputs: ['Moisture deficit depth', 'Reservoir trend proxy', 'Vegetation stress index'],
    significance:
      'Creates slow-onset stress on water security and alters ground permeability prior to heavy storms.',
    evidencePlaceholder: 'Illustrative placeholder · Seasonal deficit baseline (Pending real data)',
    pathwaySample: ['n-terrain', 'n-drought', 'n-water', 'n-urban', 'n-policy'],
  },
  {
    id: 'n-landslide',
    label: 'Landslide Potential',
    shortLabel: 'Landslide',
    category: 'hazard',
    categoryLabel: 'Potential Hazard',
    x: 330,
    y: 460,
    description:
      'Connects steep terrain geometry with soil saturation and land cover vulnerability to locate susceptible slopes.',
    inputs: ['Pore pressure proxy', 'Elevation slope angle', 'Land disturbance'],
    significance:
      'Often manifests alongside extreme rain events to sever mountain and valley access links.',
    evidencePlaceholder: 'Illustrative placeholder · Slope & moisture coupling (Pending real data)',
    pathwaySample: ['n-rain', 'n-landslide', 'n-transit', 'n-urban', 'n-stage'],
  },
  {
    id: 'n-transit',
    label: 'Transport Corridors',
    shortLabel: 'Transit & Access',
    category: 'infrastructure',
    categoryLabel: 'Infrastructure Impact',
    x: 560,
    y: 145,
    description:
      'Evaluates arterial roads, bridges, and underpasses where disruption could delay response logistics or isolate districts.',
    inputs: ['Flood depth overlays', 'Slope proximity', 'Network redundancy'],
    significance:
      'Maintaining corridor continuity is essential to keeping communities connected to aid and care.',
    evidencePlaceholder: 'Illustrative placeholder · Network exposure check (Awaiting GIS layers)',
    pathwaySample: ['n-flood', 'n-transit', 'n-urban', 'n-stage'],
  },
  {
    id: 'n-grid',
    label: 'Energy & Substations',
    shortLabel: 'Power Grid',
    category: 'infrastructure',
    categoryLabel: 'Infrastructure Impact',
    x: 560,
    y: 280,
    description:
      'Identifies where heat load surges, waterlogging, or ground movement may impair electrical distribution assets.',
    inputs: ['Thermal derating bands', 'Asset elevation profile', 'Distribution dependencies'],
    significance:
      'Secondary outages cascade directly into water pumping, communications, and medical continuity.',
    evidencePlaceholder: 'Illustrative placeholder · Asset dependency link (Awaiting utility data)',
    pathwaySample: ['n-heat', 'n-grid', 'n-facilities', 'n-stage'],
  },
  {
    id: 'n-water',
    label: 'Water & Drainage Assets',
    shortLabel: 'Water Systems',
    category: 'infrastructure',
    categoryLabel: 'Infrastructure Impact',
    x: 560,
    y: 415,
    description:
      'Connects stormwater conveyance limits and raw-water availability indicators to municipal service reliability.',
    inputs: ['Catchment outflow ratio', 'Supply reserve margin', 'Culvert vulnerability'],
    significance:
      'Dual vulnerability to both surplus runoff during storms and deficit stress during dry periods.',
    evidencePlaceholder: 'Illustrative placeholder · Basin asset linkage (Awaiting local inventory)',
    pathwaySample: ['n-drought', 'n-water', 'n-facilities', 'n-policy'],
  },
  {
    id: 'n-urban',
    label: 'Vulnerable Districts',
    shortLabel: 'Communities',
    category: 'community',
    categoryLabel: 'Community Exposure',
    x: 780,
    y: 190,
    description:
      'Highlights densely populated or mobility-constrained zones intersecting overlapping hazard and infrastructure pathways.',
    inputs: ['Settlement footprint', 'Access vulnerability', 'Exposure overlap'],
    significance:
      'Shifts analytical focus from abstract hazard maps to tangible human and neighbourhood exposure.',
    evidencePlaceholder: 'Illustrative placeholder · Exposure framing (Non-operational demo)',
    pathwaySample: ['n-flood', 'n-transit', 'n-urban', 'n-monitor'],
  },
  {
    id: 'n-facilities',
    label: 'Critical Facilities',
    shortLabel: 'Essential Services',
    category: 'community',
    categoryLabel: 'Community Exposure',
    x: 780,
    y: 355,
    description:
      'Surfaces hospitals, shelters, schools, and logistics hubs that depend on uninterrupted power, water, and roads.',
    inputs: ['Facility dependency map', 'Backup duration context', 'Approach route status'],
    significance:
      'Prioritizes locations where early preparedness actions preserve essential civic continuity.',
    evidencePlaceholder: 'Illustrative placeholder · Service continuity note (Non-operational demo)',
    pathwaySample: ['n-heat', 'n-grid', 'n-facilities', 'n-stage'],
  },
  {
    id: 'n-monitor',
    label: 'Targeted Monitoring',
    shortLabel: 'Watch Zones',
    category: 'action',
    categoryLabel: 'Preparedness Action',
    x: 990,
    y: 155,
    description:
      'Directs field inspection and institutional monitoring toward corridors displaying converging upstream signals.',
    inputs: ['Multi-hazard convergence', 'Confidence framing', 'Local site context'],
    significance:
      'Supports proportionate attention without generating noisy false-alarm fatigue.',
    evidencePlaceholder: 'Illustrative placeholder · Human review required before action',
    pathwaySample: ['n-rain', 'n-flood', 'n-transit', 'n-urban', 'n-monitor'],
  },
  {
    id: 'n-stage',
    label: 'Resource Readiness',
    shortLabel: 'Preparedness',
    category: 'action',
    categoryLabel: 'Preparedness Action',
    x: 990,
    y: 280,
    description:
      'Informs pre-positioning of mobile pumps, cooling support, inspection crews, and contingency routing briefings.',
    inputs: ['Corridor priorities', 'Facility dependencies', 'Operational lead time'],
    significance:
      'Turns connected intelligence into actionable staging recommendations for authorities.',
    evidencePlaceholder: 'Illustrative placeholder · Advisory briefing concept only',
    pathwaySample: ['n-flood', 'n-water', 'n-facilities', 'n-stage'],
  },
  {
    id: 'n-policy',
    label: 'Resilience Planning',
    shortLabel: 'Urban Strategy',
    category: 'action',
    categoryLabel: 'Preparedness Action',
    x: 990,
    y: 405,
    description:
      'Feeds recurring chain-reaction patterns into drainage upgrades, urban greening, and long-term land-use decisions.',
    inputs: ['Historical chain patterns', 'Exposure distribution', 'Scenario comparisons'],
    significance:
      'Reduces baseline vulnerability before future extreme conditions materialize.',
    evidencePlaceholder: 'Illustrative placeholder · Strategic planning synthesis',
    pathwaySample: ['n-terrain', 'n-drought', 'n-water', 'n-policy'],
  },
];

export const ENGINE_EDGES: EngineEdge[] = [
  { from: 'n-rain', to: 'n-flood', weight: 'primary' },
  { from: 'n-rain', to: 'n-landslide', weight: 'primary' },
  { from: 'n-temp', to: 'n-heat', weight: 'primary' },
  { from: 'n-temp', to: 'n-drought', weight: 'secondary' },
  { from: 'n-terrain', to: 'n-flood', weight: 'secondary' },
  { from: 'n-terrain', to: 'n-drought', weight: 'primary' },
  { from: 'n-terrain', to: 'n-landslide', weight: 'primary' },

  { from: 'n-flood', to: 'n-transit', weight: 'primary' },
  { from: 'n-flood', to: 'n-water', weight: 'primary' },
  { from: 'n-flood', to: 'n-grid', weight: 'secondary' },
  { from: 'n-heat', to: 'n-grid', weight: 'primary' },
  { from: 'n-drought', to: 'n-water', weight: 'primary' },
  { from: 'n-landslide', to: 'n-transit', weight: 'primary' },
  { from: 'n-landslide', to: 'n-grid', weight: 'secondary' },

  { from: 'n-transit', to: 'n-urban', weight: 'primary' },
  { from: 'n-transit', to: 'n-facilities', weight: 'secondary' },
  { from: 'n-grid', to: 'n-urban', weight: 'secondary' },
  { from: 'n-grid', to: 'n-facilities', weight: 'primary' },
  { from: 'n-water', to: 'n-urban', weight: 'primary' },
  { from: 'n-water', to: 'n-facilities', weight: 'primary' },

  { from: 'n-urban', to: 'n-monitor', weight: 'primary' },
  { from: 'n-urban', to: 'n-stage', weight: 'primary' },
  { from: 'n-urban', to: 'n-policy', weight: 'secondary' },
  { from: 'n-facilities', to: 'n-stage', weight: 'primary' },
  { from: 'n-facilities', to: 'n-monitor', weight: 'secondary' },
  { from: 'n-facilities', to: 'n-policy', weight: 'primary' },
];

export interface HazardIntelligence {
  id: 'flood' | 'heatwave' | 'drought' | 'landslide';
  index: string;
  name: string;
  shortTag: string;
  description: string;
  indicators: string[];
  assessmentTypes: string[];
  spatialFocus: string;
  horizonFocus: string;
  cascadeLink: string;
  riskScaleNote: string;
  decisionContext: string;
  semanticColor: string;
  semanticLabel: string;
}

export const HAZARDS: HazardIntelligence[] = [
  {
    id: 'flood',
    index: '01',
    name: 'Flood Intelligence',
    shortTag: 'Hydrological · Surface & Basin',
    description:
      'Connects shifting rainfall patterns, drainage capacity, and basin terrain to surface plausible waterlogging and corridor exposure.',
    indicators: [
      'Rainfall patterns & antecedent accumulation',
      'Terrain elevation & drainage conditions',
      'Basin flood susceptibility zones',
      'Critical infrastructure & corridor exposure',
    ],
    assessmentTypes: [
      'Catchment runoff susceptibility profiling',
      'Low-lying arterial & underpass exposure review',
      'Compound storm-to-service cascade screening',
    ],
    spatialFocus: 'Urban Basins, Watersheds & Transit Corridors',
    horizonFocus: 'Rapid-Onset to Seasonal Accumulation',
    cascadeLink:
      'Frequently links to road obstruction, substation interruption, and municipal service delays.',
    riskScaleNote:
      'Illustrative scale concept — assesses relative susceptibility bands from baseline runoff to critical basin convergence.',
    decisionContext:
      'Intended to help drainage teams and emergency planners identify vulnerable underpasses and staging points ahead of peak runoff.',
    semanticColor: '#569E6B',
    semanticLabel: 'Hydrological Focus',
  },
  {
    id: 'heatwave',
    index: '02',
    name: 'Heatwave Intelligence',
    shortTag: 'Thermal · Urban & Surface',
    description:
      'Examines persistent temperature trends, land surface heat retention, and vegetation gaps to locate heat-vulnerable neighbourhoods.',
    indicators: [
      'Multi-day temperature trends & anomalies',
      'Land surface temperature distribution',
      'Vegetation cover & shaded canopy gaps',
      'Heat-exposed community corridors',
    ],
    assessmentTypes: [
      'Urban heat-island persistence comparison',
      'Shade-deficit & canopy gap identification',
      'Peak cooling demand & grid stress co-analysis',
    ],
    spatialFocus: 'Dense Urban Districts, Transit Hubs & Outer Suburbs',
    horizonFocus: 'Multi-Day Persistence to Seasonal Trends',
    cascadeLink:
      'Compounds electrical cooling load, accelerates water loss, and stresses vulnerable urban populations.',
    riskScaleNote:
      'Illustrative scale concept — distinguishes moderate thermal persistence from high-exposure diurnal retention zones.',
    decisionContext:
      'Intended to support urban cooling strategies, public facility readiness, and targeted outreach toward heat-sensitive areas.',
    semanticColor: '#D48046',
    semanticLabel: 'Thermal Focus',
  },
  {
    id: 'drought',
    index: '03',
    name: 'Drought Intelligence',
    shortTag: 'Moisture · Soil & Reserve',
    description:
      'Integrates rainfall deficits, soil moisture depletion, and vegetation stress to anticipate slow-onset water availability pressures.',
    indicators: [
      'Cumulative rainfall deficits',
      'Soil moisture balance trends',
      'Vegetation health & stress signals',
      'Regional water availability indicators',
    ],
    assessmentTypes: [
      'Multi-month moisture deficit trajectory tracking',
      'Root-zone vegetation stress anomaly review',
      'Dry-to-wet transition permeability screening',
    ],
    spatialFocus: 'Agricultural Belts, Catchments & Reservoir Zones',
    horizonFocus: 'Slow-Onset Multi-Week to Multi-Season',
    cascadeLink:
      'Weakens land resilience, raises agricultural stress, and alters surface permeability ahead of storms.',
    riskScaleNote:
      'Illustrative scale concept — tracks gradual transitions from mild seasonal departure to acute hydrological deficit.',
    decisionContext:
      'Intended to guide water-resource stewardship, catchment conservation planning, and cross-agency readiness assessments.',
    semanticColor: '#D1B159',
    semanticLabel: 'Moisture Focus',
  },
  {
    id: 'landslide',
    index: '04',
    name: 'Landslide Intelligence',
    shortTag: 'Geomorphological · Slope & Cover',
    description:
      'Synthesizes precipitation intensity, terrain slope profiles, and land cover characteristics to flag susceptible hillside corridors.',
    indicators: [
      'Short & long-duration rainfall saturation',
      'Terrain steepness & slope geometry',
      'Land cover & root-zone stability',
      'Corridor landslide susceptibility',
    ],
    assessmentTypes: [
      'Slope-and-saturation susceptibility mapping',
      'Hillside road-cut & utility exposure screening',
      'Community access redundancy evaluation',
    ],
    spatialFocus: 'Hillside Highways, Valley Settlements & Ridge Lines',
    horizonFocus: 'Event-Driven Saturation & Antecedent Load',
    cascadeLink:
      'Can sever hillside transit routes, impair power lifelines, and isolate downslope settlements.',
    riskScaleNote:
      'Illustrative scale concept — highlights terrain corridors where steep slopes intersect prolonged moisture accumulation.',
    decisionContext:
      'Intended to help engineering and disaster teams prioritize slope inspections and plan redundant evacuation routes.',
    semanticColor: '#B85A52',
    semanticLabel: 'Terrain Focus',
  },
];

export interface ModuleConnection {
  targetId: string;
  targetName: string;
  relation: string;
}

export interface PlatformModule {
  id: string;
  index: string;
  name: string;
  tagline: string;
  description: string;
  focus: string;
  dataInputs: string[];
  outputs: string[];
  connections: ModuleConnection[];
}

export const PLATFORM_MODULES: PlatformModule[] = [
  {
    id: 'earthwatch',
    index: '01',
    name: 'EarthWatch',
    tagline: 'Environmental Monitoring',
    description:
      'Organises changing environmental observations—rainfall anomalies, surface thermal trends, moisture deficits, and terrain conditions—into a unified spatial baseline.',
    focus: 'Observation & Signal Intake',
    dataInputs: [
      'Rainfall & meteorological observation series',
      'Land surface temperature & vegetation indices',
      'Soil moisture & baseline terrain layers',
    ],
    outputs: [
      'Regional condition baselines',
      'Multi-variable anomaly views',
      'Change-over-time context summaries',
    ],
    connections: [
      {
        targetId: 'chainreaction',
        targetName: 'ChainReaction',
        relation: 'Supplies baseline trigger anomalies for cascading pathway analysis.',
      },
      {
        targetId: 'georisk',
        targetName: 'GeoRisk',
        relation: 'Shares spatial condition layers to align against infrastructure geometry.',
      },
    ],
  },
  {
    id: 'chainreaction',
    index: '02',
    name: 'ChainReaction',
    tagline: 'Cascading Risk Analysis',
    description:
      'Maps how one environmental shift can connect to secondary hazards, infrastructure bottlenecks, and community exposure through explainable consequence pathways.',
    focus: 'Connected Consequence Modelling',
    dataInputs: [
      'Upstream anomaly signals from EarthWatch',
      'Domain-defined hazard interaction structures',
      'Infrastructure dependency relationships',
    ],
    outputs: [
      'Upstream-to-downstream pathways',
      'Interacting hazard links',
      'Explainable dependency chains',
    ],
    connections: [
      {
        targetId: 'georisk',
        targetName: 'GeoRisk',
        relation: 'Routes interacting hazard links to identify overlapping vulnerable zones.',
      },
      {
        targetId: 'futurescope',
        targetName: 'FutureScope',
        relation: 'Provides chain logic for testing altered future condition trajectories.',
      },
    ],
  },
  {
    id: 'georisk',
    index: '03',
    name: 'GeoRisk',
    tagline: 'Vulnerability & Exposure',
    description:
      'Overlays potential hazard footprints with critical assets, transit corridors, and community vulnerability indicators to clarify where consequences matter most.',
    focus: 'Geospatial Exposure Mapping',
    dataInputs: [
      'Hazard susceptibility envelopes',
      'Road, water, power & facility location layers',
      'Settlement & accessibility context data',
    ],
    outputs: [
      'Critical asset exposure overlays',
      'Corridor bottleneck visibility',
      'Community vulnerability layers',
    ],
    connections: [
      {
        targetId: 'futurescope',
        targetName: 'FutureScope',
        relation: 'Establishes current exposure baselines for scenario comparison.',
      },
      {
        targetId: 'actionpulse',
        targetName: 'ActionPulse',
        relation: 'Pinpoints priority assets and corridors for preparedness review.',
      },
    ],
  },
  {
    id: 'futurescope',
    index: '04',
    name: 'FutureScope',
    tagline: 'Scenario Exploration',
    description:
      'Enables analysts and planners to examine plausible future environmental trajectories and compare how altered conditions could reshape exposure chains.',
    focus: 'Forward-Looking Exploration',
    dataInputs: [
      'Connected chain rules from ChainReaction',
      'Exposure baselines from GeoRisk',
      'Illustrative rainfall, heat, or dry-spell assumptions',
    ],
    outputs: [
      'Comparative scenario views',
      'Threshold sensitivity context',
      'Long-term exposure shift insights',
    ],
    connections: [
      {
        targetId: 'actionpulse',
        targetName: 'ActionPulse',
        relation: 'Feeds scenario comparisons into long- and short-horizon planning options.',
      },
      {
        targetId: 'earthwatch',
        targetName: 'EarthWatch',
        relation: 'Identifies key upstream thresholds to keep under ongoing observation.',
      },
    ],
  },
  {
    id: 'actionpulse',
    index: '05',
    name: 'ActionPulse',
    tagline: 'Preparedness Guidance',
    description:
      'Translates connected risk intelligence into clear, evidence-based preparedness recommendations designed to support institutional review and human coordination.',
    focus: 'Decision Support & Readiness',
    dataInputs: [
      'Exposure priorities from GeoRisk',
      'Scenario comparisons from FutureScope',
      'Institutional governance & response context',
    ],
    outputs: [
      'Targeted inspection priorities',
      'Contingency corridor options',
      'Briefing-ready preparedness summaries',
    ],
    connections: [
      {
        targetId: 'earthwatch',
        targetName: 'EarthWatch',
        relation: 'Closes the loop by directing targeted watch zones for ongoing monitoring.',
      },
      {
        targetId: 'chainreaction',
        targetName: 'ChainReaction',
        relation: 'Refines future pathway reviews using post-briefing institutional feedback.',
      },
    ],
  },
];

export interface AudienceGroup {
  role: string;
  focus: string;
  description: string;
}

export const AUDIENCE_GROUPS: AudienceGroup[] = [
  {
    role: 'Disaster Management Authorities',
    focus: 'Operational Coordination',
    description:
      'View interacting hazard pathways and potential service bottlenecks ahead of briefings and readiness reviews.',
  },
  {
    role: 'Environmental Analysts',
    focus: 'Signal Interpretation',
    description:
      'Trace how subtle shifts across rainfall, temperature, and moisture indicators accumulate into systemic risk.',
  },
  {
    role: 'Geospatial Analysts',
    focus: 'Spatial Vulnerability',
    description:
      'Combine terrain, land cover, and infrastructure geometry to expose overlapping multi-hazard footprints.',
  },
  {
    role: 'Urban Planners',
    focus: 'Resilient Infrastructure',
    description:
      'Identify where drainage capacity, tree canopy, and transit redundancy can interrupt future consequence chains.',
  },
  {
    role: 'Emergency Preparedness Teams',
    focus: 'Readiness & Access',
    description:
      'Prioritise corridor checks, resource staging discussions, and critical facility dependencies with clearer context.',
  },
];

export const RISK_LEGEND: { level: RiskLevel; label: string; color: string }[] = [
  { level: 'low', label: 'Low Risk', color: '#569E6B' },
  { level: 'moderate', label: 'Moderate Risk', color: '#D1B159' },
  { level: 'high', label: 'High Risk', color: '#D48046' },
  { level: 'critical', label: 'Critical Risk', color: '#B85A52' },
];
