import type {
  AccessRequestPayload,
  AuthSession,
  OrganisationProfileData,
  PasswordResetPayload,
  SignInCredentials,
  WorkspacePreferences,
} from '../types/auth';

/**
 * EarthPulse Authentication Service (Frontend Prototype Adapter)
 *
 * No backend authentication server is connected in Stage 03.
 * All methods enforce client-side input validation and keep session state
 * strictly in memory—never storing passwords, tokens, or secrets in
 * localStorage, sessionStorage, or URL parameters.
 *
 * Production Backend Integration Contract:
 * - POST /api/auth/sign-in       -> Server-side password hash check (scrypt/argon2),
 *                                   rate limiting, audit log, HttpOnly/Secure/SameSite=None
 *                                   cookie or short-lived Bearer token.
 * - POST /api/auth/sign-out      -> Server session revocation & audit log.
 * - POST /api/auth/access-request-> Persist pending org request (never auto-approve).
 * - POST /api/auth/forgot-password-> Non-enumerating reset token issuance with TTL.
 * - POST /api/auth/reset-password-> Single-use token verification & re-hash.
 * - PATCH /api/org/profile       -> Authenticated org-scoped update with RBAC check.
 * - PATCH /api/user/preferences  -> Authenticated user workspace preferences update.
 * - All roles & permissions MUST be verified server-side per organisation.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 10 characters', test: (p: string) => p.length >= 10 },
  { id: 'upper', label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'One lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { id: 'number', label: 'One number', test: (p: string) => /\d/.test(p) },
  {
    id: 'symbol',
    label: 'One special character',
    test: (p: string) => /[^A-Za-z0-9]/.test(p),
  },
];

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Please enter your official work email address.';
  if (!EMAIL_PATTERN.test(trimmed)) return 'Enter a valid email address.';
  return null;
}

export function sanitizeText(value: string, maxLength = 240): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? 'Authority Member';
  const cleaned = local.replace(/[._-]+/g, ' ').trim();
  if (!cleaned) return 'Authority Member';
  return cleaned
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function deriveOrganisationPlaceholder(email: string): string {
  const domain = (email.split('@')[1] ?? '').split('.')[0] ?? '';
  const safe = sanitizeText(domain, 40);
  if (!safe || ['gmail', 'outlook', 'yahoo', 'hotmail', 'icloud', 'proton'].includes(safe.toLowerCase())) {
    return 'Authorised Organisation (Unassigned)';
  }
  return `${safe.charAt(0).toUpperCase()}${safe.slice(1)} Environmental Office`;
}

export interface ServiceResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export const authService = {
  async signIn(credentials: SignInCredentials): Promise<ServiceResult<AuthSession>> {
    await delay(620);

    const emailError = validateEmail(credentials.email);
    if (emailError) return { ok: false, error: emailError };

    if (!credentials.password || credentials.password.length < 8) {
      return {
        ok: false,
        error: 'Password must be at least 8 characters to continue in prototype mode.',
      };
    }

    const email = sanitizeText(credentials.email.toLowerCase(), 160);
    const now = new Date();
    const ttlMs = credentials.rememberMe ? 8 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;
    const expiresAt = new Date(now.getTime() + ttlMs);

    // Note: Default prototype role is read-only 'viewer' — users cannot self-elevate.
    // Server-side RBAC will assign authoritative roles upon real authentication.
    const session: AuthSession = {
      user: {
        id: 'prototype-session-user',
        email,
        displayName: deriveNameFromEmail(email),
        role: 'viewer',
        organisation: {
          organisationName: deriveOrganisationPlaceholder(email),
          organisationType: 'Disaster Management Authority',
          department: '',
          operatingRegion: 'South Asia & Himalayan Basin',
          designatedContact: email,
        },
        preferences: {
          primaryRegion: 'South Asia & Himalayan Basin',
          temperatureUnit: 'C',
          distanceUnit: 'km',
          dateFormat: 'YYYY-MM-DD',
        },
        onboardingCompleted: false,
      },
      issuedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      isPrototype: true,
    };

    return { ok: true, data: session };
  },

  async signOut(): Promise<ServiceResult<null>> {
    await delay(220);
    return { ok: true, data: null };
  },

  async submitAccessRequest(
    payload: AccessRequestPayload
  ): Promise<ServiceResult<{ referenceId: string }>> {
    await delay(680);

    const emailError = validateEmail(payload.workEmail);
    if (emailError) return { ok: false, error: emailError };

    if (sanitizeText(payload.fullName).length < 2) {
      return { ok: false, error: 'Please provide your full name.' };
    }
    if (sanitizeText(payload.organisationName).length < 2) {
      return { ok: false, error: 'Please provide your organisation name.' };
    }
    if (sanitizeText(payload.reason, 1000).length < 16) {
      return {
        ok: false,
        error: 'Please briefly describe your operational need for access (at least 16 characters).',
      };
    }

    // Generate a non-sensitive UI reference only (no access is granted).
    const randomCode = Math.floor(100000 + Math.random() * 900000);
    return { ok: true, data: { referenceId: `EP-REQ-${randomCode}` } };
  },

  async requestPasswordRecovery(email: string): Promise<ServiceResult<null>> {
    await delay(600);
    const emailError = validateEmail(email);
    if (emailError) return { ok: false, error: emailError };

    // Intentionally return a generic success state without disclosing account existence.
    return { ok: true, data: null };
  },

  async resetPassword(payload: PasswordResetPayload): Promise<ServiceResult<null>> {
    await delay(620);
    const failedRule = PASSWORD_RULES.find((rule) => !rule.test(payload.newPassword));
    if (failedRule) {
      return { ok: false, error: `Password requirement not met: ${failedRule.label}.` };
    }
    if (payload.newPassword !== payload.confirmPassword) {
      return { ok: false, error: 'New password and confirmation do not match.' };
    }
    return { ok: true, data: null };
  },

  async saveOrganisationProfile(
    profile: OrganisationProfileData
  ): Promise<ServiceResult<OrganisationProfileData>> {
    await delay(320);
    if (sanitizeText(profile.organisationName).length < 2) {
      return { ok: false, error: 'Organisation name cannot be empty.' };
    }
    return {
      ok: true,
      data: {
        organisationName: sanitizeText(profile.organisationName, 140),
        organisationType: profile.organisationType,
        department: sanitizeText(profile.department, 120),
        operatingRegion: sanitizeText(profile.operatingRegion, 120),
        designatedContact: sanitizeText(profile.designatedContact, 140),
      },
    };
  },

  async saveWorkspacePreferences(
    preferences: WorkspacePreferences
  ): Promise<ServiceResult<WorkspacePreferences>> {
    await delay(260);
    return { ok: true, data: { ...preferences } };
  },
};
