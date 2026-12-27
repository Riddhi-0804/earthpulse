import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { HAZARDS, type HazardIntelligence } from '../data/earthpulseData';
import { HazardVisual } from './HazardVisuals';

interface HazardDetailPanelProps {
  hazard: HazardIntelligence | null;
  onClose: () => void;
  onSelectHazard: (hazard: HazardIntelligence) => void;
}

export function HazardDetailPanel({
  hazard,
  onClose,
  onSelectHazard,
}: HazardDetailPanelProps) {
  useEffect(() => {
    if (!hazard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [hazard, onClose]);

  const currentIdx = hazard ? HAZARDS.findIndex((h) => h.id === hazard.id) : -1;
  const prevHazard =
    currentIdx >= 0 ? HAZARDS[(currentIdx - 1 + HAZARDS.length) % HAZARDS.length] : null;
  const nextHazard =
    currentIdx >= 0 ? HAZARDS[(currentIdx + 1) % HAZARDS.length] : null;

  return (
    <AnimatePresence>
      {hazard && (
        <div
          className="fixed inset-0 z-[100] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ep-hazard-panel-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#040e0b]/82 backdrop-blur-sm"
          />

          {/* Slide-Over Detail Panel */}
          <motion.aside
            initial={{ x: '100%', opacity: 0.85 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.85 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl h-full bg-[#0b1f19] border-l border-[rgba(164,185,154,0.22)] flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Top Header */}
            <div className="px-6 sm:px-8 py-5 border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-4 shrink-0 bg-[#0b1f19]">
              <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.16em] uppercase text-[#A4B99A]">
                <span className="tabular-nums text-[#B7E47A]">{hazard.index}</span>
                <span aria-hidden="true" className="text-[#315C43]">
                  /
                </span>
                <span className="truncate">{hazard.shortTag}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close hazard detail panel"
                className="w-10 h-10 rounded-lg border border-[rgba(164,185,154,0.22)] flex items-center justify-center text-[#A4B99A] hover:text-[#E8EEE8] hover:border-[#A4B99A]/60 transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto">
              {/* Visual Header */}
              <div className="relative h-48 sm:h-52 border-b border-[rgba(164,185,154,0.14)]">
                <HazardVisual hazardId={hazard.id} />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0b1f19] to-transparent"
                />
              </div>

              <div className="px-6 sm:px-8 py-7 space-y-7">
                <div>
                  <span
                    className="font-mono text-[11px] tracking-[0.1em] uppercase"
                    style={{ color: hazard.semanticColor }}
                  >
                    {hazard.semanticLabel}
                  </span>
                  <h3
                    id="ep-hazard-panel-title"
                    className="mt-2 font-display text-[28px] sm:text-[32px] font-semibold text-[#E8EEE8] tracking-[-0.02em] leading-tight"
                  >
                    {hazard.name}
                  </h3>
                  <p className="mt-3.5 text-[15px] leading-[1.7] text-[#E8EEE8]/88">
                    {hazard.description}
                  </p>
                </div>

                {/* Spatial & Horizon Scope */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[rgba(164,185,154,0.14)]">
                  <div className="pt-4">
                    <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#82958A]">
                      Spatial Focus
                    </p>
                    <p className="mt-1.5 text-[13.5px] leading-snug text-[#E8EEE8]/90">
                      {hazard.spatialFocus}
                    </p>
                  </div>
                  <div className="pt-4">
                    <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#82958A]">
                      Time Horizon
                    </p>
                    <p className="mt-1.5 text-[13.5px] leading-snug text-[#E8EEE8]/90">
                      {hazard.horizonFocus}
                    </p>
                  </div>
                </div>

                {/* Environmental Indicators */}
                <div className="pt-5 border-t border-[rgba(164,185,154,0.14)]">
                  <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#A4B99A] mb-3.5">
                    Relevant Environmental Indicators
                  </p>
                  <ul className="space-y-2.5">
                    {hazard.indicators.map((item) => (
                      <li
                        key={item}
                        className="flex items-baseline gap-3 text-[14px] text-[#E8EEE8]/88 leading-snug"
                      >
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full shrink-0 translate-y-[-1px]"
                          style={{ backgroundColor: hazard.semanticColor }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Intended EarthPulse Assessments */}
                <div className="pt-5 border-t border-[rgba(164,185,154,0.14)]">
                  <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#B7E47A] mb-3.5">
                    Intended EarthPulse Assessments
                  </p>
                  <ul className="space-y-2.5">
                    {hazard.assessmentTypes.map((assessment) => (
                      <li
                        key={assessment}
                        className="rounded-xl bg-[#102820]/75 border border-[rgba(164,185,154,0.14)] px-4 py-3 text-[13.5px] text-[#E8EEE8]/90"
                      >
                        {assessment}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Cascading & Decision Context */}
                <div className="grid grid-cols-1 gap-4">
                  <div className="rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.16)] p-4">
                    <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#82958A]">
                      Cascading Relationship
                    </p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#A4B99A]">
                      {hazard.cascadeLink}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.16)] p-4">
                    <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#82958A]">
                      Decision-Support Purpose
                    </p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#A4B99A]">
                      {hazard.decisionContext}
                    </p>
                  </div>
                </div>

                <p className="text-[12px] leading-relaxed text-[#82958A]">
                  {hazard.riskScaleNote} Concept preview only — no live environmental feeds or operational warnings are connected in this stage.
                </p>
              </div>
            </div>

            {/* Bottom Hazard Switcher Footer */}
            <div className="px-6 sm:px-8 py-4 border-t border-[rgba(164,185,154,0.16)] bg-[#071713] flex items-center justify-between gap-3 shrink-0">
              {prevHazard && (
                <button
                  type="button"
                  onClick={() => onSelectHazard(prevHazard)}
                  className="inline-flex items-center gap-2 min-h-[40px] px-3 py-2 text-[13px] font-medium text-[#A4B99A] hover:text-[#E8EEE8] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{prevHazard.name}</span>
                  <span className="sm:hidden">Prev</span>
                </button>
              )}

              <span className="font-mono text-[11px] text-[#82958A] tabular-nums">
                {hazard.index} / 0{HAZARDS.length}
              </span>

              {nextHazard && (
                <button
                  type="button"
                  onClick={() => onSelectHazard(nextHazard)}
                  className="inline-flex items-center gap-2 min-h-[40px] px-3 py-2 text-[13px] font-medium text-[#B7E47A] hover:text-[#c8ef93] transition-colors cursor-pointer"
                >
                  <span className="hidden sm:inline">{nextHazard.name}</span>
                  <span className="sm:hidden">Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
