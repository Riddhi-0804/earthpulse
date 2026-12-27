import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { DemoHazardMetric } from '../../data/demoWorkspaceData';
import type { RiskLevel } from '../../data/earthpulseData';
import { HazardVisual } from '../HazardVisuals';

const RISK_STYLE: Record<RiskLevel, { color: string; bg: string }> = {
  low: { color: '#569E6B', bg: 'rgba(86,158,107,0.14)' },
  moderate: { color: '#D1B159', bg: 'rgba(209,177,89,0.14)' },
  high: { color: '#D48046', bg: 'rgba(212,128,70,0.14)' },
  critical: { color: '#B85A52', bg: 'rgba(184,90,82,0.16)' },
};

interface DemoHazardModalProps {
  hazard: DemoHazardMetric | null;
  activeLevel: { level: RiskLevel; label: string; scoreNote: string } | null;
  scenarioName: string;
  onClose: () => void;
}

export function DemoHazardModal({
  hazard,
  activeLevel,
  scenarioName,
  onClose,
}: DemoHazardModalProps) {
  useEffect(() => {
    if (!hazard) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [hazard, onClose]);

  return (
    <AnimatePresence>
      {hazard && activeLevel && (
        <div
          className="fixed inset-0 z-[110] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-hazard-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#040e0b]/80 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl h-full bg-[#0b1f19] border-l border-[rgba(164,185,154,0.22)] flex flex-col shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4.5 border-b border-[rgba(164,185,154,0.16)] flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.16em] uppercase">
                <span className="text-[#B7E47A]">SIMULATED DATA</span>
                <span aria-hidden="true" className="text-[#315C43]">
                  ·
                </span>
                <span className="text-[#A4B99A] truncate">{scenarioName}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close hazard detail panel"
                className="w-9 h-9 rounded-lg border border-[rgba(164,185,154,0.22)] flex items-center justify-center text-[#A4B99A] hover:text-[#E8EEE8] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="relative h-44 border-b border-[rgba(164,185,154,0.14)]">
                <HazardVisual hazardId={hazard.id} />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0b1f19] to-transparent"
                />
              </div>

              <div className="p-6 sm:p-7 space-y-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#A4B99A]">
                      {hazard.shortTag}
                    </p>
                    <span
                      className="px-2.5 py-1 rounded-md font-mono text-[11px] font-medium"
                      style={{
                        color: RISK_STYLE[activeLevel.level].color,
                        backgroundColor: RISK_STYLE[activeLevel.level].bg,
                      }}
                    >
                      {activeLevel.label}
                    </span>
                  </div>
                  <h2
                    id="demo-hazard-title"
                    className="mt-2 font-display text-[26px] font-semibold text-[#E8EEE8] tracking-[-0.02em]"
                  >
                    {hazard.name}
                  </h2>
                  <p className="mt-2.5 text-[14.5px] leading-[1.68] text-[#82958A]">
                    {hazard.summary}
                  </p>
                </div>

                {/* Fictional Indicators Grid */}
                <div>
                  <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#A4B99A] mb-3">
                    Simulated Indicators · Demonstration Region
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {hazard.indicators.map((ind) => (
                      <div
                        key={ind.label}
                        className="rounded-xl bg-[#071713]/75 border border-[rgba(164,185,154,0.14)] p-4"
                      >
                        <p className="text-[12px] text-[#82958A]">{ind.label}</p>
                        <p className="mt-1 font-mono text-[20px] font-medium text-[#E8EEE8] tabular-nums">
                          {ind.value}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-[#A4B99A]">
                          {ind.delta} · {ind.note}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Exposed Sectors */}
                <div className="pt-4 border-t border-[rgba(164,185,154,0.14)]">
                  <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#82958A] mb-2.5">
                    Potentially Exposed Sectors
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13.5px] text-[#E8EEE8]/90">
                    {hazard.exposedSectors.map((sector) => (
                      <span key={sector} className="inline-flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: hazard.semanticColor }}
                        />
                        {sector}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Cascade Summary */}
                <div className="rounded-xl bg-[#102820]/80 border border-[rgba(164,185,154,0.16)] p-4.5">
                  <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#B7E47A]">
                    Illustrative Cascading Consequence
                  </p>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[#E8EEE8]/88">
                    {hazard.cascadeSummary}
                  </p>
                </div>

                {/* Preparedness Considerations */}
                <div>
                  <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#A4B99A] mb-2.5">
                    Simulated Preparedness Considerations
                  </p>
                  <ul className="space-y-2">
                    {hazard.recommendedFocus.map((rec) => (
                      <li key={rec} className="text-[13.5px] text-[#E8EEE8]/85 flex items-baseline gap-2.5">
                        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#B7E47A] shrink-0 translate-y-[-1px]" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="text-[11.5px] leading-relaxed text-[#82958A] pt-2 border-t border-[rgba(164,185,154,0.12)]">
                  Fictional demonstration record only — not a live sensor feed or official public
                  warning. Real-world dispatch actions are disabled in Demo Mode.
                </p>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
