import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Bell,
  FileText,
  GitBranch,
  LayoutGrid,
  Map as MapIcon,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { BrandMark } from '../BrandMark';

export type DemoTabId =
  | 'overview'
  | 'exposure'
  | 'chainreaction'
  | 'scenarios'
  | 'alerts'
  | 'report'
  | 'settings';

export const DEMO_NAV_ITEMS: {
  id: DemoTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'exposure', label: 'Regional Exposure', icon: MapIcon },
  { id: 'chainreaction', label: 'ChainReaction', icon: GitBranch },
  { id: 'scenarios', label: 'Scenario Explorer', icon: SlidersHorizontal },
  { id: 'alerts', label: 'Alerts & Actions', icon: Bell },
  { id: 'report', label: 'Preparedness Report', icon: FileText },
  { id: 'settings', label: 'Workspace Info', icon: ShieldCheck },
];

interface DemoSidebarProps {
  activeTab: DemoTabId;
  mobileOpen: boolean;
  onSelectTab: (tab: DemoTabId) => void;
  onCloseMobile: () => void;
  onExitDemo: () => void;
}

export function DemoSidebar({
  activeTab,
  mobileOpen,
  onSelectTab,
  onCloseMobile,
  onExitDemo,
}: DemoSidebarProps) {
  const navContent = (
    <div className="flex flex-col h-full bg-[#061410] border-r border-[rgba(164,185,154,0.16)]">
      {/* Brand Lockup */}
      <div className="h-16 px-5 border-b border-[rgba(164,185,154,0.14)] flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={onExitDemo}
          className="inline-flex items-center gap-2.5 text-[#E8EEE8] cursor-pointer whitespace-nowrap"
          title="Return to EarthPulse home"
        >
          <BrandMark size={24} />
          <span className="font-display text-[15px] font-semibold tracking-[0.14em] uppercase">
            Earth<span className="text-[#B7E47A]">Pulse</span>
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close workspace navigation"
          className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[#A4B99A] hover:text-[#E8EEE8] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Workspace Identity Summary */}
      <div className="px-5 py-4 border-b border-[rgba(164,185,154,0.1)]">
        <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#82958A]">
          Active Workspace
        </p>
        <p className="mt-1 text-[13.5px] font-medium text-[#E8EEE8] leading-snug">
          Demo Operations Centre
        </p>
        <p className="mt-0.5 font-mono text-[11px] text-[#A4B99A]">
          Demonstration Region
        </p>
      </div>

      {/* Navigation List */}
      <nav aria-label="Demo workspace sections" className="flex-1 p-3 space-y-1 overflow-y-auto">
        {DEMO_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors text-left cursor-pointer ${
                isActive
                  ? 'bg-[#102820] text-[#B7E47A] border border-[rgba(183,228,122,0.3)]'
                  : 'text-[#A4B99A] hover:text-[#E8EEE8] hover:bg-[#102820]/55 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Isolated Data Notice */}
      <div className="p-4 m-3 rounded-xl bg-[#102820]/60 border border-[rgba(164,185,154,0.14)] space-y-1.5">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] uppercase text-[#B7E47A]">
          <Activity className="w-3.5 h-3.5 shrink-0" />
          <span>Simulated Environment</span>
        </div>
        <p className="text-[11.5px] leading-relaxed text-[#82958A]">
          Preconfigured fictional records. External APIs and real-world actions are disabled.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="absolute inset-0 bg-[#040e0b]/80 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-72 max-w-[85vw] h-full shadow-2xl"
            >
              {navContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
