import { CommandCentre } from '../components/command/CommandCentre';
import { useAuth } from '../context/AuthProvider';
import { useRouter } from '../context/RouterContext';
import { ROLE_DEFINITIONS } from '../types/auth';

/**
 * Authenticated EarthPulse Authority Command Centre (/dashboard).
 * Preserves ProtectedRoute, onboarding completion gating, and session management.
 */
export function DashboardPlaceholderPage() {
  const { session, signOut } = useAuth();
  const { navigate } = useRouter();

  if (!session) return null;

  const assignedRole =
    ROLE_DEFINITIONS.find((r) => r.id === session.user.role) ??
    ROLE_DEFINITIONS[3];

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <CommandCentre
      organisationName={session.user.organisation.organisationName}
      userName={session.user.displayName}
      roleTitle={assignedRole.title}
      isDemoMode={Boolean(session.isDemo)}
      onSignOut={handleSignOut}
      onHome={() => navigate('/')}
    />
  );
}
