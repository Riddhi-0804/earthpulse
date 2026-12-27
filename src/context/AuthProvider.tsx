import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { authService } from '../services/authService';
import type {
  AuthSession,
  OrganisationProfileData,
  SignInCredentials,
  WorkspacePreferences,
} from '../types/auth';

interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  isLoading: boolean;
  authNotice: string | null;
  signIn: (credentials: SignInCredentials) => Promise<{ ok: boolean; error?: string }>;
  enterDemoWorkspace: () => void;
  exitDemoWorkspace: () => void;
  signOut: () => Promise<void>;
  simulateSessionExpiry: () => void;
  updateOrganisationProfile: (
    profile: OrganisationProfileData
  ) => Promise<{ ok: boolean; error?: string }>;
  updateWorkspacePreferences: (
    prefs: WorkspacePreferences
  ) => Promise<{ ok: boolean; error?: string }>;
  completeOnboarding: () => void;
  clearAuthNotice: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * In-memory authentication & isolated demo session manager.
 * Deliberately avoids storing credentials or session tokens in
 * localStorage / sessionStorage. Demo sessions are strictly read-only
 * with respect to organisation records and role permissions.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Check session expiration periodically while active (non-demo sessions)
  useEffect(() => {
    if (!session || session.isDemo) return;
    const expiryMs = Date.parse(session.expiresAt) - Date.now();
    if (expiryMs <= 0) {
      setSession(null);
      setAuthNotice('Your session has expired. Please sign in again to continue.');
      return;
    }
    const timer = window.setTimeout(() => {
      setSession(null);
      setAuthNotice('Your session has expired. Please sign in again to continue.');
    }, expiryMs);
    return () => window.clearTimeout(timer);
  }, [session]);

  const signIn = useCallback(async (credentials: SignInCredentials) => {
    setIsLoading(true);
    setAuthNotice(null);
    try {
      const result = await authService.signIn(credentials);
      if (result.ok && result.data) {
        setSession(result.data);
        return { ok: true };
      }
      return { ok: false, error: result.error ?? 'Unable to complete sign in.' };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const enterDemoWorkspace = useCallback(() => {
    setAuthNotice(null);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 12 * 60 * 60 * 1000);
    setSession({
      user: {
        id: 'earthpulse-demo-analyst',
        email: 'demo.analyst@earthpulse.org',
        displayName: 'EarthPulse Demo Analyst',
        role: 'analyst',
        workspaceName: 'Demo Operations Centre',
        organisation: {
          organisationName: 'EarthPulse Environmental Intelligence',
          organisationType: 'Environmental Agency',
          department: 'Demo Operations Centre',
          operatingRegion: 'Demonstration Region',
          designatedContact: 'demo.analyst@earthpulse.org',
        },
        preferences: {
          primaryRegion: 'Demonstration Region',
          temperatureUnit: 'C',
          distanceUnit: 'km',
          dateFormat: 'YYYY-MM-DD',
        },
        onboardingCompleted: true,
      },
      issuedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      isPrototype: true,
      isDemo: true,
    });
  }, []);

  const exitDemoWorkspace = useCallback(() => {
    setSession((prev) => (prev?.isDemo ? null : prev));
    setAuthNotice(null);
  }, []);

  const signOut = useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.signOut();
      setSession(null);
      setAuthNotice('You have been signed out of the workspace prototype.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const simulateSessionExpiry = useCallback(() => {
    setSession(null);
    setAuthNotice('Your session has expired. Please sign in again to continue.');
  }, []);

  const updateOrganisationProfile = useCallback(
    async (profile: OrganisationProfileData) => {
      if (session?.isDemo) {
        return {
          ok: false,
          error: 'Demo accounts have read-only access to organisational settings.',
        };
      }
      const result = await authService.saveOrganisationProfile(profile);
      if (result.ok && result.data) {
        setSession((prev) =>
          prev && !prev.isDemo
            ? {
                ...prev,
                user: { ...prev.user, organisation: result.data! },
              }
            : prev
        );
        return { ok: true };
      }
      return { ok: false, error: result.error ?? 'Unable to save organisation details.' };
    },
    [session?.isDemo]
  );

  const updateWorkspacePreferences = useCallback(
    async (prefs: WorkspacePreferences) => {
      if (session?.isDemo) {
        return {
          ok: false,
          error: 'Demo accounts have read-only access to organisational preferences.',
        };
      }
      const result = await authService.saveWorkspacePreferences(prefs);
      if (result.ok && result.data) {
        setSession((prev) =>
          prev && !prev.isDemo
            ? {
                ...prev,
                user: { ...prev.user, preferences: result.data! },
              }
            : prev
        );
        return { ok: true };
      }
      return { ok: false, error: result.error ?? 'Unable to save workspace preferences.' };
    },
    [session?.isDemo]
  );

  const completeOnboarding = useCallback(() => {
    setSession((prev) =>
      prev && !prev.isDemo
        ? {
            ...prev,
            user: { ...prev.user, onboardingCompleted: true },
          }
        : prev
    );
  }, []);

  const clearAuthNotice = useCallback(() => setAuthNotice(null), []);

  const value = useMemo(
    () => ({
      session,
      isAuthenticated: session !== null,
      isDemoMode: Boolean(session?.isDemo),
      isLoading,
      authNotice,
      signIn,
      enterDemoWorkspace,
      exitDemoWorkspace,
      signOut,
      simulateSessionExpiry,
      updateOrganisationProfile,
      updateWorkspacePreferences,
      completeOnboarding,
      clearAuthNotice,
    }),
    [
      session,
      isLoading,
      authNotice,
      signIn,
      enterDemoWorkspace,
      exitDemoWorkspace,
      signOut,
      simulateSessionExpiry,
      updateOrganisationProfile,
      updateWorkspacePreferences,
      completeOnboarding,
      clearAuthNotice,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
