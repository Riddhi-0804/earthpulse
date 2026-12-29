import { CommandCentre } from '../components/command/CommandCentre';
import { useAuth } from '../context/AuthProvider';
import { useRouter } from '../context/RouterContext';
import { ROLE_DEFINITIONS } from '../types/auth';

export function DemoWorkspacePage() {
  const { session, exitDemoWorkspace } = useAuth();
  const { navigate } = useRouter();

  const assignedRole =
    ROLE_DEFINITIONS.find((r) => r.id === (session?.user.role ?? 'analyst')) ??
    ROLE_DEFINITIONS[1];

  const handleExitDemo = () => {
    exitDemoWorkspace();
    navigate('/', { replace: true });
  };

  return (
    <CommandCentre
      organisationName={
        session?.user.organisation.organisationName ??
        'EarthPulse Environmental Intelligence'
      }
      userName={session?.user.displayName ?? 'EarthPulse Demo Analyst'}
      roleTitle={assignedRole.title}
      isDemoMode
      onSignOut={handleExitDemo}
      onHome={handleExitDemo}
    />
  );
}
