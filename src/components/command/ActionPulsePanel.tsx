import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  ActivityLogEntry,
  OperatingMode,
  PriorityQueueItem,
} from '../../types/commandCentre';
import { PRIORITY_META } from './hazardTheme';

interface ActionPulsePanelProps {
  priorityQueue: PriorityQueueItem[];
  selectedZoneId: string;
  activityLog: ActivityLogEntry[];
  mode: OperatingMode;
  onSelectZone: (zoneId: string) => void;
  onLogPreventiveAction: (item: PriorityQueueItem, note: string) => void;
  onSendSimulatedAdvisory: (item: PriorityQueueItem, message: string) => void;
}

export function ActionPulsePanel({
  priorityQueue,
  selectedZoneId,
  activityLog,
  mode,
  onSelectZone,
  onLogPreventiveAction,
  onSendSimulatedAdvisory,
}: ActionPulsePanelProps) {
  const [actionTarget, setActionTarget] = useState<PriorityQueueItem | null>(null);
  const [actionNote, setActionNote] = useState('');
  const [advisoryTarget, setAdvisoryTarget] = useState<PriorityQueueItem | null>(null);
  const [advisoryText, setAdvisoryText] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3200);
  };

  const openActionModal = (item: PriorityQueueItem) => {
    setActionTarget(item);
    setActionNote('');
  };

  const confirmAction = () => {
    if (!actionTarget) return;
    onLogPreventiveAction(actionTarget, actionNote.trim());
    showToast(`Preventive action acknowledged for ${actionTarget.zoneName}.`);
    setActionTarget(null);
    setActionNote('');
  };

  const openAdvisoryModal = (item: PriorityQueueItem) => {
    setAdvisoryTarget(item);
    setAdvisoryText(
      `SIMULATED PREPAREDNESS ADVISORY (${item.priority}) — ${item.zoneName}: Elevated ${item.hazardLabel.toLowerCase()} indicators observed (index ${item.riskScore}/100, est. likelihood ${item.estimatedLikelihoodPct}%). Recommended review: ${item.recommendations[0]?.text ?? 'Inspect vulnerable local infrastructure.'} Subject to authorised human review before any public communication.`
    );
  };

  const confirmAdvisory = () => {
    if (!advisoryTarget) return;
    onSendSimulatedAdvisory(advisoryTarget, advisoryText);
    showToast(
      `Simulated advisory recorded for ${advisoryTarget.zoneName}. No SMS, email, or external alert was sent.`
    );
    setAdvisoryTarget(null);
  };

  return (
    <>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Ranked Priority Queue */}
        <section
          aria-label="ActionPulse Priority Response Queue"
          className="xl:col-span-8 rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden"
        >
          <div className="px-5 sm:px-6 py-4 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex flex-col md:flex-row md:items-start justify-between gap-3">
            <div className="space-y-1 flex-1 min-w-0">
              <h2 className="font-display text-[16px] font-semibold tracking-[0.06em] uppercase text-[#E8EEE8]">
                ActionPulse — Priority Response
              </h2>
              <p className="text-[13.5px] text-[#82958A] leading-snug max-w-2xl">
                Turn connected risk intelligence into preparedness priorities. Ranked transparently by severity, likelihood, population, assets, cascade count, and confidence.
              </p>
            </div>
            <span className="font-mono text-[11px] text-[#A4B99A] uppercase tracking-[0.1em] shrink-0 whitespace-nowrap md:pt-0.5">
              Human Review Required
            </span>
          </div>

          <div className="divide-y divide-[rgba(164,185,154,0.12)]">
            {priorityQueue.map((item) => {
              const tier = PRIORITY_META[item.priority];
              const isSelected = item.zoneId === selectedZoneId;
              const isDone = item.status !== 'PENDING REVIEW';

              return (
                <article
                  key={item.zoneId}
                  className={`p-5 sm:px-6 sm:py-5 transition-colors ${
                    isSelected ? 'bg-[#102820]/65' : 'hover:bg-[#0e231c]/60'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                    <div className="space-y-3 flex-1 min-w-0">
                      {/* Header line */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <span
                          className="font-mono text-[11.5px] font-medium px-2.5 py-0.5 rounded border whitespace-nowrap"
                          style={{
                            color: tier.color,
                            borderColor: tier.border,
                            backgroundColor: tier.bg,
                          }}
                        >
                          {tier.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectZone(item.zoneId)}
                          className="font-display text-[17.5px] font-semibold text-[#E8EEE8] hover:text-[#B7E47A] transition-colors cursor-pointer text-left"
                        >
                          {item.zoneCode} · {item.zoneName}
                        </button>
                        <span className="font-mono text-[12.5px] text-[#A4B99A] tabular-nums">
                          Score {item.riskScore}/100 · {item.hazardLabel}
                        </span>
                        {isDone && (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#B7E47A] uppercase">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {item.status}
                          </span>
                        )}
                      </div>

                      {/* Exposure Metadata */}
                      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[12.5px] text-[#82958A] font-mono tabular-nums">
                        <span>Likelihood: {item.estimatedLikelihoodPct}%</span>
                        <span aria-hidden="true" className="text-[#315C43]">
                          ·
                        </span>
                        <span>Confidence: {item.confidencePct}%</span>
                        <span aria-hidden="true" className="text-[#315C43]">
                          ·
                        </span>
                        <span>
                          Est. Pop: {item.exposedPopulation.toLocaleString()}
                        </span>
                        <span aria-hidden="true" className="text-[#315C43]">
                          ·
                        </span>
                        <span>Priority Index: {item.priorityScore}</span>
                      </div>

                      {(item.exposedSettlementNames.length > 0 ||
                        item.exposedInfrastructureNames.length > 0) && (
                        <p className="text-[13px] text-[#A4B99A]">
                          Exposure:{' '}
                          {[
                            ...item.exposedSettlementNames,
                            ...item.exposedInfrastructureNames,
                          ]
                            .slice(0, 3)
                            .join(', ')}
                        </p>
                      )}

                      {/* Top Context-Specific Recommendations */}
                      <ul className="space-y-2 pt-1">
                        {item.recommendations.slice(0, 2).map((rec) => (
                          <li
                            key={rec.id}
                            className="text-[13.5px] text-[#E8EEE8]/90 leading-relaxed"
                          >
                            <span className="text-[#B7E47A] mr-2">•</span>
                            {rec.text}
                            <span className="block ml-4 mt-0.5 text-[12px] text-[#82958A]">
                              {rec.department} · {rec.supportingIndicator}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-row lg:flex-col gap-2.5 shrink-0 pt-0.5">
                      <button
                        type="button"
                        onClick={() => openActionModal(item)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#B7E47A] text-[#071713] text-[13px] font-semibold hover:bg-[#c8ef93] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ClipboardCheck className="w-4 h-4" />
                        <span>Log Preventive Action</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openAdvisoryModal(item)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-[rgba(164,185,154,0.28)] bg-[#071713]/75 text-[#E8EEE8] text-[13px] font-medium hover:border-[#B7E47A]/55 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Send className="w-4 h-4 text-[#A4B99A]" />
                        <span>Send Advisory</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Chronological Activity Log — hugs content naturally without stretching empty space */}
        <section
          aria-label="Operational activity log"
          className="xl:col-span-4 self-start xl:sticky xl:top-22 rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden"
        >
          <div className="px-5 py-4 bg-[#081914] border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#A4B99A]" />
              <h2 className="font-display text-[15.5px] font-semibold tracking-[0.06em] uppercase text-[#E8EEE8]">
                Activity Log
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[#B7E47A] uppercase">
              {mode === 'live' ? 'Live Context' : 'Simulation Log'}
            </span>
          </div>

          <div className="max-h-[calc(100vh-11rem)] overflow-y-auto divide-y divide-[rgba(164,185,154,0.1)]">
            {activityLog.map((entry) => (
              <div key={entry.id} className="px-5 py-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2 font-mono text-[11.5px]">
                  <span className="text-[#B7E47A] uppercase">
                    {entry.status} · {entry.mode === 'simulation' ? 'Sim' : 'Live'}
                  </span>
                  <span className="text-[#82958A] tabular-nums">{entry.timestamp}</span>
                </div>
                <p className="text-[13.5px] font-medium text-[#E8EEE8] leading-snug">
                  {entry.action}
                </p>
                <p className="text-[12px] text-[#82958A]">
                  {entry.zoneName} · {entry.actorRole}
                </p>
                {entry.note && (
                  <p className="text-[12px] text-[#A4B99A] leading-relaxed bg-[#071713]/70 rounded-md px-3 py-2 border border-[rgba(164,185,154,0.12)] mt-1">
                    {entry.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-lg bg-[#102820] border border-[#B7E47A]/55 px-4 py-3 text-[13px] text-[#E8EEE8] shadow-2xl flex items-start gap-2.5"
        >
          <ShieldCheck className="w-4 h-4 text-[#B7E47A] shrink-0 mt-0.5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Preventive Action Confirmation Modal */}
      {actionTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="action-modal-title"
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#030b09]/80 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.28)] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#B7E47A]">
                  Preparedness Acknowledgement · {mode === 'simulation' ? 'Simulated' : 'Authorised'}
                </p>
                <h3 id="action-modal-title" className="font-display text-[18px] font-semibold text-[#E8EEE8] mt-1">
                  Log Preventive Action
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActionTarget(null)}
                aria-label="Close modal"
                className="text-[#82958A] hover:text-[#E8EEE8] cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="rounded-lg bg-[#071713] border border-[rgba(164,185,154,0.14)] p-4 space-y-1.5">
                <p className="font-mono text-[11.5px] text-[#A4B99A]">
                  {actionTarget.zoneCode} · {actionTarget.zoneName} ({actionTarget.priority})
                </p>
                <p className="text-[13.5px] text-[#E8EEE8] leading-relaxed">
                  {actionTarget.recommendations[0]?.text}
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="preventive-action-note"
                  className="block text-[13px] font-medium text-[#E8EEE8]"
                >
                  Analyst note (optional)
                </label>
                <textarea
                  id="preventive-action-note"
                  rows={3}
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder="Add inspection context, coordination department, or follow-up check..."
                  className="w-full rounded-lg bg-[#071713] border border-[rgba(164,185,154,0.24)] px-3.5 py-2.5 text-[13.5px] text-[#E8EEE8] placeholder:text-[#82958A]/65 focus:border-[#B7E47A] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActionTarget(null)}
                  className="px-4 py-2.5 rounded-md border border-[rgba(164,185,154,0.24)] text-[13px] font-medium text-[#A4B99A] hover:text-[#E8EEE8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmAction}
                  className="px-4 py-2.5 rounded-md bg-[#B7E47A] text-[#071713] text-[13px] font-semibold hover:bg-[#c8ef93] cursor-pointer"
                >
                  Confirm &amp; Acknowledge
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Simulated Advisory Preview Modal */}
      {advisoryTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="advisory-modal-title"
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#030b09]/80 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-xl bg-[#0b1f19] border border-[#D1B159]/45 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#e6c976]">
                  SIMULATED ADVISORY PREVIEW — NO REAL DISPATCH
                </p>
                <h3 id="advisory-modal-title" className="font-display text-[18px] font-semibold text-[#E8EEE8] mt-1">
                  Preview Advisory Draft
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAdvisoryTarget(null)}
                aria-label="Close advisory preview"
                className="text-[#82958A] hover:text-[#E8EEE8] cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="rounded-lg bg-[#2b2410]/40 border border-[#D1B159]/40 px-4 py-3 text-[13px] text-[#e6c976] leading-relaxed">
                Demonstration only: confirming records a simulated advisory in the Activity Log. No SMS, email, or emergency broadcast is transmitted.
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[11.5px] text-[#82958A]">
                  Target Zone: <span className="text-[#E8EEE8]">{advisoryTarget.zoneName}</span>
                </p>
                <textarea
                  aria-label="Simulated advisory draft content"
                  rows={4}
                  value={advisoryText}
                  onChange={(e) => setAdvisoryText(e.target.value)}
                  className="w-full rounded-lg bg-[#071713] border border-[rgba(164,185,154,0.24)] px-3.5 py-2.5 text-[13.5px] text-[#E8EEE8] leading-relaxed focus:border-[#B7E47A] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAdvisoryTarget(null)}
                  className="px-4 py-2.5 rounded-md border border-[rgba(164,185,154,0.24)] text-[13px] font-medium text-[#A4B99A] hover:text-[#E8EEE8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmAdvisory}
                  className="px-4 py-2.5 rounded-md bg-[#D1B159] text-[#071713] text-[13px] font-semibold hover:bg-[#e1c473] cursor-pointer"
                >
                  Record Simulated Advisory
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
