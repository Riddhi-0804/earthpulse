export type UserRole = 'administrator' | 'analyst' | 'incident_manager' | 'viewer';

export type OrganisationType =
  | 'Government Department'
  | 'Disaster Management Authority'
  | 'Environmental Agency'
  | 'Research Institution'
  | 'Emergency Response Organisation'
  | 'Other';

export type TemperatureUnit = 'C' | 'F';
export type DistanceUnit = 'km' | 'mi';
export type DateFormatPreference = 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'MM/DD/YYYY';

export interface OrganisationProfileData {
  organisationName: string;
  organisationType: OrganisationType;
  department: string;
  operatingRegion: string;
  designatedContact: string;
}

export interface WorkspacePreferences {
  primaryRegion: string;
  temperatureUnit: TemperatureUnit;
  distanceUnit: DistanceUnit;
  dateFormat: DateFormatPreference;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  workspaceName?: string;
  organisation: OrganisationProfileData;
  preferences: WorkspacePreferences;
  onboardingCompleted: boolean;
}

export interface AuthSession {
  user: AuthUser;
  issuedAt: string;
  expiresAt: string;
  isPrototype: true;
  isDemo?: boolean;
}

export interface SignInCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface AccessRequestPayload {
  fullName: string;
  workEmail: string;
  organisationName: string;
  organisationType: OrganisationType;
  department: string;
  countryAndRegion: string;
  reason: string;
}

export interface PasswordResetPayload {
  newPassword: string;
  confirmPassword: string;
}

export interface RoleDefinition {
  id: UserRole;
  title: string;
  scope: string;
  description: string;
  capabilities: string[];
}

export const ORGANISATION_TYPES: OrganisationType[] = [
  'Government Department',
  'Disaster Management Authority',
  'Environmental Agency',
  'Research Institution',
  'Emergency Response Organisation',
  'Other',
];

export const MONITORING_REGIONS: string[] = [
  'South Asia & Himalayan Basin',
  'Southeast Asia & Coastal Delta',
  'East Asia & Pacific Rim',
  'Europe & Mediterranean Basin',
  'Sub-Saharan Africa',
  'North America & Great Plains',
  'Latin America & Andean Corridor',
  'Oceania & Island States',
];

export const ROLE_DEFINITIONS: RoleDefinition[] = [
  {
    id: 'administrator',
    title: 'Administrator',
    scope: 'Organisation Governance',
    description:
      'Manages organisation settings, user access requests, and workspace configuration within their authorised organisation.',
    capabilities: [
      'Update organisation profile & workspace defaults',
      'Approve or revoke member access within organisation scope',
      'Review authentication and access audit activity',
    ],
  },
  {
    id: 'analyst',
    title: 'Analyst',
    scope: 'Environmental Assessment',
    description:
      'Reviews environmental observations, multi-hazard assessments, and structured analytical reports.',
    capabilities: [
      'Inspect environmental signals & hazard context',
      'Annotate analytical findings for briefing review',
      'Export structured assessment summaries',
    ],
  },
  {
    id: 'incident_manager',
    title: 'Incident Manager',
    scope: 'Preparedness Coordination',
    description:
      'Reviews potential cascading risks and coordinates preparedness workflows across authorised teams.',
    capabilities: [
      'Examine cascading risk pathways & corridor exposure',
      'Coordinate readiness checklists & briefings',
      'Share approved preparedness context internally',
    ],
  },
  {
    id: 'viewer',
    title: 'Viewer',
    scope: 'Read-Only Access',
    description:
      'Can view authorised dashboards and reports without modifying workspace settings or operational data.',
    capabilities: [
      'View shared situational briefings & reports',
      'Read authorised regional hazard overviews',
      'No configuration or user management permissions',
    ],
  },
];
