import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Filter,
  Lock,
  Play,
  ShieldAlert,
  Square,
  X,
} from 'lucide-react';
import { PLAYBOOK_DEPARTMENTS } from '../../data/emergencyPlaybookData';
import {
  canClosePlaybook,
  computePhaseProgress,
} from '../../services/playbookEngine';
import type { ActivityLogEntry, OperatingMode } from '../../types/commandCentre';
import type {
  CrossTabShortcut,
  DepartmentId,
  EvaluatedPlaybook,
  PlaybookActivationStatus,
  PlaybookId,
  PlaybookOperationalSummary,
  PlaybookSimulationState,
  PlaybookTaskDefinition,
} from '../../types/emergencyPlaybook';

interface EmergencyPlaybookViewProps {
  playbooks: EvaluatedPlaybook[];
  summary: PlaybookOperationalSummary;
  state: PlaybookSimulationState;
  activityLog: ActivityLogEntry[];
  mode: OperatingMode;
  onSelectPlaybook: (id: PlaybookId) => void;
  onToggleTask: (playbook: EvaluatedPlaybook, task: PlaybookTaskDefinition) => void;
  onActivatePlaybook: (playbook: EvaluatedPlaybook) => void;
  onDeactivatePlaybook: (playbook: EvaluatedPlaybook) => void;
  onClosePlaybook: (playbook: EvaluatedPlaybook) => void;
  onCrossTabShortcut: (shortcut: CrossTabShortcut) => void;
}

const STATUS_STYLE_MAP: Record<
  PlaybookActivationStatus,
  { badge: string; dot: string; label: string }
> = {
  'RECOMMENDED NOW': {
    badge: 'bg-[#e08a3d]/15 text-[#f4b172] border border-[#e08a3d]/45',
    dot: 'bg-[#f4b172]',
    label: 'RECOMMENDED NOW',
  },
  ACTIVE: {
    badge: 'bg-[#B7E47A]/14 text-[#B7E47A] border border-[#B7E47A]/45',
    dot: 'bg-[#B7E47A]',
    label: 'ACTIVE',
  },
  STANDBY: {
    badge:
      'bg-[#102820] text-[#A4B99A] border border-[rgba(164,185,154,0.28)]',
    dot: 'bg-[#82958A]',
    label: 'STANDBY',
  },
  COMPLETED: {
    badge: 'bg-[#38a169]/16 text-[#7ee0a8] border border-[#38a169]/45',
    dot: 'bg-[#7ee0a8]',
    label: 'COMPLETED',
  },
};

export function EmergencyPlaybookView({
  playbooks,
  summary,
  state,
  activityLog,
  mode,
  onSelectPlaybook,
  onToggleTask,
  onActivatePlaybook,
  onDeactivatePlaybook,
  onClosePlaybook,
  onCrossTabShortcut,
}: EmergencyPlaybookViewProps) {
  const [selectedDepartment, setSelectedDepartment] = useState<
    'ALL' | DepartmentId
  >('ALL');
  const [expandedPhases, setExpandedPhases] = useState<Record<number, boolean>>({
    1: true,
    2: false,
    3: false,
  });
  const [closeModalPlaybook, setCloseModalPlaybook] =
    useState<EvaluatedPlaybook | null>(null);
  const [showFullLog, setShowFullLog] = useState(false);

  const selectedPlaybook = useMemo(
    () =>
      playbooks.find((p) => p.id === state.selectedPlaybookId) ?? playbooks[0],
    [playbooks, state.selectedPlaybookId]
  );

  // Open Phase 1 by default whenever switching playbooks
  useEffect(() => {
    setExpandedPhases({ 1: true, 2: false, 3: false });
  }, [state.selectedPlaybookId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCloseModalPlaybook(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const closureCheck = useMemo(
    () => canClosePlaybook(selectedPlaybook, state.taskStates),
    [selectedPlaybook, state.taskStates]
  );

  const totalMatchingFilteredTasks = useMemo(() => {
    if (selectedDepartment === 'ALL') return selectedPlaybook.tasks.length;
    return selectedPlaybook.tasks.filter((t) =>
      t.departments.includes(selectedDepartment)
    ).length;
  }, [selectedPlaybook, selectedDepartment]);

  const togglePhase = (phaseNumber: number) => {
    setExpandedPhases((prev) => ({
      ...prev,
      [phaseNumber]: !prev[phaseNumber],
    }));
  };

  const handleConfirmClosePlaybook = () => {
    if (!closeModalPlaybook) return;
    onClosePlaybook(closeModalPlaybook);
    setCloseModalPlaybook(null);
  };

  const visibleLog = showFullLog ? activityLog : activityLog.slice(0, 8);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Compact Demo Mode Notice */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 rounded-lg bg-[#0b1f19] border border-[rgba(164,185,154,0.18)]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-mono text-[10.5px] font-semibold uppercase tracking-[0.07em] bg-[#e6c976]/12 text-[#f0d890] border border-[#e6c976]/35 max-w-full leading-snug">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span className="min-w-0 break-words">
              DEMO MODE — SIMULATED RESPONSE WORKFLOW
            </span>
          </span>
          <p className="text-[12.5px] text-[#82958A] leading-snug">
            Sample checklists for practice only — not official orders.
          </p>
        </div>
        <span className="font-mono text-[11px] text-[#A4B99A] uppercase tracking-[0.08em] whitespace-nowrap shrink-0">
          {mode === 'live' ? 'Live Weather' : 'Demo Data'}
        </span>
      </div>

      {/* MODULE 1: TOP OPERATIONAL STRIP (3 BALANCED CARDS) */}
      <section
        aria-label="Emergency Playbook operational summary"
        className="grid grid-cols-1 md:grid-cols-3 gap-3.5"
      >
        {/* 1. Active Playbooks */}
        <div className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] p-4 flex flex-col justify-between gap-2 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#82958A]">
              Active Playbooks
            </span>
            <ClipboardCheck className="w-4 h-4 text-[#B7E47A] shrink-0" />
          </div>
          <div>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-display text-[22px] font-semibold text-[#E8EEE8] leading-tight">
                {summary.activePlaybookCount} ACTIVE
              </span>
              {summary.recommendedOnlyCount > 0 && (
                <span className="font-mono text-[11px] text-[#f4b172] uppercase">
                  +{summary.recommendedOnlyCount} recommended
                </span>
              )}
            </div>
            <p className="text-[12.5px] text-[#A4B99A] mt-1 truncate">
              {summary.activePlaybookNames.length > 0
                ? summary.activePlaybookNames.join(', ')
                : 'No playbooks active right now'}
            </p>
          </div>
        </div>

        {/* 2. Overall Progress */}
        <div className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] p-4 flex flex-col justify-between gap-2 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#82958A]">
              Overall Progress
            </span>
            <span className="font-mono text-[12px] font-semibold text-[#B7E47A]">
              {summary.overallProgressPct}%
            </span>
          </div>
          <div>
            <div className="font-display text-[22px] font-semibold text-[#E8EEE8] leading-tight tabular-nums">
              {summary.totalCompletedSteps} / {summary.totalSteps}{' '}
              <span className="text-[13px] font-normal text-[#82958A]">
                tasks done
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[#102820] overflow-hidden border border-[rgba(164,185,154,0.14)]">
              <div
                className="h-full bg-[#B7E47A] transition-all duration-300"
                style={{ width: `${summary.overallProgressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 3. Active Agencies */}
        <div className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] p-4 flex flex-col justify-between gap-2 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#82958A]">
              Active Agencies
            </span>
            <Building2 className="w-4 h-4 text-[#8bc1ec] shrink-0" />
          </div>
          <div>
            <div className="font-display text-[22px] font-semibold text-[#E8EEE8] leading-tight tabular-nums">
              {summary.activeAgencyCount}{' '}
              <span className="text-[13px] font-normal text-[#82958A]">
                / {PLAYBOOK_DEPARTMENTS.length} agencies
              </span>
            </div>
            <p className="text-[12.5px] text-[#A4B99A] mt-1 truncate">
              {summary.activeAgencies.length > 0
                ? summary.activeAgencies.slice(0, 4).join(' · ') +
                  (summary.activeAgencies.length > 4
                    ? ` +${summary.activeAgencies.length - 4}`
                    : '')
                : 'No agencies assigned yet'}
            </p>
          </div>
        </div>
      </section>

      {/* MODULE 2: PLAYBOOK SELECTOR (4 HORIZONTAL CARDS) */}
      <section aria-label="Emergency Playbook selector" className="space-y-3">
        <div>
          <h2 className="font-display text-[17px] font-semibold text-[#E8EEE8]">
            Response Playbooks
          </h2>
          <p className="text-[12.5px] text-[#82958A]">
            Pick a playbook to see its step-by-step action checklist.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {playbooks.map((pb) => {
            const isSelected = pb.id === selectedPlaybook.id;
            const statusMeta = STATUS_STYLE_MAP[pb.status];

            return (
              <button
                key={pb.id}
                type="button"
                onClick={() => onSelectPlaybook(pb.id)}
                aria-pressed={isSelected}
                className={`text-left rounded-xl p-4 border transition-all flex flex-col justify-between gap-3 min-w-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#102820] border-[#B7E47A] shadow-[0_0_0_1px_rgba(183,228,122,0.2)]'
                    : 'bg-[#0b1f19] border-[rgba(164,185,154,0.2)] hover:border-[rgba(164,185,154,0.42)] hover:bg-[#0f261e]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[10.5px] font-semibold tracking-[0.06em] uppercase ${statusMeta.badge}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`}
                      />
                      {statusMeta.label}
                    </span>
                    {pb.status === 'ACTIVE' && pb.isRecommended && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#f4b172]">
                        Recommended
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-[15.5px] font-semibold text-[#E8EEE8] leading-snug">
                      {pb.name}
                    </h3>
                    <p className="font-mono text-[11px] text-[#82958A] mt-0.5">
                      {pb.hazardCategory} · {pb.zoneLabel}
                    </p>
                  </div>

                  <p className="text-[12.5px] text-[#A4B99A]/90 leading-relaxed">
                    {pb.description}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-[rgba(164,185,154,0.14)]">
                  {pb.triggerConditions.length > 0 ? (
                    <p className="text-[11.5px] text-[#f4b172] leading-snug">
                      Why now: {pb.triggerConditions[0]}
                    </p>
                  ) : (
                    <p className="text-[11.5px] text-[#82958A] leading-snug">
                      On standby
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="font-mono text-[#E8EEE8] tabular-nums">
                      {pb.completedCount} / {pb.totalCount} tasks
                    </span>
                    <span className="font-mono text-[11px] text-[#A4B99A] tabular-nums">
                      {pb.progressPct}% done
                    </span>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-[#071713] overflow-hidden border border-[rgba(164,185,154,0.12)]">
                    <div
                      className="h-full bg-[#B7E47A] transition-all duration-300"
                      style={{ width: `${pb.progressPct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* MODULE 3: FULL-WIDTH PHASE-BY-PHASE CHECKLIST */}
      <section
        aria-label="Phase-by-phase SOP checklist"
        className="w-full rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden"
      >
        {/* Selected Playbook Header */}
        <div className="px-5 py-4 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] ${
                  STATUS_STYLE_MAP[selectedPlaybook.status].badge
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    STATUS_STYLE_MAP[selectedPlaybook.status].dot
                  }`}
                />
                {STATUS_STYLE_MAP[selectedPlaybook.status].label}
              </span>
              <span className="font-mono text-[11px] text-[#82958A]">
                {selectedPlaybook.zoneLabel}
              </span>
            </div>
            <h2 className="font-display text-[20px] font-semibold text-[#E8EEE8] leading-tight">
              {selectedPlaybook.name}
            </h2>
            <p className="text-[13px] text-[#A4B99A]">
              {selectedPlaybook.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-3 py-1.5 rounded-lg bg-[#0b1f19] border border-[rgba(164,185,154,0.18)] text-right">
              <div className="font-mono text-[12.5px] font-semibold text-[#E8EEE8] tabular-nums">
                {selectedPlaybook.completedCount} / {selectedPlaybook.totalCount}
              </div>
              <div className="font-mono text-[10.5px] text-[#82958A] uppercase">
                {selectedPlaybook.progressPct}% done
              </div>
            </div>

            {!selectedPlaybook.isActivated && !selectedPlaybook.isClosed && (
              <button
                type="button"
                onClick={() => onActivatePlaybook(selectedPlaybook)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#B7E47A] text-[#071713] text-[13px] font-semibold hover:bg-[#c8ef93] transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Start Playbook
              </button>
            )}

            {selectedPlaybook.isActivated && !selectedPlaybook.isClosed && (
              <>
                <button
                  type="button"
                  onClick={() => onDeactivatePlaybook(selectedPlaybook)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[rgba(164,185,154,0.28)] text-[12.5px] text-[#A4B99A] hover:text-[#E8EEE8] hover:border-[rgba(164,185,154,0.45)] transition-colors cursor-pointer"
                >
                  <Square className="w-3 h-3" />
                  Move to Standby
                </button>
                <button
                  type="button"
                  disabled={!closureCheck.canClose}
                  onClick={() => setCloseModalPlaybook(selectedPlaybook)}
                  title={
                    closureCheck.reason ?? 'Close this completed playbook'
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-[13px] font-semibold transition-colors ${
                    closureCheck.canClose
                      ? 'bg-[#38a169] text-[#071713] hover:bg-[#4cb97f] cursor-pointer'
                      : 'bg-[#102820] text-[#82958A] border border-[rgba(164,185,154,0.18)] cursor-not-allowed'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  Close Playbook
                </button>
              </>
            )}

            {selectedPlaybook.isClosed && (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#38a169]/15 border border-[#38a169]/45 text-[12.5px] font-mono text-[#7ee0a8]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                CLOSED{' '}
                {state.playbookRecords[selectedPlaybook.id].closedAt
                  ? `· ${state.playbookRecords[selectedPlaybook.id].closedAt}`
                  : ''}
              </span>
            )}
          </div>
        </div>

        {/* Progress Bar & Short Status Line */}
        <div className="px-5 py-3 bg-[#0a1c17] border-b border-[rgba(164,185,154,0.14)] space-y-2">
          <div className="h-2 w-full rounded-full bg-[#071713] overflow-hidden border border-[rgba(164,185,154,0.12)]">
            <div
              className="h-full bg-[#B7E47A] transition-all duration-300"
              style={{ width: `${selectedPlaybook.progressPct}%` }}
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12.5px]">
            <p className="text-[#82958A]">
              {selectedPlaybook.isClosed
                ? 'All tasks finished. This playbook is closed.'
                : closureCheck.canClose
                ? 'All tasks are done. You can close this playbook now.'
                : closureCheck.reason}
            </p>
            {selectedPlaybook.triggerConditions.length > 0 && (
              <span className="font-mono text-[11px] text-[#f4b172] shrink-0">
                {selectedPlaybook.triggerConditions.length} active alert
                {selectedPlaybook.triggerConditions.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>

        {/* Department Filter Bar */}
        <div className="px-5 py-3.5 border-b border-[rgba(164,185,154,0.14)] bg-[#0b1f19] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A4B99A]">
              <Filter className="w-3.5 h-3.5 text-[#82958A]" />
              Department Filter
            </span>
            <span className="text-[11.5px] text-[#82958A]">
              Progress always counts every task in this playbook.
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedDepartment('ALL')}
              className={`px-2.5 py-1 rounded text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                selectedDepartment === 'ALL'
                  ? 'bg-[#B7E47A] text-[#071713]'
                  : 'bg-[#102820] text-[#A4B99A] border border-[rgba(164,185,154,0.2)] hover:text-[#E8EEE8]'
              }`}
            >
              All Departments
            </button>
            {PLAYBOOK_DEPARTMENTS.map((dept) => {
              const count = selectedPlaybook.tasks.filter((t) =>
                t.departments.includes(dept)
              ).length;
              const active = selectedDepartment === dept;
              const shortLabel =
                dept === 'DEOC / Administration' ? 'DEOC / Admin' : dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDepartment(dept)}
                  title={dept}
                  className={`px-2.5 py-1 rounded text-[12px] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#6ea8d9] text-[#071713] font-semibold'
                      : count > 0
                      ? 'bg-[#102820] text-[#c7e0f4] border border-[#6ea8d9]/30 hover:border-[#6ea8d9]/65'
                      : 'bg-[#091a15] text-[#82958A]/75 border border-[rgba(164,185,154,0.12)] hover:text-[#A4B99A]'
                  }`}
                >
                  {shortLabel}
                  {count > 0 && (
                    <span className="ml-1.5 font-mono text-[10.5px] opacity-80">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty State if Active Filter Has 0 Tasks Across Playbook */}
        {selectedDepartment !== 'ALL' && totalMatchingFilteredTasks === 0 && (
          <div className="px-5 py-8 text-center border-b border-[rgba(164,185,154,0.14)] bg-[#081914]/60 space-y-2.5">
            <p className="text-[14px] text-[#E8EEE8] font-medium">
              No tasks for {selectedDepartment} in {selectedPlaybook.shortName}.
            </p>
            <button
              type="button"
              onClick={() => setSelectedDepartment('ALL')}
              className="px-3.5 py-1.5 rounded-md border border-[rgba(164,185,154,0.3)] text-[12.5px] text-[#B7E47A] hover:border-[#B7E47A]/60 cursor-pointer"
            >
              Show All Departments
            </button>
          </div>
        )}

        {/* 3 Collapsible Phases */}
        <div className="divide-y divide-[rgba(164,185,154,0.14)]">
          {selectedPlaybook.phases.map((phase) => {
            const phaseStats = computePhaseProgress(
              selectedPlaybook,
              phase.number,
              state.taskStates
            );
            const isExpanded = Boolean(expandedPhases[phase.number]);
            const phaseTasks = selectedPlaybook.tasks.filter(
              (t) =>
                t.phaseNumber === phase.number &&
                (selectedDepartment === 'ALL' ||
                  t.departments.includes(selectedDepartment))
            );

            return (
              <div key={phase.number} className="bg-[#0b1f19]">
                <button
                  type="button"
                  onClick={() => togglePhase(phase.number)}
                  aria-expanded={isExpanded}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#0f261e] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-[#B7E47A] shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#82958A] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#B7E47A]">
                          Phase {phase.number} · {phase.timeWindow}
                        </span>
                        <span className="font-display text-[15.5px] font-semibold text-[#E8EEE8]">
                          {phase.title}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#82958A]">
                        {phase.purpose}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-[12px] text-[#E8EEE8] tabular-nums">
                      {phaseStats.completedCount} / {phaseStats.totalCount}
                    </span>
                    <div className="hidden sm:block w-24 h-1.5 rounded-full bg-[#071713] overflow-hidden border border-[rgba(164,185,154,0.12)]">
                      <div
                        className="h-full bg-[#B7E47A] transition-all duration-300"
                        style={{ width: `${phaseStats.progressPct}%` }}
                      />
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 space-y-3">
                    {phaseTasks.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-[rgba(164,185,154,0.2)] bg-[#081914]/50 px-4 py-3 text-[12.5px] text-[#82958A]">
                        No Phase {phase.number} tasks assigned to{' '}
                        <span className="text-[#E8EEE8]">
                          {selectedDepartment}
                        </span>
                        .
                      </div>
                    ) : (
                      phaseTasks.map((task) => {
                        const taskState = state.taskStates[task.id] ?? {
                          completed: false,
                          completedAt: null,
                          completedBy: null,
                        };

                        return (
                          <div
                            key={task.id}
                            className={`rounded-lg border p-4 transition-colors ${
                              taskState.completed
                                ? 'bg-[#0e2a20]/70 border-[#38a169]/38'
                                : 'bg-[#081914] border-[rgba(164,185,154,0.18)] hover:border-[rgba(164,185,154,0.32)]'
                            }`}
                          >
                            <div className="flex items-start gap-3.5">
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={taskState.completed}
                                aria-label={`${
                                  taskState.completed
                                    ? 'Mark pending'
                                    : 'Mark done'
                                }: ${task.title}`}
                                onClick={() =>
                                  onToggleTask(selectedPlaybook, task)
                                }
                                className={`mt-0.5 w-5.5 h-5.5 rounded flex items-center justify-center border shrink-0 transition-colors cursor-pointer ${
                                  taskState.completed
                                    ? 'bg-[#B7E47A] border-[#B7E47A] text-[#071713]'
                                    : 'bg-[#071713] border-[rgba(164,185,154,0.42)] hover:border-[#B7E47A]'
                                }`}
                              >
                                {taskState.completed && (
                                  <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                                )}
                              </button>

                              <div className="flex-1 min-w-0 space-y-2">
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                                  <div className="min-w-0 space-y-1">
                                    <h4
                                      className={`font-display text-[15px] font-semibold leading-snug ${
                                        taskState.completed
                                          ? 'text-[#A4B99A] line-through decoration-[#38a169]/65'
                                          : 'text-[#E8EEE8]'
                                      }`}
                                    >
                                      {task.title}
                                    </h4>
                                    <p
                                      className={`text-[13px] leading-relaxed ${
                                        taskState.completed
                                          ? 'text-[#82958A]'
                                          : 'text-[#b6c6bc]'
                                      }`}
                                    >
                                      {task.description}
                                    </p>
                                  </div>

                                  {task.shortcut && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onCrossTabShortcut(task.shortcut!)
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[rgba(164,185,154,0.28)] bg-[#0b1f19] text-[12px] font-medium text-[#B7E47A] hover:border-[#B7E47A]/60 hover:bg-[#102820] whitespace-nowrap shrink-0 self-start cursor-pointer"
                                    >
                                      {task.shortcut.label}
                                      <ArrowUpRight className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pt-0.5">
                                  <span className="inline-flex items-center px-2 py-0.5 rounded font-mono text-[10.5px] font-medium uppercase tracking-[0.04em] bg-[#6ea8d9]/14 text-[#9ed0f6] border border-[#6ea8d9]/30">
                                    {task.departmentLabel}
                                  </span>

                                  <span
                                    className={`inline-flex items-center gap-1 font-mono text-[11px] ${
                                      taskState.completed
                                        ? 'text-[#7ee0a8]'
                                        : 'text-[#f0c775]'
                                    }`}
                                  >
                                    {taskState.completed ? (
                                      <>
                                        <CheckCircle2 className="w-3 h-3" />
                                        DONE — {taskState.completedAt}
                                      </>
                                    ) : (
                                      <>
                                        <Clock className="w-3 h-3" />
                                        PENDING
                                      </>
                                    )}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* MODULE 4: SHARED OPERATIONAL ACTIVITY LOG */}
      <section
        aria-label="Shared operational activity log"
        className="rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-[16px] font-semibold text-[#E8EEE8]">
              Activity Log
            </h2>
            <p className="text-[12px] text-[#82958A]">
              Shared log across all four Command Centre tabs.
            </p>
          </div>
          <span className="font-mono text-[11px] text-[#A4B99A]">
            {activityLog.length} total entr{activityLog.length === 1 ? 'y' : 'ies'}
          </span>
        </div>

        <div className="divide-y divide-[rgba(164,185,154,0.12)]">
          {visibleLog.map((entry) => (
            <div
              key={entry.id}
              className="px-5 py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.07em] px-1.5 py-0.5 rounded bg-[#102820] text-[#B7E47A] border border-[rgba(164,185,154,0.2)]">
                    {entry.status}
                  </span>
                  <span className="text-[13px] font-medium text-[#E8EEE8]">
                    {entry.action}
                  </span>
                </div>
                {entry.note && (
                  <p className="text-[12px] text-[#82958A] leading-snug">
                    {entry.note}
                  </p>
                )}
              </div>
              <div className="font-mono text-[11px] text-[#A4B99A] sm:text-right shrink-0 whitespace-nowrap">
                <div>{entry.timestamp}</div>
                <div className="text-[#82958A]">{entry.actorName}</div>
              </div>
            </div>
          ))}
        </div>

        {activityLog.length > 8 && (
          <div className="px-5 py-2.5 bg-[#081914] border-t border-[rgba(164,185,154,0.14)] text-center">
            <button
              type="button"
              onClick={() => setShowFullLog((v) => !v)}
              className="font-mono text-[11.5px] text-[#B7E47A] hover:underline cursor-pointer"
            >
              {showFullLog
                ? 'Show Recent 8 Entries'
                : `Show All ${activityLog.length} Entries`}
            </button>
          </div>
        )}
      </section>

      {/* MODAL: CLOSE PLAYBOOK CONFIRMATION */}
      {closeModalPlaybook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="close-playbook-title"
          className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCloseModalPlaybook(null);
          }}
        >
          <div className="w-full max-w-md rounded-xl bg-[#0b1f19] border border-[#38a169]/45 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-[#7ee0a8]">
                  Close Playbook · Demo Mode
                </p>
                <h3
                  id="close-playbook-title"
                  className="font-display text-[17px] font-semibold text-[#E8EEE8]"
                >
                  Close {closeModalPlaybook.shortName}?
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close playbook confirmation dialog"
                onClick={() => setCloseModalPlaybook(null)}
                className="p-1.5 rounded text-[#A4B99A] hover:text-[#E8EEE8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-[13px] text-[#cfd8d2]">
              <p>
                Mark{' '}
                <strong className="text-[#E8EEE8]">
                  {closeModalPlaybook.name}
                </strong>{' '}
                as finished?
              </p>
              <div className="rounded-lg bg-[#081914] border border-[#38a169]/35 p-3 font-mono text-[12px] text-[#7ee0a8]">
                Tasks done: {closeModalPlaybook.completedCount} /{' '}
                {closeModalPlaybook.totalCount}
              </div>
            </div>

            <div className="px-5 py-3.5 bg-[#081914] border-t border-[rgba(164,185,154,0.16)] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCloseModalPlaybook(null)}
                className="px-3.5 py-2 rounded-md border border-[rgba(164,185,154,0.26)] text-[13px] text-[#A4B99A] hover:text-[#E8EEE8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClosePlaybook}
                className="px-4 py-2 rounded-md bg-[#38a169] text-[#071713] text-[13px] font-semibold hover:bg-[#4cb97f] cursor-pointer"
              >
                Close Playbook
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
