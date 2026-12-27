import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, RotateCcw, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthProvider';

interface DemoHeaderProps {
  activeSectionTitle: string;
  onOpenMobileSidebar: () => void;
  onResetDemo: () => void;
  onExitDemo: (destination: '/' | '/login') => void;
}

export function DemoHeader({
  activeSectionTitle,
  onOpenMobileSidebar,
  onResetDemo,
  onExitDemo,
}: DemoHeaderProps) {
  const { session } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#071713]/95 backdrop-blur-md border-b border-[rgba(164,185,154,0.18)] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Left: Mobile drawer + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open workspace navigation"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[rgba(164,185,154,0.2)] text-[#E8EEE8] shrink-0 cursor-pointer"
        >
          <Menu className="w-4.5 h-4.5" />
        </button>

        <div className="flex items-center gap-2 min-w-0 text-[13.5px]">
          <span className="hidden sm:inline text-[#82958A] whitespace-nowrap">
            Demo Operations Centre
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#315C43]">
            /
          </span>
          <span className="font-display font-semibold text-[#E8EEE8] truncate">
            {activeSectionTitle}
          </span>
        </div>
      </div>

      {/* Right: Persistent DEMO MODE indicator + Reset + Profile Menu */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#B7E47A]/40 bg-[#B7E47A]/10 font-mono text-[10.5px] font-medium tracking-[0.14em] uppercase text-[#B7E47A] whitespace-nowrap shrink-0"
          title="You are viewing isolated simulated demonstration data"
        >
          DEMO MODE
        </span>

        <button
          type="button"
          onClick={onResetDemo}
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[rgba(164,185,154,0.2)] text-[12.5px] font-medium text-[#A4B99A] hover:text-[#E8EEE8] hover:border-[#A4B99A]/45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo</span>
        </button>

        {/* Profile Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="inline-flex items-center gap-2.5 pl-2.5 pr-2 py-1.5 rounded-lg border border-[rgba(164,185,154,0.2)] bg-[#102820]/75 hover:border-[#A4B99A]/45 transition-colors cursor-pointer"
          >
            <span className="w-7 h-7 rounded-full bg-[#315C43]/60 border border-[#A4B99A]/35 flex items-center justify-center font-mono text-[11px] font-medium text-[#B7E47A] shrink-0">
              DA
            </span>
            <span className="hidden xl:block text-left leading-tight">
              <span className="block text-[12.5px] font-medium text-[#E8EEE8] whitespace-nowrap">
                {session?.user.displayName ?? 'EarthPulse Demo Analyst'}
              </span>
              <span className="block font-mono text-[10px] text-[#A4B99A] uppercase tracking-[0.08em]">
                Analyst · Read-Only
              </span>
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#A4B99A] shrink-0" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-72 rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.24)] shadow-2xl overflow-hidden z-50"
            >
              <div className="p-4 border-b border-[rgba(164,185,154,0.14)] space-y-1">
                <p className="font-display text-[14.5px] font-semibold text-[#E8EEE8]">
                  EarthPulse Demo Analyst
                </p>
                <p className="text-[12px] text-[#A4B99A]">
                  EarthPulse Environmental Intelligence
                </p>
                <div className="pt-2 flex flex-wrap gap-x-2 gap-y-1 font-mono text-[10.5px] text-[#82958A]">
                  <span>Role: Analyst</span>
                  <span aria-hidden="true">·</span>
                  <span>Demonstration Region</span>
                </div>
              </div>

              <div className="p-2 space-y-1">
                <div className="px-3 py-2 flex items-start gap-2 text-[11.5px] text-[#82958A]">
                  <Shield className="w-3.5 h-3.5 text-[#A4B99A] shrink-0 mt-0.5" />
                  <span>Isolated read-only session. Production data cannot be modified.</span>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onResetDemo();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-[#E8EEE8] hover:bg-[#102820] transition-colors text-left cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#A4B99A]" />
                  <span>Reset Demo Workspace</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onExitDemo('/');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-[#B7E47A] hover:bg-[#102820] transition-colors text-left cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Exit Demo</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onExitDemo('/login');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12.5px] text-[#A4B99A] hover:text-[#E8EEE8] hover:bg-[#102820] transition-colors text-left cursor-pointer"
                >
                  <span>Exit to Sign In</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
