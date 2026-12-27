import { useEffect } from 'react';
import { useAuth } from '../../context/AuthProvider';
import { useRouter, type AppRoute } from '../../context/RouterContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireOnboardingComplete?: boolean;
  redirectIfOnboardedTo?: AppRoute;
}

/**
 * Frontend route guard matching the planned backend authentication lifecycle.
 * Note: Client-side route guards improve UX only; real authorisation MUST be
 * enforced server-side on every protected API endpoint.
 */
export function ProtectedRoute({
  children,
  requireOnboardingComplete = false,
  redirectIfOnboardedTo,
}: ProtectedRouteProps) {
  const { isAuthenticated, session } = useAuth();
  const { navigate } = useRouter();

  const isDemo = Boolean(session?.isDemo);
  const onboardingDone = session?.user.onboardingCompleted ?? false;

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
      return;
    }
    if (isDemo) {
      navigate('/demo', { replace: true });
      return;
    }
    if (requireOnboardingComplete && !onboardingDone) {
      navigate('/onboarding', { replace: true });
      return;
    }
    if (redirectIfOnboardedTo && onboardingDone) {
      navigate(redirectIfOnboardedTo, { replace: true });
    }
  }, [
    isAuthenticated,
    isDemo,
    onboardingDone,
    requireOnboardingComplete,
    redirectIfOnboardedTo,
    navigate,
  ]);

  if (!isAuthenticated || isDemo) return null;
  if (requireOnboardingComplete && !onboardingDone) return null;
  if (redirectIfOnboardedTo && onboardingDone) return null;

  return <>{children}</>;
}
