import { LogOut } from 'lucide-react';
import { BrandMark } from '../BrandMark';
import { useAuth } from '../../context/AuthProvider';
import { useRouter } from '../../context/RouterContext';

interface OnboardingLayoutProps {
  children: React.ReactNode;
}

export function OnboardingLayout({ children }: OnboardingLayoutProps) {
  const { session, signOut, isLoading } = useAuth();
  const { navigate } = useRouter();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="relative min-h-[100svh] bg-[#071713] text-[#E8EEE8] flex flex-col overflow-x-hidden">
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 ep-topo-grid opacity-35" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 50% at 50% 0%, rgba(49,92,67,0.28) 0%, rgba(7,23,19,0) 72%)',
          }}
        />
      </div>

      {/* Top Bar */}
      <header className="relative z-10 border-b border-[rgba(164,185,154,0.16)] bg-[#071713]/85 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 h-18 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-3 text-[#E8EEE8] whitespace-nowrap shrink-0">
            <BrandMark size={26} />
            <span className="font-display text-[16px] font-semibold tracking-[0.14em] uppercase">
              Earth<span className="text-[#B7E47A]">Pulse</span>
            </span>
          </div>

          <div className="flex items-center gap-4 min-w-0">
            {session && (
              <span className="hidden sm:inline font-mono text-[11.5px] text-[#A4B99A] truncate max-w-[220px]">
                {session.user.email}
              </span>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[rgba(164,185,154,0.22)] text-[12.5px] font-medium text-[#E8EEE8] hover:border-[#A4B99A]/60 transition-colors shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#A4B99A]" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-6 lg:px-10 py-10 lg:py-14">
        {children}
      </main>

      <footer className="relative z-10 max-w-5xl w-full mx-auto px-6 lg:px-10 py-6 text-[12px] text-[#82958A] flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[rgba(164,185,154,0.1)]">
        <span>EarthPulse Authority Onboarding · Prototype Preview</span>
        <span className="font-mono text-[11px] text-[#A4B99A]/80">
          In-memory session · No backend persistence yet
        </span>
      </footer>
    </div>
  );
}
