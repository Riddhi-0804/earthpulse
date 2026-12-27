import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type AppRoute =
  | '/'
  | '/login'
  | '/request-access'
  | '/forgot-password'
  | '/reset-password'
  | '/onboarding'
  | '/dashboard'
  | '/demo';

const KNOWN_ROUTES: AppRoute[] = [
  '/',
  '/login',
  '/request-access',
  '/forgot-password',
  '/reset-password',
  '/onboarding',
  '/dashboard',
  '/demo',
];

function normalizePath(rawPath: string): AppRoute {
  const cleaned = rawPath.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (KNOWN_ROUTES.includes(cleaned as AppRoute)) {
    return cleaned as AppRoute;
  }
  return '/';
}

interface RouterContextValue {
  pathname: AppRoute;
  navigate: (to: AppRoute, options?: { replace?: boolean; hash?: string }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [pathname, setPathname] = useState<AppRoute>(() =>
    normalizePath(window.location.pathname)
  );

  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (to: AppRoute, options?: { replace?: boolean; hash?: string }) => {
      const targetUrl = options?.hash ? `${to}${options.hash}` : to;
      if (options?.replace) {
        window.history.replaceState({}, '', targetUrl);
      } else if (window.location.pathname + window.location.hash !== targetUrl) {
        window.history.pushState({}, '', targetUrl);
      }
      setPathname(to);

      if (options?.hash) {
        window.requestAnimationFrame(() => {
          window.setTimeout(() => {
            const el = document.querySelector(options.hash!);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 40);
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    []
  );

  const value = useMemo(() => ({ pathname, navigate }), [pathname, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}
