import type {
  DepartmentId,
  PlaybookDefinition,
  PlaybookId,
  PlaybookSimulationState,
  PlaybookTaskState,
} from '../types/emergencyPlaybook';

export const PLAYBOOK_DEPARTMENTS: DepartmentId[] = [
  'PWD',
  'Police',
  'SDRF',
  'Health',
  'Jal Board',
  'DEOC / Administration',
  'GSI',
  'Electricity Board',
  'Telecom',
];

export const LANDSLIDE_RAINFALL_TRIGGER_MM = 100;

export const PLAYBOOK_DEFINITIONS: PlaybookDefinition[] = [
  {
    id: 'landslide',
    name: 'Landslide Cascade SOP',
    shortName: 'Landslide Cascade',
    hazardCategory: 'Landslide',
    zoneIds: ['zone-north-slope'],
    zoneLabel: 'Z-01 Devgar Upper Slope',
    description: 'Road closures, safe detours, shelter readiness, and slope checks.',
    phases: [
      {
        number: 1,
        title: 'Immediate Actions',
        timeWindow: '0–1 HR',
        purpose: 'Keep people safe and stop traffic.',
      },
      {
        number: 2,
        title: 'Stabilize & Support',
        timeWindow: '1–6 HRS',
        purpose: 'Clear access and check supplies.',
      },
      {
        number: 3,
        title: 'Inspect & Reopen',
        timeWindow: '6+ HRS',
        purpose: 'Check safety before reopening.',
      },
    ],
    tasks: [
      // Phase 1
      {
        id: 'ls-p1-1',
        playbookId: 'landslide',
        phaseNumber: 1,
        title: 'Close NH-7 and divert traffic',
        description:
          'Close NH-7 near the slide area, divert traffic through SH-34, and set up police checkpoints.',
        departments: ['Police'],
        departmentLabel: 'POLICE',
        shortcut: {
          label: 'View Routes',
          target: 'routes-corridors',
          zoneId: 'zone-north-slope',
        },
        relatedZoneId: 'zone-north-slope',
      },
      {
        id: 'ls-p1-2',
        playbookId: 'landslide',
        phaseNumber: 1,
        title: 'Start evacuation support',
        description:
          'Identify affected villages in Z-01 and help residents move to open shelters.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC / ADMIN',
        shortcut: {
          label: 'Check Shelters',
          target: 'routes-shelters',
          zoneId: 'zone-north-slope',
        },
        relatedZoneId: 'zone-north-slope',
      },
      {
        id: 'ls-p1-3',
        playbookId: 'landslide',
        phaseNumber: 1,
        title: 'Inform all response teams',
        description:
          'Alert all assigned departments about the active landslide risk in Z-01.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC',
        shortcut: {
          label: 'Inspect Z-01',
          target: 'overview',
          zoneId: 'zone-north-slope',
        },
        relatedZoneId: 'zone-north-slope',
      },
      {
        id: 'ls-p1-4',
        playbookId: 'landslide',
        phaseNumber: 1,
        title: 'Test radio contact with teams',
        description:
          'Check that field units can reach control by VHF radio since mobile service is down at Devgar Ridge.',
        departments: ['SDRF', 'Police'],
        departmentLabel: 'SDRF / POLICE',
        shortcut: {
          label: 'View Utilities',
          target: 'resources-utilities',
          zoneId: 'zone-north-slope',
        },
        relatedZoneId: 'zone-north-slope',
      },
      // Phase 2
      {
        id: 'ls-p2-1',
        playbookId: 'landslide',
        phaseNumber: 2,
        title: 'Move JCB Earthmover #1 near Devgar Ridge',
        description:
          'Move PWD JCB Earthmover #1 to a safe location near Devgar Ridge for debris clearing.',
        departments: ['PWD'],
        departmentLabel: 'PWD',
        shortcut: {
          label: 'Open Fleet Dispatch',
          target: 'resources-fleet',
          zoneId: 'zone-north-slope',
        },
        relatedZoneId: 'zone-north-slope',
      },
      {
        id: 'ls-p2-2',
        playbookId: 'landslide',
        phaseNumber: 2,
        title: 'Check open roads and detour routes',
        description:
          'Confirm which roads and alternative routes remain safe for emergency vehicles.',
        departments: ['PWD'],
        departmentLabel: 'PWD',
        shortcut: {
          label: 'View Routes',
          target: 'routes-corridors',
          zoneId: 'zone-north-slope',
        },
        relatedZoneId: 'zone-north-slope',
      },
      {
        id: 'ls-p2-3',
        playbookId: 'landslide',
        phaseNumber: 2,
        title: 'Inspect Upper Alaknanda Intake Weir',
        description:
          'Check the intake weir in Z-01 for debris buildup or damage risk.',
        departments: ['Jal Board'],
        departmentLabel: 'JAL BOARD',
        shortcut: {
          label: 'View Utilities',
          target: 'resources-utilities',
          zoneId: 'zone-north-slope',
        },
        relatedZoneId: 'zone-north-slope',
      },
      {
        id: 'ls-p2-4',
        playbookId: 'landslide',
        phaseNumber: 2,
        title: 'Check shelter supplies',
        description:
          'Confirm water, food, and first-aid supplies are ready at open shelters.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC / ADMIN',
        shortcut: {
          label: 'Check Shelters',
          target: 'routes-shelters',
          zoneId: 'zone-north-slope',
        },
        relatedZoneId: 'zone-north-slope',
      },
      // Phase 3
      {
        id: 'ls-p3-1',
        playbookId: 'landslide',
        phaseNumber: 3,
        title: 'Inspect the slope before reopening NH-7',
        description:
          'Inspect the slope and confirm it is safe before reopening NH-7 to traffic.',
        departments: ['PWD', 'GSI'],
        departmentLabel: 'PWD / GSI',
        shortcut: {
          label: 'View Routes',
          target: 'routes-corridors',
          zoneId: 'zone-north-slope',
        },
        relatedZoneId: 'zone-north-slope',
      },
      {
        id: 'ls-p3-2',
        playbookId: 'landslide',
        phaseNumber: 3,
        title: 'Check drains and water pipes',
        description:
          'Inspect affected drains and water lines for blockages or leaks.',
        departments: ['Jal Board'],
        departmentLabel: 'JAL BOARD',
        shortcut: {
          label: 'View Utilities',
          target: 'resources-utilities',
          zoneId: 'zone-north-slope',
        },
        relatedZoneId: 'zone-north-slope',
      },
      {
        id: 'ls-p3-3',
        playbookId: 'landslide',
        phaseNumber: 3,
        title: 'Record shelter headcount',
        description:
          'Update the count of displaced residents staying at each open shelter.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC / ADMIN',
        shortcut: {
          label: 'Check Shelters',
          target: 'routes-shelters',
          zoneId: 'zone-north-slope',
        },
        relatedZoneId: 'zone-north-slope',
      },
      {
        id: 'ls-p3-4',
        playbookId: 'landslide',
        phaseNumber: 3,
        title: 'Log remaining repair work',
        description:
          'Write down completed actions and list any repairs still needed.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC',
        relatedZoneId: 'zone-north-slope',
      },
    ],
  },
  {
    id: 'flash_flood',
    name: 'Flash Flood & Basin Surge SOP',
    shortName: 'Flash Flood',
    hazardCategory: 'Flash Flood',
    zoneIds: ['zone-confluence'],
    zoneLabel: 'Z-02 Kedar Confluence Basin',
    description: 'Flood warnings, rescue readiness, power checks, and clean water.',
    phases: [
      {
        number: 1,
        title: 'Immediate Actions',
        timeWindow: '0–1 HR',
        purpose: 'Warn residents and alert rescue teams.',
      },
      {
        number: 2,
        title: 'Stabilize & Support',
        timeWindow: '1–6 HRS',
        purpose: 'Protect hospitals, power, and shelters.',
      },
      {
        number: 3,
        title: 'Inspect & Reopen',
        timeWindow: '6+ HRS',
        purpose: 'Test water and check damage.',
      },
    ],
    tasks: [
      // Phase 1
      {
        id: 'ff-p1-1',
        playbookId: 'flash_flood',
        phaseNumber: 1,
        title: 'Warn low-lying areas in Kedar Bazaar',
        description:
          'Send an evacuation warning to residents living in low-lying parts of Kedar Bazaar Town.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC / ADMIN',
        shortcut: {
          label: 'Inspect Z-02',
          target: 'overview',
          zoneId: 'zone-confluence',
        },
        relatedZoneId: 'zone-confluence',
      },
      {
        id: 'ff-p1-2',
        playbookId: 'flash_flood',
        phaseNumber: 1,
        title: 'Alert SDRF rescue teams',
        description:
          'Inform SDRF teams about rising floodwaters in Kedar Confluence Basin (Z-02).',
        departments: ['SDRF'],
        departmentLabel: 'SDRF',
        shortcut: {
          label: 'Open Fleet Dispatch',
          target: 'resources-fleet',
          zoneId: 'zone-confluence',
        },
        relatedZoneId: 'zone-confluence',
      },
      {
        id: 'ff-p1-3',
        playbookId: 'flash_flood',
        phaseNumber: 1,
        title: 'Check open shelters',
        description:
          'Confirm designated flood shelters are open and have space available.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC / ADMIN',
        shortcut: {
          label: 'Check Shelters',
          target: 'routes-shelters',
          zoneId: 'zone-confluence',
        },
        relatedZoneId: 'zone-confluence',
      },
      {
        id: 'ff-p1-4',
        playbookId: 'flash_flood',
        phaseNumber: 1,
        title: 'Block flooded road sections',
        description:
          'Inform field teams which roads are closed and keep traffic out of flooded stretches.',
        departments: ['Police'],
        departmentLabel: 'POLICE',
        shortcut: {
          label: 'View Routes',
          target: 'routes-corridors',
          zoneId: 'zone-confluence',
        },
        relatedZoneId: 'zone-confluence',
      },
      // Phase 2
      {
        id: 'ff-p2-1',
        playbookId: 'flash_flood',
        phaseNumber: 2,
        title: 'Check hospital generator and North Gate',
        description:
          'Check that the Devgar District Hospital generator works and the North Gate is accessible.',
        departments: ['Health'],
        departmentLabel: 'HEALTH',
        shortcut: {
          label: 'Check Shelters',
          target: 'routes-shelters',
          zoneId: 'zone-confluence',
        },
        relatedZoneId: 'zone-confluence',
      },
      {
        id: 'ff-p2-2',
        playbookId: 'flash_flood',
        phaseNumber: 2,
        title: 'Prepare SDRF water rescue boats',
        description:
          'Keep SDRF rescue teams ready to help stranded residents in Z-02.',
        departments: ['SDRF'],
        departmentLabel: 'SDRF',
        shortcut: {
          label: 'Open Fleet Dispatch',
          target: 'resources-fleet',
          zoneId: 'zone-confluence',
        },
        relatedZoneId: 'zone-confluence',
      },
      {
        id: 'ff-p2-3',
        playbookId: 'flash_flood',
        phaseNumber: 2,
        title: 'Inspect Kedar Grid Substation',
        description:
          'Check floodwater levels near Kedar Grid Substation and shut off power if unsafe.',
        departments: ['Electricity Board'],
        departmentLabel: 'ELECTRICITY BOARD',
        shortcut: {
          label: 'View Utilities',
          target: 'resources-utilities',
          zoneId: 'zone-confluence',
        },
        relatedZoneId: 'zone-confluence',
      },
      {
        id: 'ff-p2-4',
        playbookId: 'flash_flood',
        phaseNumber: 2,
        title: 'Check Kedar High School Shelter stock',
        description:
          'Confirm drinking water and relief packets are stocked at Kedar High School Shelter.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC / ADMIN',
        shortcut: {
          label: 'Check Shelters',
          target: 'routes-shelters',
          zoneId: 'zone-confluence',
        },
        relatedZoneId: 'zone-confluence',
      },
      // Phase 3
      {
        id: 'ff-p3-1',
        playbookId: 'flash_flood',
        phaseNumber: 3,
        title: 'Inspect roads and bridges in Z-02',
        description:
          'Check roads, culverts, and bridges in Kedar Confluence Basin for flood damage.',
        departments: ['PWD'],
        departmentLabel: 'PWD',
        shortcut: {
          label: 'View Routes',
          target: 'routes-corridors',
          zoneId: 'zone-confluence',
        },
        relatedZoneId: 'zone-confluence',
      },
      {
        id: 'ff-p3-2',
        playbookId: 'flash_flood',
        phaseNumber: 3,
        title: 'Check water quality at Kedar Water Plant',
        description:
          'Check water quality at Kedar Water Treatment Plant before restoring the water supply.',
        departments: ['Jal Board'],
        departmentLabel: 'JAL BOARD',
        shortcut: {
          label: 'View Utilities',
          target: 'resources-utilities',
          zoneId: 'zone-confluence',
        },
        relatedZoneId: 'zone-confluence',
      },
      {
        id: 'ff-p3-3',
        playbookId: 'flash_flood',
        phaseNumber: 3,
        title: 'Check power lines and mobile towers',
        description:
          'Inspect damaged power and telecom links and schedule repairs.',
        departments: ['Electricity Board', 'Telecom'],
        departmentLabel: 'ELECTRICITY / TELECOM',
        shortcut: {
          label: 'View Utilities',
          target: 'resources-utilities',
          zoneId: 'zone-confluence',
        },
        relatedZoneId: 'zone-confluence',
      },
      {
        id: 'ff-p3-4',
        playbookId: 'flash_flood',
        phaseNumber: 3,
        title: 'Close out stock and incident notes',
        description:
          'Update used supply counts and save a summary of the flood response.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC / ADMIN',
        shortcut: {
          label: 'View Inventory',
          target: 'resources-inventory',
        },
        relatedZoneId: 'zone-confluence',
      },
    ],
  },
  {
    id: 'drought',
    name: 'Prolonged Drought & Water Rationing SOP',
    shortName: 'Drought & Rationing',
    hazardCategory: 'Drought',
    zoneIds: ['zone-south-terrace', 'zone-confluence'],
    zoneLabel: 'Z-04 / Z-02 Basin Supply',
    description: 'Water tracking, rationing alerts, and shelter supply deliveries.',
    phases: [
      {
        number: 1,
        title: 'Immediate Actions',
        timeWindow: '0–1 HR',
        purpose: 'Check shortages and alert teams.',
      },
      {
        number: 2,
        title: 'Stabilize & Support',
        timeWindow: '1–6 HRS',
        purpose: 'Send water and share schedules.',
      },
      {
        number: 3,
        title: 'Inspect & Reopen',
        timeWindow: '6+ HRS',
        purpose: 'Refill reserves and log results.',
      },
    ],
    tasks: [
      {
        id: 'dr-p1-1',
        playbookId: 'drought',
        phaseNumber: 1,
        title: 'Check current water reserves',
        description:
          'Check available water levels and list villages running short in Z-04 and Z-02.',
        departments: ['Jal Board'],
        departmentLabel: 'JAL BOARD',
        shortcut: {
          label: 'View Inventory',
          target: 'resources-inventory',
        },
        relatedZoneId: 'zone-south-terrace',
      },
      {
        id: 'dr-p1-2',
        playbookId: 'drought',
        phaseNumber: 1,
        title: 'Inform departments about water shortage',
        description:
          'Alert all assigned departments to start coordinated water-shortage response.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC / ADMIN',
        shortcut: {
          label: 'Inspect Z-04',
          target: 'overview',
          zoneId: 'zone-south-terrace',
        },
        relatedZoneId: 'zone-south-terrace',
      },
      {
        id: 'dr-p1-3',
        playbookId: 'drought',
        phaseNumber: 1,
        title: 'Check water stored at shelters',
        description:
          'Review remaining drinking water at every open evacuation shelter.',
        departments: ['DEOC / Administration', 'Jal Board'],
        departmentLabel: 'DEOC / JAL BOARD',
        shortcut: {
          label: 'Check Shelters',
          target: 'routes-shelters',
        },
      },
      {
        id: 'dr-p2-1',
        playbookId: 'drought',
        phaseNumber: 2,
        title: 'Send water from central stock',
        description:
          'Dispatch drinking water from Resources & Dispatch to low-stock shelters and zones.',
        departments: ['Jal Board'],
        departmentLabel: 'JAL BOARD',
        shortcut: {
          label: 'View Inventory',
          target: 'resources-inventory',
        },
      },
      {
        id: 'dr-p2-2',
        playbookId: 'drought',
        phaseNumber: 2,
        title: 'Monitor shelter water use',
        description:
          'Track daily water consumption at shelters to catch shortages early.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC / ADMIN',
        shortcut: {
          label: 'Check Shelters',
          target: 'routes-shelters',
        },
      },
      {
        id: 'dr-p2-3',
        playbookId: 'drought',
        phaseNumber: 2,
        title: 'Share water rationing timings',
        description:
          'Inform affected villages about temporary water supply hours and pickup points.',
        departments: ['DEOC / Administration', 'Telecom'],
        departmentLabel: 'DEOC / TELECOM',
        shortcut: {
          label: 'View Utilities',
          target: 'resources-utilities',
        },
      },
      {
        id: 'dr-p3-1',
        playbookId: 'drought',
        phaseNumber: 3,
        title: 'Check water refill progress',
        description:
          'Confirm storage tanks and central reserves are refilling as expected.',
        departments: ['Jal Board'],
        departmentLabel: 'JAL BOARD',
        shortcut: {
          label: 'View Inventory',
          target: 'resources-inventory',
        },
      },
      {
        id: 'dr-p3-2',
        playbookId: 'drought',
        phaseNumber: 3,
        title: 'Inspect pumps and supply pipes',
        description:
          'Check water pumps and pipelines for leaks or repairs needed.',
        departments: ['PWD', 'Jal Board'],
        departmentLabel: 'PWD / JAL BOARD',
        shortcut: {
          label: 'View Utilities',
          target: 'resources-utilities',
        },
      },
      {
        id: 'dr-p3-3',
        playbookId: 'drought',
        phaseNumber: 3,
        title: 'Record drought response summary',
        description:
          'Write down total water delivered and note lessons for the next dry spell.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC / ADMIN',
      },
    ],
  },
  {
    id: 'compound',
    name: 'Extreme Compound Event SOP',
    shortName: 'Compound Event',
    hazardCategory: 'Multi-Hazard',
    zoneIds: ['zone-north-slope', 'zone-confluence'],
    zoneLabel: 'Z-01 & Z-02 Combined',
    description: 'Joint coordination when landslides and floods hit at the same time.',
    phases: [
      {
        number: 1,
        title: 'Immediate Actions',
        timeWindow: '0–1 HR',
        purpose: 'Bring teams together and confirm radio links.',
      },
      {
        number: 2,
        title: 'Stabilize & Support',
        timeWindow: '1–6 HRS',
        purpose: 'Share supplies, shelters, and power crews.',
      },
      {
        number: 3,
        title: 'Inspect & Reopen',
        timeWindow: '6+ HRS',
        purpose: 'Check total damage and finish reports.',
      },
    ],
    tasks: [
      {
        id: 'cmp-p1-1',
        playbookId: 'compound',
        phaseNumber: 1,
        title: 'Open joint control room',
        description:
          'Bring all department leads together to manage overlapping emergencies in one place.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC / ADMIN',
        shortcut: {
          label: 'Open Dashboard',
          target: 'overview',
          zoneId: 'zone-north-slope',
        },
      },
      {
        id: 'cmp-p1-2',
        playbookId: 'compound',
        phaseNumber: 1,
        title: 'Review overlapping risk zones',
        description:
          'Check Z-01 and Z-02 together to spot areas needing immediate help first.',
        departments: ['DEOC / Administration', 'GSI'],
        departmentLabel: 'DEOC / GSI',
        shortcut: {
          label: 'Inspect Z-02',
          target: 'overview',
          zoneId: 'zone-confluence',
        },
      },
      {
        id: 'cmp-p1-3',
        playbookId: 'compound',
        phaseNumber: 1,
        title: 'Test radio links across all teams',
        description:
          'Confirm every field team can check in by radio when mobile networks fail.',
        departments: ['SDRF', 'Police', 'Telecom'],
        departmentLabel: 'SDRF / POLICE / TELECOM',
        shortcut: {
          label: 'View Utilities',
          target: 'resources-utilities',
        },
      },
      {
        id: 'cmp-p2-1',
        playbookId: 'compound',
        phaseNumber: 2,
        title: 'Share crews and relief stock',
        description:
          'Split teams, vehicles, and emergency supplies between Z-01 and Z-02 based on urgent need.',
        departments: ['DEOC / Administration', 'PWD', 'SDRF'],
        departmentLabel: 'DEOC / PWD / SDRF',
        shortcut: {
          label: 'View Inventory',
          target: 'resources-inventory',
        },
      },
      {
        id: 'cmp-p2-2',
        playbookId: 'compound',
        phaseNumber: 2,
        title: 'Check shelter space and food stock',
        description:
          'Confirm open shelters have enough beds, water, food, and first-aid kits.',
        departments: ['DEOC / Administration', 'Health'],
        departmentLabel: 'DEOC / HEALTH',
        shortcut: {
          label: 'Check Shelters',
          target: 'routes-shelters',
        },
      },
      {
        id: 'cmp-p2-3',
        playbookId: 'compound',
        phaseNumber: 2,
        title: 'Check power, water, and comms status',
        description:
          'Watch power substations, water plants, and mobile towers for new outages.',
        departments: ['Electricity Board', 'Jal Board', 'Telecom'],
        departmentLabel: 'UTILITIES / TELECOM',
        shortcut: {
          label: 'View Utilities',
          target: 'resources-utilities',
        },
      },
      {
        id: 'cmp-p3-1',
        playbookId: 'compound',
        phaseNumber: 3,
        title: 'Inspect all affected zones and roads',
        description:
          'Check roads, slopes, and flood areas across Z-01 and Z-02 before declaring them safe.',
        departments: ['DEOC / Administration', 'GSI', 'PWD'],
        departmentLabel: 'DEOC / GSI / PWD',
        shortcut: {
          label: 'View Routes',
          target: 'routes-corridors',
        },
      },
      {
        id: 'cmp-p3-2',
        playbookId: 'compound',
        phaseNumber: 3,
        title: 'List urgent utility repairs',
        description:
          'Record every power, water, and road repair still pending after the event.',
        departments: ['PWD', 'Electricity Board', 'Jal Board'],
        departmentLabel: 'PWD / UTILITIES',
        shortcut: {
          label: 'View Utilities',
          target: 'resources-utilities',
        },
      },
      {
        id: 'cmp-p3-3',
        playbookId: 'compound',
        phaseNumber: 3,
        title: 'Complete final incident report',
        description:
          'Save one combined summary of actions taken and remaining follow-ups.',
        departments: ['DEOC / Administration'],
        departmentLabel: 'DEOC / ADMIN',
      },
    ],
  },
];

export function createInitialPlaybookState(): PlaybookSimulationState {
  const taskStates: Record<string, PlaybookTaskState> = {};
  for (const pb of PLAYBOOK_DEFINITIONS) {
    for (const task of pb.tasks) {
      taskStates[task.id] = {
        completed: false,
        completedAt: null,
        completedBy: null,
      };
    }
  }

  const playbookRecords: Record<
    PlaybookId,
    PlaybookSimulationState['playbookRecords'][PlaybookId]
  > = {
    landslide: {
      activated: true,
      activatedAt: '07:30 UTC',
      closed: false,
      closedAt: null,
    },
    flash_flood: {
      activated: true,
      activatedAt: '07:30 UTC',
      closed: false,
      closedAt: null,
    },
    drought: {
      activated: false,
      activatedAt: null,
      closed: false,
      closedAt: null,
    },
    compound: {
      activated: false,
      activatedAt: null,
      closed: false,
      closedAt: null,
    },
  };

  return {
    selectedPlaybookId: 'landslide',
    playbookRecords,
    taskStates,
  };
}
