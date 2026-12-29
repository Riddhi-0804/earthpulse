export type PlaybookId = 'landslide' | 'flash_flood' | 'drought' | 'compound';

export type PlaybookActivationStatus =
  | 'RECOMMENDED NOW'
  | 'ACTIVE'
  | 'STANDBY'
  | 'COMPLETED';

export type DepartmentId =
  | 'PWD'
  | 'Police'
  | 'SDRF'
  | 'Health'
  | 'Jal Board'
  | 'DEOC / Administration'
  | 'GSI'
  | 'Electricity Board'
  | 'Telecom';

export type CrossTabTarget =
  | 'overview'
  | 'routes-corridors'
  | 'routes-shelters'
  | 'resources-fleet'
  | 'resources-inventory'
  | 'resources-utilities';

export interface CrossTabShortcut {
  label: string;
  target: CrossTabTarget;
  zoneId?: string;
}

export interface PlaybookTaskDefinition {
  id: string;
  playbookId: PlaybookId;
  phaseNumber: 1 | 2 | 3;
  title: string;
  description: string;
  departments: DepartmentId[];
  departmentLabel: string;
  shortcut?: CrossTabShortcut;
  relatedZoneId?: string;
}

export interface PlaybookTaskState {
  completed: boolean;
  completedAt: string | null;
  completedBy: string | null;
}

export interface PlaybookPhaseDefinition {
  number: 1 | 2 | 3;
  title: string;
  timeWindow: string;
  purpose: string;
}

export interface PlaybookDefinition {
  id: PlaybookId;
  name: string;
  shortName: string;
  hazardCategory: string;
  zoneIds: string[];
  zoneLabel: string;
  description: string;
  phases: PlaybookPhaseDefinition[];
  tasks: PlaybookTaskDefinition[];
}

export interface PlaybookRecordState {
  activated: boolean;
  activatedAt: string | null;
  closed: boolean;
  closedAt: string | null;
}

export interface PlaybookSimulationState {
  selectedPlaybookId: PlaybookId;
  playbookRecords: Record<PlaybookId, PlaybookRecordState>;
  taskStates: Record<string, PlaybookTaskState>;
}

export interface EvaluatedPlaybook extends PlaybookDefinition {
  status: PlaybookActivationStatus;
  isRecommended: boolean;
  isActivated: boolean;
  isClosed: boolean;
  triggerConditions: string[];
  completedCount: number;
  totalCount: number;
  progressPct: number;
  activeDepartments: DepartmentId[];
}

export interface PhaseProgressSummary {
  phaseNumber: 1 | 2 | 3;
  completedCount: number;
  totalCount: number;
  progressPct: number;
}

export interface PlaybookOperationalSummary {
  activePlaybookCount: number;
  activePlaybookNames: string[];
  recommendedOnlyCount: number;
  totalCompletedSteps: number;
  totalSteps: number;
  overallProgressPct: number;
  activeAgencies: DepartmentId[];
  activeAgencyCount: number;
}

export interface PlaybookClosureCheck {
  canClose: boolean;
  pendingTaskCount: number;
  reason: string | null;
}
