import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  RotateCcw,
  Shield,
  X,
} from 'lucide-react';
import { BrandMark } from '../BrandMark';
import type { OperatingMode, PriorityQueueItem } from '../../types/commandCentre';

export type CommandNavId =
  | 'overview'
  | 'routes'
  | 'resources'
  | 'playbook';

export const COMMAND_NAV_ITEMS: {
  id: CommandNavId;
  label: string;
}[] = [
  { id: 'overview', label: 'Dashboard' },
  { id: 'routes', label: 'Routes & Shelters' },
  { id: 'resources', label: 'Resources & Dispatch' },
  { id: 'playbook', label: 'Emergency Playbook' },
];

interface CommandHeaderProps {
  activeNav: CommandNavId;
  onSelectNav: (nav: CommandNavId) => void;
  organisationName: string;
  userName: string;
  roleTitle: string;
  mode: OperatingMode;
  isDemoMode: boolean;
  priorityAlerts: PriorityQueueItem[];
  onSelectZoneFromAlert: (zoneId: string) => void;
  onResetDemo: () => void;
  onSignOut: () => void;
  onHome: () => void;
}

export function CommandHeader({
  activeNav,
  onSelectNav,
  organisationName,
  userName,
  roleTitle,
  mode,
  isDemoMode,
  priorityAlerts,
  onSelectZoneFromAlert,
  onResetDemo,
  onSignOut,
  onHome,
}: CommandHeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const p1Alerts = priorityAlerts.filter((item) => item.priority === 'P1');
  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'EP';

  return (
    <header className="sticky top-0 z-50 bg-[#071713]/96 backdrop-blur-md border-b border-[rgba(164,185,154,0.2)]">
      <div className="max-w-[1920px] mx-auto px-5 lg:px-7 h-17 flex items-center justify-between gap-5">
        {/* Left: Brand + Command Centre + Organisation */}
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onHome}
            className="inline-flex items-center gap-2.5 text-[#E8EEE8] whitespace-nowrap cursor-pointer focus-visible:outline-none"
            aria-label="EarthPulse home"
          >
            <BrandMark size={26} />
            <span className="font-display text-[16px] font-semibold tracking-[0.14em] uppercase">
              Earth<span className="text-[#B7E47A]">Pulse</span>
            </span>
          </button>

          <span aria-hidden="true" className="hidden sm:inline text-[#315C43]">
            /
          </span>

          <div className="hidden sm:flex flex-col leading-tight min-w-0">
            <span className="font-display text-[13.5px] font-medium text-[#E8EEE8] whitespace-nowrap">
              Command Centre
            </span>
            <span className="font-mono text-[11px] text-[#82958A] truncate max-w-[200px] xl:max-w-[275px]">
              {organisationName}
            </span>
          </div>
        </div>

        {/* Center: Primary Navigation */}
        <nav
          aria-label="Command Centre navigation"
          className="hidden lg:flex items-center gap-1.5 min-w-0 shrink-0"
        >
          {COMMAND_NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative px-3.5 py-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 rounded-md transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#B7E47A] bg-[#102820] border border-[#B7E47A]/35'
                    : 'text-[#A4B99A] hover:text-[#E8EEE8] hover:bg-[#102820]/55 border border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Mode indicator, Notifications, Profile, Mobile Nav Toggle */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <span className="hidden 2xl:inline-flex items-center px-2.5 py-1 rounded font-mono text-[11px] font-medium tracking-[0.1em] uppercase whitespace-nowrap border border-[rgba(164,185,154,0.22)] text-[#A4B99A]">
            {mode === 'live' ? 'LIVE' : 'SIM'}
          </span>

          {isDemoMode && (
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded border border-[#D1B159]/45 bg-[#D1B159]/10 font-mono text-[11px] font-medium tracking-[0.1em] uppercase text-[#e6c976] whitespace-nowrap">
              DEMO
            </span>
          )}

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-label={`Priority alerts (${p1Alerts.length} P1)`}
              aria-expanded={notifOpen}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-md border border-[rgba(164,185,154,0.2)] bg-[#102820]/70 text-[#A4B99A] hover:text-[#E8EEE8] hover:border-[#A4B99A]/45 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {p1Alerts.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#B85A52] text-[#fff] font-mono text-[9.5px] font-medium flex items-center justify-center tabular-nums">
                  {p1Alerts.length}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                role="region"
                aria-label="Active priority notifications"
                className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.26)] shadow-2xl overflow-hidden z-50"
              >
                <div className="px-4 py-3 border-b border-[rgba(164,185,154,0.14)] flex items-center justify-between">
                  <span className="font-display text-[13.5px] font-semibold text-[#E8EEE8]">
                    Priority Review Alerts
                  </span>
                  <span className="font-mono text-[10px] text-[#82958A] uppercase">
                    {mode === 'live' ? 'Live Context' : 'Simulated'}
                  </span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[rgba(164,185,154,0.1)]">
                  {priorityAlerts.slice(0, 4).map((alert) => (
                    <button
                      key={alert.zoneId}
                      type="button"
                      onClick={() => {
                        onSelectZoneFromAlert(alert.zoneId);
                        onSelectNav('overview');
                        setNotifOpen(false);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-[#102820] transition-colors cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[10.5px]">
                        <span
                          className={
                            alert.priority === 'P1'
                              ? 'text-[#e88b84]'
                              : alert.priority === 'P2'
                                ? 'text-[#d48046]'
                                : 'text-[#569e6b]'
                          }
                        >
                          {alert.priority} · {alert.hazardLabel}
                        </span>
                        <span className="text-[#82958A] tabular-nums">
                          {alert.riskScore}/100
                        </span>
                      </div>
                      <p className="text-[13px] font-medium text-[#E8EEE8]">
                        {alert.zoneName}
                      </p>
                      <p className="text-[11.5px] text-[#82958A] line-clamp-1">
                        {alert.exposedSettlementNames.length > 0
                          ? `Exposure: ${alert.exposedSettlementNames.join(', ')}`
                          : 'Select zone to inspect ChainReaction pathway'}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-2 pl-2 pr-2 py-1 rounded-md border border-[rgba(164,185,154,0.2)] bg-[#102820]/70 hover:border-[#A4B99A]/45 transition-colors cursor-pointer"
            >
              <span className="w-6.5 h-6.5 rounded-full bg-[#315C43]/70 border border-[#A4B99A]/35 flex items-center justify-center font-mono text-[10px] font-medium text-[#B7E47A] shrink-0">
                {initials}
              </span>
              <span className="hidden xl:block text-left leading-tight">
                <span className="block text-[13px] font-medium text-[#E8EEE8] whitespace-nowrap">
                  {isDemoMode ? 'Demo Analyst' : userName}
                </span>
                <span className="block font-mono text-[10.5px] text-[#A4B99A] uppercase tracking-[0.06em] whitespace-nowrap">
                  {roleTitle}
                </span>
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#A4B99A] shrink-0" />
            </button>

            {profileOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-68 rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.26)] shadow-2xl overflow-hidden z-50"
              >
                <div className="p-4 border-b border-[rgba(164,185,154,0.14)] space-y-1">
                  <p className="font-display text-[14px] font-semibold text-[#E8EEE8]">
                    {userName}
                  </p>
                  <p className="text-[12px] text-[#A4B99A]">{organisationName}</p>
                  <p className="font-mono text-[10.5px] text-[#82958A]">
                    Role: {roleTitle} {isDemoMode ? '· Isolated Demo' : '· Prototype Session'}
                  </p>
                </div>
                <div className="p-2 space-y-1">
                  {isDemoMode && (
                    <>
                      <div className="px-3 py-2 flex items-start gap-2 text-[11px] text-[#82958A]">
                        <Shield className="w-3.5 h-3.5 text-[#B7E47A] shrink-0 mt-0.5" />
                        <span>Demo workspace records stay isolated in memory.</span>
                      </div>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileOpen(false);
                          onResetDemo();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12.5px] text-[#E8EEE8] hover:bg-[#102820] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#A4B99A]" />
                        <span>Reset Demo Workspace</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      onSignOut();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12.5px] font-medium text-[#B7E47A] hover:bg-[#102820] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{isDemoMode ? 'Exit Demo Workspace' : 'Sign Out'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile/Tablet Navigation Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-[rgba(164,185,154,0.2)] bg-[#102820]/70 text-[#E8EEE8] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Collapsible Navigation Bar for Tablet/Mobile */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Command Centre navigation"
          className="lg:hidden border-t border-[rgba(164,185,154,0.16)] bg-[#061410] px-4 py-3 flex flex-wrap gap-1.5"
        >
          {COMMAND_NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-2 rounded-md text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#102820] text-[#B7E47A] border border-[#B7E47A]/40'
                    : 'text-[#A4B99A] hover:text-[#E8EEE8] border border-[rgba(164,185,154,0.14)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {isDemoMode && (
            <button
              type="button"
              onClick={() => {
                onResetDemo();
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2 rounded-md text-[12.5px] font-medium text-[#e6c976] border border-[#D1B159]/35 cursor-pointer"
            >
              Reset Demo
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
