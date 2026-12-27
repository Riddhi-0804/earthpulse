/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthProvider';
import { RouterProvider, useRouter } from './context/RouterContext';
import { AuthLayout } from './components/auth/AuthLayout';
import { LoginForm } from './components/auth/LoginForm';
import { OrganisationAccessForm } from './components/auth/OrganisationAccessForm';
import { ForgotPasswordForm } from './components/auth/ForgotPasswordForm';
import { ResetPasswordForm } from './components/auth/ResetPasswordForm';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPlaceholderPage } from './pages/DashboardPlaceholderPage';
import { DemoWorkspacePage } from './pages/DemoWorkspacePage';

function LoginRoute() {
  const { isAuthenticated, isDemoMode, session } = useAuth();
  const { navigate } = useRouter();

  useEffect(() => {
    if (isAuthenticated && session) {
      if (isDemoMode) {
        navigate('/demo', { replace: true });
      } else {
        navigate(session.user.onboardingCompleted ? '/dashboard' : '/onboarding', {
          replace: true,
        });
      }
    }
  }, [isAuthenticated, isDemoMode, session, navigate]);

  if (isAuthenticated) return null;

  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  );
}

function DemoRoute() {
  const { isAuthenticated, isDemoMode, enterDemoWorkspace } = useAuth();

  // Initialize isolated demo session automatically when navigating to /demo
  // unless a normal authenticated session is active (keep them isolated).
  useEffect(() => {
    if (!isAuthenticated) {
      enterDemoWorkspace();
    }
  }, [isAuthenticated, enterDemoWorkspace]);

  // If a real non-demo session is active, avoid mixing real and demo contexts
  if (isAuthenticated && !isDemoMode) {
    return (
      <AuthLayout>
        <div className="rounded-[20px] ep-glass p-8 space-y-4 text-center">
          <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#B7E47A]">
            Session Isolation Active
          </p>
          <h1 className="font-display text-[24px] font-semibold text-[#E8EEE8]">
            Sign out to enter Demo Mode
          </h1>
          <p className="text-[14px] text-[#82958A]">
            For data isolation, the demonstration workspace cannot run inside a normal
            organisation session.
          </p>
        </div>
      </AuthLayout>
    );
  }

  return <DemoWorkspacePage />;
}

function AppRoutes() {
  const { pathname } = useRouter();

  switch (pathname) {
    case '/login':
      return <LoginRoute />;

    case '/request-access':
      return (
        <AuthLayout wide>
          <OrganisationAccessForm />
        </AuthLayout>
      );

    case '/forgot-password':
      return (
        <AuthLayout>
          <ForgotPasswordForm />
        </AuthLayout>
      );

    case '/reset-password':
      return (
        <AuthLayout>
          <ResetPasswordForm />
        </AuthLayout>
      );

    case '/demo':
      return <DemoRoute />;

    case '/onboarding':
      return (
        <ProtectedRoute redirectIfOnboardedTo="/dashboard">
          <OnboardingPage />
        </ProtectedRoute>
      );

    case '/dashboard':
      return (
        <ProtectedRoute requireOnboardingComplete>
          <DashboardPlaceholderPage />
        </ProtectedRoute>
      );

    case '/':
    default:
      return <LandingPage />;
  }
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </RouterProvider>
    </MotionConfig>
  );
}
