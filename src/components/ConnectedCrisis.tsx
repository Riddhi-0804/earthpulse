import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { CRISIS_PATHWAYS, type RiskLevel } from '../data/earthpulseData';

const RISK_COLORS: Record<RiskLevel, string> = {
  low: '#569E6B',
  moderate: '#D1B159',
  high: '#D48046',
  critical: '#B85A52',
};

export function ConnectedCrisis() {
  const [activePathwayId, setActivePathwayId] = useState(CRISIS_PATHWAYS[0].id);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const prefersReduced = useReducedMotion();

  const pathway =
    CRISIS_PATHWAYS.find((p) => p.id === activePathwayId) ?? CRISIS_PATHWAYS[0];
  const safeIndex = Math.min(selectedIndex, pathway.steps.length - 1);
  const activeStep = pathway.steps[safeIndex];
  const nextStep = safeIndex < pathway.steps.length - 1 ? pathway.steps[safeIndex + 1] : null;

  const handleSelectPathway = (id: string) => {
    setActivePathwayId(id);
    setSelectedIndex(0);
  };

  return (
    <section
      id="connected-crisis"
      className="relative py-24 lg:py-32 scroll-mt-16 bg-[#071713] border-t border-[rgba(164,185,154,0.12)]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Asymmetric Editorial Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end mb-14">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <p className="font-mono text-[11.5px] tracking-[0.2em] uppercase text-[#A4B99A] mb-4">
              01 · The Connected Crisis
            </p>
            <h2 className="font-display font-semibold text-[#E8EEE8] text-[clamp(2rem,3.8vw,3.35rem)] leading-[1.08] tracking-[-0.02em] [text-wrap:balance]">
              One environmental change.{' '}
              <span className="text-[#A4B99A]">A chain of consequences.</span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-[15.5px] leading-[1.7] text-[#82958A]">
              Environmental threats rarely exist in isolation. A single change in environmental
              conditions can influence multiple hazards, disrupt infrastructure and expose
              vulnerable communities.
            </p>
            <p className="mt-4 font-mono text-[12px] text-[#A4B99A]/85 leading-relaxed">
              &ldquo;Select any stage below to inspect how conditions may cascade.&rdquo;
            </p>
          </motion.div>
        </div>

        {/* Pathway Selector Bar + Illustrative Disclaimer */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-10 border-b border-[rgba(164,185,154,0.16)]">
          <div
            role="tablist"
            aria-label="Illustrative environmental consequence pathways"
            className="flex flex-wrap items-center gap-2"
          >
            {CRISIS_PATHWAYS.map((item) => {
              const isActive = item.id === pathway.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectPathway(item.id)}
                  className={`min-h-[40px] px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#102820] text-[#B7E47A] border border-[#B7E47A]/45'
                      : 'text-[#82958A] hover:text-[#E8EEE8] border border-transparent hover:border-[rgba(164,185,154,0.2)]'
                  }`}
                >
                  {item.title}
                </button>
              );
            })}
          </div>

          <span className="inline-flex items-start sm:items-center gap-2 text-[12px] text-[#82958A]">
            <Info className="w-3.5 h-3.5 text-[#A4B99A] shrink-0 mt-0.5 sm:mt-0" />
            <span>{pathway.disclaimer}</span>
          </span>
        </div>

        {/* Desktop Interactive Horizontal Pathway Track */}
        <div className="hidden lg:block mb-8">
          <div className="relative flex items-stretch gap-0">
            {pathway.steps.map((step, idx) => {
              const isSelected = idx === safeIndex;
              const isConnected = idx <= safeIndex;
              const isNextStep = idx === safeIndex + 1;
              const stepColor = RISK_COLORS[step.risk];

              return (
                <div key={`${pathway.id}-${step.id}`} className="flex items-center flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    aria-pressed={isSelected}
                    className={`group relative w-full text-left rounded-2xl p-5 border transition-all duration-250 cursor-pointer min-h-[148px] flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#143227] border-[#B7E47A]/70 -translate-y-0.5'
                        : isNextStep
                          ? 'bg-[#102820]/90 border-[rgba(183,228,122,0.34)] hover:border-[#B7E47A]/55'
                          : isConnected
                            ? 'bg-[#102820]/75 border-[rgba(164,185,154,0.28)] hover:border-[#A4B99A]/50'
                            : 'bg-[#0b1f19]/80 border-[rgba(164,185,154,0.14)] hover:bg-[#102820]/60 hover:border-[rgba(164,185,154,0.26)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono text-[11px] font-medium tabular-nums tracking-[0.12em]"
                        style={{ color: isSelected ? '#B7E47A' : isConnected ? stepColor : '#82958A' }}
                      >
                        {step.stage}
                      </span>
                      <span
                        className="w-2 h-2 rounded-full shrink-0 transition-opacity"
                        style={{
                          backgroundColor: isSelected ? '#B7E47A' : stepColor,
                          opacity: isConnected || isNextStep ? 1 : 0.45,
                        }}
                      />
                    </div>

                    <div>
                      <h3 className="font-display text-[15.5px] xl:text-[16.5px] font-semibold text-[#E8EEE8] leading-snug tracking-[-0.01em]">
                        {step.label}
                      </h3>
                      <p
                        className="mt-2 font-mono text-[10.5px] tracking-[0.06em]"
                        style={{ color: isSelected ? '#B7E47A' : '#82958A' }}
                      >
                        {isSelected ? 'Selected Stage' : isNextStep ? 'Possible Next' : step.riskLabel}
                      </p>
                    </div>
                  </button>

                  {/* Animated Connector Line between Nodes */}
                  {idx < pathway.steps.length - 1 && (
                    <div className="w-8 xl:w-10 shrink-0 flex items-center justify-center" aria-hidden="true">
                      <svg viewBox="0 0 40 16" className="w-full h-4 overflow-visible">
                        <line
                          x1="0"
                          y1="8"
                          x2="34"
                          y2="8"
                          stroke={idx < safeIndex ? '#B7E47A' : idx === safeIndex ? '#A4B99A' : 'rgba(164,185,154,0.22)'}
                          strokeWidth={idx <= safeIndex ? '1.6' : '1.1'}
                          strokeDasharray={idx === safeIndex ? '4 4' : undefined}
                        >
                          {idx === safeIndex && !prefersReduced && (
                            <animate
                              attributeName="stroke-dashoffset"
                              from="16"
                              to="0"
                              dur="1.4s"
                              repeatCount="indefinite"
                            />
                          )}
                        </line>
                        <path
                          d="M 29 3.5 L 35 8 L 29 12.5"
                          fill="none"
                          stroke={idx < safeIndex ? '#B7E47A' : idx === safeIndex ? '#A4B99A' : 'rgba(164,185,154,0.28)'}
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile / Tablet Vertical Interactive Chain */}
        <div className="lg:hidden mb-8 space-y-1.5">
          {pathway.steps.map((step, idx) => {
            const isSelected = idx === safeIndex;
            const isConnected = idx <= safeIndex;
            const stepColor = RISK_COLORS[step.risk];

            return (
              <div key={`${pathway.id}-mob-${step.id}`}>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-pressed={isSelected}
                  className={`w-full text-left flex items-center gap-4 px-4 py-3.5 rounded-xl border transition-colors cursor-pointer min-h-[56px] ${
                    isSelected
                      ? 'bg-[#143227] border-[#B7E47A]/60'
                      : isConnected
                        ? 'bg-[#102820]/75 border-[rgba(164,185,154,0.26)]'
                        : 'bg-[#0b1f19]/70 border-[rgba(164,185,154,0.14)]'
                  }`}
                >
                  <span
                    className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-mono text-[11.5px] font-medium tabular-nums bg-[#071713] border"
                    style={{
                      borderColor: isSelected ? '#B7E47A' : `${stepColor}88`,
                      color: isSelected ? '#B7E47A' : '#E8EEE8',
                    }}
                  >
                    {step.stage}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-[16px] font-semibold text-[#E8EEE8] truncate">
                      {step.label}
                    </p>
                    <p className="font-mono text-[10.5px]" style={{ color: stepColor }}>
                      {step.riskLabel}
                    </p>
                  </div>
                </button>
                {idx < pathway.steps.length - 1 && (
                  <div className="flex justify-center py-0.5 text-[#A4B99A]/45" aria-hidden="true">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Compact Interactive Information Panel */}
        <div className="rounded-[20px] ep-glass p-6 sm:p-8 lg:p-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${pathway.id}-${activeStep.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start"
            >
              <div className="lg:col-span-5">
                <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] tracking-[0.14em] uppercase">
                  <span className="text-[#B7E47A] tabular-nums">
                    Stage {activeStep.stage} / 05
                  </span>
                  <span aria-hidden="true" className="text-[#315C43]">
                    ·
                  </span>
                  <span style={{ color: RISK_COLORS[activeStep.risk] }}>
                    {activeStep.riskLabel}
                  </span>
                </div>

                <h3 className="mt-2.5 font-display text-[25px] sm:text-[28px] font-semibold text-[#E8EEE8] tracking-[-0.02em]">
                  {activeStep.label}
                </h3>

                <p className="mt-3 text-[14.5px] leading-[1.7] text-[#E8EEE8]/85">
                  {activeStep.summary}
                </p>
              </div>

              <div className="lg:col-span-4 lg:border-l lg:border-[rgba(164,185,154,0.16)] lg:pl-8">
                <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#82958A]">
                  {nextStep ? `Potential Link → ${nextStep.label}` : 'Preparedness Takeaway'}
                </p>
                <p className="mt-2.5 text-[14px] leading-[1.7] text-[#A4B99A]">
                  {activeStep.nextRelationship}
                </p>
                <p className="mt-4 font-mono text-[11.5px] text-[#82958A]">
                  Signals: <span className="text-[#E8EEE8]/85">{activeStep.signal}</span>
                </p>
              </div>

              <div className="lg:col-span-3 flex flex-col justify-between gap-5">
                <div>
                  <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#82958A]">
                    Trigger Context
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#82958A]">
                    {pathway.triggerContext}
                  </p>
                </div>

                {/* Step Controls */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((prev) => Math.max(0, prev - 1))}
                    disabled={safeIndex === 0}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-[rgba(164,185,154,0.24)] text-[12.5px] font-medium text-[#E8EEE8] hover:border-[#A4B99A]/60 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((prev) => Math.min(pathway.steps.length - 1, prev + 1))
                    }
                    disabled={safeIndex === pathway.steps.length - 1}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-[#B7E47A]/14 border border-[#B7E47A]/45 text-[12.5px] font-medium text-[#B7E47A] hover:bg-[#B7E47A] hover:text-[#071713] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <span>Next Stage</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
