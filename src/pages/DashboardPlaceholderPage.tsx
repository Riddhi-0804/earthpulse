import { ArrowLeft, LogOut, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthProvider';
import { useRouter } from '../context/RouterContext';
import { ROLE_DEFINITIONS } from '../types/auth';

/**
 * Placeholder route for the future EarthPulse Command Centre (/dashboard).
 * Intentionally contains no operational monitoring, maps, predictions, or AI features.
 */
export function DashboardPlaceholderPage() {
  const { session, signOut, simulateSessionExpiry } = useAuth();
  const { navigate } = useRouter();

  if (!session) return null;

  const assignedRole =
    ROLE_DEFINITIONS.find((r) => r.id === session.user.role) ?? ROLE_DEFINITIONS[3];

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const handleExpirePreview = () => {
    simulateSessionExpiry();
    navigate('/login', { replace: true });
  };

  return (
    <div className="relative min-h-[100svh] bg-[#071713] text-[#E8EEE8] flex flex-col">
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 ep-topo-grid opacity-35" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(49,92,67,0.28) 0%, rgba(7,23,19,0) 70%)',
          }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-[rgba(164,185,154,0.16)] bg-[#071713]/88 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 h-18 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-3 text-[#E8EEE8] cursor-pointer whitespace-nowrap shrink-0"
          >
            <BrandMark size={26} />
            <span className="font-display text-[16px] font-semibold tracking-[0.14em] uppercase">
              Earth<span className="text-[#B7E47A]">Pulse</span>
            </span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[rgba(164,185,154,0.24)] text-[13px] font-medium text-[#E8EEE8] hover:border-[#A4B99A]/60 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#A4B99A]" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Placeholder Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 lg:px-10 py-14">
        <div className="w-full max-w-3xl rounded-[20px] ep-glass p-8 sm:p-11 space-y-8">
          <div className="flex items-start gap-4">
            <span className="w-11 h-11 rounded-full bg-[#B7E47A]/14 border border-[#B7E47A]/45 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#B7E47A]" />
            </span>
            <div>
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B7E47A]">
                Command Centre · Reserved Route (/dashboard)
              </p>
              <h1 className="mt-2 font-display text-[28px] sm:text-[34px] font-semibold text-[#E8EEE8] leading-[1.15] tracking-[-0.02em]">
                Onboarding complete.
              </h1>
              <p className="mt-3 text-[15px] leading-[1.7] text-[#82958A]">
                This route is a Stage 03 placeholder reserved for the future EarthPulse Command
                Centre. Monitoring integrations, hazard prediction models, ChainReaction engine,
                geospatial maps, and AI analysis are scheduled for later stages.
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[rgba(164,185,154,0.14)] text-[13.5px]">
            <div className="rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.14)] p-4">
              <dt className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#82958A]">
                Authenticated Prototype Session
              </dt>
              <dd className="mt-1.5 text-[#E8EEE8] font-medium truncate">
                {session.user.email}
              </dd>
              <dd className="mt-1 text-[12.5px] text-[#B7E47A]">
                Role: {assignedRole.title}
              </dd>
            </div>

            <div className="rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.14)] p-4">
              <dt className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#82958A]">
                Active Workspace Context
              </dt>
              <dd className="mt-1.5 text-[#E8EEE8] font-medium truncate">
                {session.user.organisation.organisationName}
              </dd>
              <dd className="mt-1 font-mono text-[12px] text-[#A4B99A]">
                {session.user.preferences.primaryRegion} · °
                {session.user.preferences.temperatureUnit} ·{' '}
                {session.user.preferences.distanceUnit}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#B7E47A] text-[#071713] text-[13.5px] font-semibold hover:bg-[#c8ef93] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Landing Page</span>
            </button>

            <button
              type="button"
              onClick={handleExpirePreview}
              className="min-h-[44px] px-4 py-2 text-[13px] font-medium text-[#A4B99A] hover:text-[#E8EEE8] transition-colors cursor-pointer"
            >
              Test expired-session redirect
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
