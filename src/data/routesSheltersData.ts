import type {
  HospitalDefinition,
  RoadCorridorDefinition,
  RoadNode,
  RoutesSimulationState,
  ShelterCapacityConfig,
  ShelterDefinition,
} from '../types/routesShelters';

/**
 * Configurable occupancy thresholds shared across all Routes & Shelters modules.
 */
export const DEFAULT_SHELTER_CAPACITY_CONFIG: ShelterCapacityConfig = {
  fillingFastThresholdPct: 75,
  fullThresholdPct: 100,
};

/**
 * Road graph nodes aligned to the existing Alaknanda Synthetic Valley coordinates.
 * All names, capacities, distances, and times are fictional demonstration data.
 */
export const ROAD_NODES: RoadNode[] = [
  {
    id: 'n-devgar-village',
    name: 'Devgar Ridge Village',
    coordinates: [30.471, 79.295],
    type: 'settlement',
    entityId: 'set-1',
  },
  {
    id: 'n-devgar-jct',
    name: 'Devgar Bridge Junction',
    coordinates: [30.456, 79.307],
    type: 'junction',
  },
  {
    id: 'n-kedar-hosp',
    name: 'Devgar District Hospital',
    coordinates: [30.431, 79.303],
    type: 'hospital',
    entityId: 'hosp-devgar',
  },
  {
    id: 'n-kedar-town',
    name: 'Kedar Bazaar Town',
    coordinates: [30.427, 79.314],
    type: 'settlement',
    entityId: 'set-2',
  },
  {
    id: 'n-kedar-relief',
    name: 'Kedar Bazaar Relief Centre',
    coordinates: [30.433, 79.356],
    type: 'shelter',
    entityId: 'sh-kedar-relief',
  },
  {
    id: 'n-bishnu-hamlet',
    name: 'Bishnu Hamlet',
    coordinates: [30.436, 79.399],
    type: 'settlement',
    entityId: 'set-3',
  },
  {
    id: 'n-shelter-panchayat',
    name: 'Ridge Village Panchayat Bhavan',
    coordinates: [30.468, 79.279],
    type: 'shelter',
    entityId: 'sh-panchayat',
  },
  {
    id: 'n-shelter-devgar-hall',
    name: 'Devgar Community Hall',
    coordinates: [30.443, 79.266],
    type: 'shelter',
    entityId: 'sh-devgar-hall',
  },
  {
    id: 'n-pokhri-pass',
    name: 'Pokhri Ridge Pass',
    coordinates: [30.412, 79.254],
    type: 'junction',
  },
  {
    id: 'n-shelter-kedar-school',
    name: 'Kedar High School Shelter',
    coordinates: [30.409, 79.322],
    type: 'shelter',
    entityId: 'sh-kedar-school',
  },
  {
    id: 'n-surya-terrace',
    name: 'Surya Agricultural Terrace',
    coordinates: [30.365, 79.288],
    type: 'settlement',
    entityId: 'set-4',
  },
  {
    id: 'n-ukhimath-phc',
    name: 'Ukhimath Primary Health Centre',
    coordinates: [30.372, 79.352],
    type: 'hospital',
    entityId: 'hosp-ukhimath',
  },
];

/**
 * Demonstration road network corridors and segments.
 * Initial state: 2 Blocked / 1 Restricted / 3 Open (clear) corridors.
 */
export const ROAD_CORRIDORS: RoadCorridorDefinition[] = [
  {
    id: 'cor-nh7-devgar',
    code: 'NH-7',
    name: 'NH-7 Devgar Ridge Corridor',
    type: 'National Highway',
    fromNodeId: 'n-devgar-village',
    toNodeId: 'n-kedar-hosp',
    coordinates: [
      [30.471, 79.295],
      [30.464, 79.302],
      [30.456, 79.307],
      [30.444, 79.308],
      [30.431, 79.303],
    ],
    distanceKm: 11,
    travelTimeMin: 22,
    hazardZoneId: 'zone-north-slope',
    hazardCategory: 'landslide',
    defaultStatus: 'blocked',
    defaultCause: 'Blocked by Z-01 Landslide Debris',
    defaultVehicleSuitability: 'No Access',
    recommendedDiversionId: 'cor-sh34-pokhri',
    diversionNote: 'Divert via SH-34 Pokhri Link & valley approach',
    linkedOverviewCorridorId: 'cor-nh7',
  },
  {
    id: 'cor-kedar-bridge',
    code: 'KB-02',
    name: 'Kedar Bridge Access',
    type: 'Local Access',
    fromNodeId: 'n-kedar-town',
    toNodeId: 'n-kedar-relief',
    coordinates: [
      [30.427, 79.314],
      [30.429, 79.328],
      [30.431, 79.342],
      [30.433, 79.356],
    ],
    distanceKm: 6,
    travelTimeMin: 12,
    hazardZoneId: 'zone-confluence',
    hazardCategory: 'flood',
    defaultStatus: 'blocked',
    defaultCause: 'Blocked by Z-02 Floodwater Overtopping',
    defaultVehicleSuitability: 'No Access',
    recommendedDiversionId: null,
    diversionNote: 'No verified safe eastern bridge diversion available.',
    linkedOverviewCorridorId: 'cor-sh14',
  },
  {
    id: 'cor-sh14-bishnu',
    code: 'SH-14',
    name: 'Bishnu Gorge Feeder (SH-14)',
    type: 'State Highway',
    fromNodeId: 'n-kedar-relief',
    toNodeId: 'n-bishnu-hamlet',
    coordinates: [
      [30.433, 79.356],
      [30.436, 79.376],
      [30.436, 79.399],
    ],
    distanceKm: 8,
    travelTimeMin: 18,
    hazardZoneId: 'zone-east-gorge',
    hazardCategory: 'landslide',
    defaultStatus: 'restricted',
    defaultCause: 'Restricted by Z-03 Active Debris Slumping',
    defaultVehicleSuitability: '4x4 / Heavy Vehicles Only',
    recommendedDiversionId: null,
    diversionNote: 'Single-lane escort access for heavy relief vehicles only.',
    linkedOverviewCorridorId: 'cor-sh14',
  },
  {
    id: 'cor-sh34-pokhri',
    code: 'SH-34',
    name: 'SH-34 Pokhri Link',
    type: 'Bypass Corridor',
    fromNodeId: 'n-shelter-devgar-hall',
    toNodeId: 'n-surya-terrace',
    coordinates: [
      [30.443, 79.266],
      [30.428, 79.259],
      [30.412, 79.254],
      [30.388, 79.269],
      [30.365, 79.288],
    ],
    distanceKm: 22,
    travelTimeMin: 38,
    hazardZoneId: 'zone-west-pine',
    hazardCategory: 'wildfire',
    defaultStatus: 'open',
    defaultCause: 'Clear western ridge bypass (simulated monitoring)',
    defaultVehicleSuitability: 'All Vehicles',
    isDiversionCorridor: true,
    linkedOverviewCorridorId: 'cor-ridge-track',
  },
  {
    id: 'cor-ridge-spur',
    code: 'RD-01',
    name: 'Ridge West Spur Link',
    type: 'Local Access',
    fromNodeId: 'n-devgar-village',
    toNodeId: 'n-shelter-devgar-hall',
    coordinates: [
      [30.471, 79.295],
      [30.468, 79.279],
      [30.456, 79.272],
      [30.443, 79.266],
    ],
    distanceKm: 5,
    travelTimeMin: 11,
    hazardZoneId: 'zone-north-slope',
    hazardCategory: 'landslide',
    defaultStatus: 'open',
    defaultCause: 'Upper ridge western track open (simulated)',
    defaultVehicleSuitability: 'All Vehicles',
    isDiversionCorridor: true,
  },
  {
    id: 'cor-valley-south',
    code: 'NH-7S',
    name: 'Surya–Kedar Valley Link',
    type: 'National Highway',
    fromNodeId: 'n-kedar-town',
    toNodeId: 'n-surya-terrace',
    coordinates: [
      [30.427, 79.314],
      [30.409, 79.322],
      [30.391, 79.306],
      [30.365, 79.288],
    ],
    distanceKm: 12,
    travelTimeMin: 20,
    hazardZoneId: 'zone-south-terrace',
    hazardCategory: 'drought',
    defaultStatus: 'open',
    defaultCause: 'Main southern valley highway clear (simulated)',
    defaultVehicleSuitability: 'All Vehicles',
  },
];

/**
 * Additional internal connector edges used by the graph engine so every settlement,
 * shelter, and hospital connects honestly to the monitored road network.
 */
export const CONNECTOR_EDGES: {
  id: string;
  name: string;
  code: string;
  fromNodeId: string;
  toNodeId: string;
  distanceKm: number;
  travelTimeMin: number;
  coordinates: [number, number][];
}[] = [
  {
    id: 'conn-devgar-panchayat',
    code: 'LP-01',
    name: 'Ridge Village Panchayat Path',
    fromNodeId: 'n-devgar-village',
    toNodeId: 'n-shelter-panchayat',
    distanceKm: 2,
    travelTimeMin: 5,
    coordinates: [
      [30.471, 79.295],
      [30.468, 79.279],
    ],
  },
  {
    id: 'conn-hosp-town',
    code: 'HG-01',
    name: 'Hospital North Gate Loop',
    fromNodeId: 'n-kedar-hosp',
    toNodeId: 'n-kedar-town',
    distanceKm: 1.5,
    travelTimeMin: 4,
    coordinates: [
      [30.431, 79.303],
      [30.427, 79.314],
    ],
  },
  {
    id: 'conn-town-school',
    code: 'KS-01',
    name: 'Kedar School Approach Road',
    fromNodeId: 'n-kedar-town',
    toNodeId: 'n-shelter-kedar-school',
    distanceKm: 2.5,
    travelTimeMin: 6,
    coordinates: [
      [30.427, 79.314],
      [30.409, 79.322],
    ],
  },
  {
    id: 'conn-school-surya',
    code: 'KS-02',
    name: 'School–Surya Feeder',
    fromNodeId: 'n-shelter-kedar-school',
    toNodeId: 'n-surya-terrace',
    distanceKm: 9,
    travelTimeMin: 15,
    coordinates: [
      [30.409, 79.322],
      [30.365, 79.288],
    ],
  },
  {
    id: 'conn-surya-ukhimath',
    code: 'UP-01',
    name: 'Ukhimath PHC Link',
    fromNodeId: 'n-surya-terrace',
    toNodeId: 'n-ukhimath-phc',
    distanceKm: 7,
    travelTimeMin: 13,
    coordinates: [
      [30.365, 79.288],
      [30.372, 79.352],
    ],
  },
];

/**
 * Monitored settlements for Find Safe Route and isolation tracking.
 */
export const ROUTE_SETTLEMENTS = [
  {
    id: 'set-1',
    name: 'Devgar Ridge Village',
    zoneId: 'zone-north-slope',
    zoneCode: 'Z-01',
    nodeId: 'n-devgar-village',
    coordinates: [30.471, 79.295] as [number, number],
    population: 1840,
  },
  {
    id: 'set-2',
    name: 'Kedar Bazaar Town',
    zoneId: 'zone-confluence',
    zoneCode: 'Z-02',
    nodeId: 'n-kedar-town',
    coordinates: [30.427, 79.314] as [number, number],
    population: 6420,
  },
  {
    id: 'set-3',
    name: 'Bishnu Hamlet',
    zoneId: 'zone-east-gorge',
    zoneCode: 'Z-03',
    nodeId: 'n-bishnu-hamlet',
    coordinates: [30.436, 79.399] as [number, number],
    population: 920,
  },
  {
    id: 'set-4',
    name: 'Surya Agricultural Terrace',
    zoneId: 'zone-south-terrace',
    zoneCode: 'Z-04',
    nodeId: 'n-surya-terrace',
    coordinates: [30.365, 79.288] as [number, number],
    population: 3150,
  },
];

/**
 * Four demonstration evacuation shelters totaling 410 / 850 occupied (48%).
 */
export const SHELTER_DEFINITIONS: ShelterDefinition[] = [
  {
    id: 'sh-kedar-school',
    name: 'Kedar High School Shelter',
    facilityType: 'Designated School Relief Camp',
    location: 'South Kedar Terrace, Sector Z-02',
    zoneId: 'zone-confluence',
    nodeId: 'n-shelter-kedar-school',
    coordinates: [30.409, 79.322],
    initialOccupancy: 190,
    maxCapacity: 250,
    readiness: {
      drinkingWater: {
        level: 'available',
        detail: '2,400 L overhead tank + filtration unit (simulated)',
        updatedAt: '07:25 UTC',
      },
      foodStock: {
        level: 'low',
        detail: 'Dry rations cover ~36 hours at current headcount',
        updatedAt: '07:10 UTC',
      },
      backupPower: {
        level: 'available',
        detail: '15 kVA diesel generator fueled for ~48h',
        updatedAt: '07:20 UTC',
      },
      firstAid: {
        level: 'available',
        detail: '2 paramedics & basic trauma kit staged on-site',
        updatedAt: '07:18 UTC',
      },
    },
  },
  {
    id: 'sh-devgar-hall',
    name: 'Devgar Community Hall',
    facilityType: 'Municipal Relief Hall',
    location: 'West Ridge Road, Sector Z-01/Z-05',
    zoneId: 'zone-north-slope',
    nodeId: 'n-shelter-devgar-hall',
    coordinates: [30.443, 79.266],
    initialOccupancy: 110,
    maxCapacity: 200,
    readiness: {
      drinkingWater: {
        level: 'available',
        detail: 'Gravity spring line connected + 1,000 L reserve',
        updatedAt: '07:15 UTC',
      },
      foodStock: {
        level: 'available',
        detail: 'Community kitchen active · ~72h dry stock',
        updatedAt: '07:05 UTC',
      },
      backupPower: {
        level: 'low',
        detail: 'Solar inverter battery at 54% (cloudy conditions)',
        updatedAt: '07:22 UTC',
      },
      firstAid: {
        level: 'available',
        detail: 'First-aid post & stretcher team available',
        updatedAt: '07:15 UTC',
      },
    },
  },
  {
    id: 'sh-panchayat',
    name: 'Ridge Village Panchayat Bhavan',
    facilityType: 'Local Transit Shelter',
    location: 'Upper West Devgar Ridge, Z-01',
    zoneId: 'zone-north-slope',
    nodeId: 'n-shelter-panchayat',
    coordinates: [30.468, 79.279],
    initialOccupancy: 65,
    maxCapacity: 150,
    readiness: {
      drinkingWater: {
        level: 'available',
        detail: 'Covered cistern holding 800 L potable water',
        updatedAt: '07:12 UTC',
      },
      foodStock: {
        level: 'low',
        detail: 'Emergency packs sufficient for ~24 hours',
        updatedAt: '07:02 UTC',
      },
      backupPower: {
        level: 'unavailable',
        detail: 'Grid feed interrupted; lanterns in use',
        updatedAt: '07:28 UTC',
      },
      firstAid: {
        level: 'low',
        detail: 'Basic dressing kit only; no doctor on-site',
        updatedAt: '07:12 UTC',
      },
    },
  },
  {
    id: 'sh-kedar-relief',
    name: 'Kedar Bazaar Relief Centre',
    facilityType: 'East Bank Staging Centre',
    location: 'East Bank across Kedar Bridge, Z-02/Z-03',
    zoneId: 'zone-confluence',
    nodeId: 'n-kedar-relief',
    coordinates: [30.433, 79.356],
    initialOccupancy: 45,
    maxCapacity: 250,
    readiness: {
      drinkingWater: {
        level: 'available',
        detail: 'Municipal storage tank full (3,000 L)',
        updatedAt: '07:18 UTC',
      },
      foodStock: {
        level: 'available',
        detail: 'Reserve grain depot stocked for ~5 days',
        updatedAt: '07:00 UTC',
      },
      backupPower: {
        level: 'available',
        detail: 'Dual-fuel backup generator ready',
        updatedAt: '07:18 UTC',
      },
      firstAid: {
        level: 'available',
        detail: 'Mobile medical booth pre-positioned',
        updatedAt: '07:10 UTC',
      },
    },
  },
];

/**
 * Two demonstration hospitals totaling 18 Emergency / Trauma Beds Free.
 */
export const HOSPITAL_DEFINITIONS: HospitalDefinition[] = [
  {
    id: 'hosp-devgar',
    name: 'Devgar District Hospital',
    zoneId: 'zone-confluence',
    nodeId: 'n-kedar-hosp',
    coordinates: [30.431, 79.303],
    traumaBeds: { free: 6, total: 12 },
    generalBeds: { free: 18, total: 40 },
    oxygen: {
      level: 'available',
      detail: 'Central manifold pressure normal · 42 backup cylinders',
    },
    generator: {
      status: 'Operational',
      detail: 'Primary DG set online · ~60h diesel reserve',
    },
    ambulances: { available: 3, deployed: 1 },
    approachCorridorIds: ['cor-nh7-devgar', 'cor-valley-south'],
    accessGateNote: 'North Gate Access: Available via Kedar Town loop (Simulated)',
    hazardExposureNote: 'Z-02 Flood Exposure Zone — monitor river gauge levels',
  },
  {
    id: 'hosp-ukhimath',
    name: 'Ukhimath Primary Health Centre',
    zoneId: 'zone-plateau',
    nodeId: 'n-ukhimath-phc',
    coordinates: [30.372, 79.352],
    traumaBeds: { free: 12, total: 14 },
    generalBeds: { free: 24, total: 30 },
    oxygen: {
      level: 'low',
      detail: '14 cylinders remaining; resupply flagged for 48h window',
    },
    generator: {
      status: 'Backup Only',
      detail: 'Solar + battery inverter active; limited HVAC capacity',
    },
    ambulances: { available: 2, deployed: 0 },
    approachCorridorIds: ['cor-sh34-pokhri', 'cor-valley-south'],
    accessGateNote: 'South Valley Gate: Open via Surya–Ukhimath Link (Simulated)',
  },
];

export const INITIAL_ROUTES_SIMULATION_STATE: RoutesSimulationState = {
  corridorStatusOverrides: {},
  activeDiversionIds: [],
  shelterOccupancies: Object.fromEntries(
    SHELTER_DEFINITIONS.map((s) => [s.id, s.initialOccupancy])
  ),
  hospitalBedOverrides: {},
  selectedSettlementId: 'set-1',
  selectedCorridorId: null,
};
