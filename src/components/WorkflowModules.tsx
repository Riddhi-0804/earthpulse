import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PLATFORM_MODULES } from '../data/earthpulseData';

export function WorkflowModules() {
  const [activeId, setActiveId] = useState(PLATFORM_MODULES[0].id);
  const activeIndex = PLATFORM_MODULES.findIndex((m) => m.id === activeId);
  const activeModule = PLATFORM_MODULES[activeIndex] ?? PLATFORM_MODULES[0];

  const handleStep = (delta: number) => {
    const nextIdx = (activeIndex + delta + PLATFORM_MODULES.length) % PLATFORM_MODULES.length;
    setActiveId(PLATFORM_MODULES[nextIdx].id);
  };

  return (
    <section
      id="how-it-works"
      className="relative py-24 lg:py-32 scroll-mt-16 bg-[#0a1d17] border-t border-[rgba(164,185,154,0.14)] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6 }}
              className="font-mono text-[11.5px] tracking-[0.2em] uppercase text-[#B7E47A] mb-4"
            >
              04 · From Data to Decisions
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, delay: 0.06 }}
              className="font-display font-semibold text-[#E8EEE8] text-[clamp(2rem,3.9vw,3.35rem)] leading-[1.08] tracking-[-0.02em] [text-wrap:balance]"
            >
              From environmental signals to informed action.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: 0.12 }}
              className="mt-5 text-[15.5px] leading-[1.7] text-[#82958A] max-w-2xl"
            >
              Select any module below to inspect what it does, what data it uses, what information
              it produces, and how it connects across the EarthPulse system.
            </motion.p>
          </div>

          {/* Module Step Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous module"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[rgba(164,185,154,0.24)] text-[#E8EEE8] hover:border-[#A4B99A]/60 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-[12px] text-[#A4B99A] tabular-nums px-1">
              {activeModule.index} / 0{PLATFORM_MODULES.length}
            </span>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next module"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#B7E47A]/45 bg-[#B7E47A]/12 text-[#B7E47A] hover:bg-[#B7E47A] hover:text-[#071713] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Connected Horizontal System Track */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-[26px] left-[8%] right-[8%] h-px bg-[rgba(164,185,154,0.2)]"
          >
            <motion.div
              className="h-full bg-gradient-to-r from-[#569E6B] to-[#B7E47A] origin-left"
              initial={false}
              animate={{ scaleX: (activeIndex + 0.001) / (PLATFORM_MODULES.length - 1) }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>

          <div
            role="tablist"
            aria-label="EarthPulse connected intelligence modules"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
          >
            {PLATFORM_MODULES.map((mod, idx) => {
              const isActive = mod.id === activeModule.id;
              const isPast = idx < activeIndex;
              const isConnected = activeModule.connections.some((c) => c.targetId === mod.id);

              return (
                <button
                  key={mod.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(mod.id)}
                  className="group relative text-left flex flex-col cursor-pointer focus-visible:outline-none"
                >
                  <div className="flex items-center gap-3 mb-4 lg:mb-5">
                    <span
                      className={`relative z-10 w-[52px] h-[52px] rounded-full flex items-center justify-center font-mono text-[13px] font-medium tabular-nums border transition-all duration-250 ${
                        isActive
                          ? 'bg-[#102820] border-[#B7E47A] text-[#B7E47A] ep-lime-halo'
                          : isPast
                            ? 'bg-[#102820] border-[#569E6B]/70 text-[#E8EEE8]'
                            : isConnected
                              ? 'bg-[#102820] border-[#A4B99A]/55 text-[#E8EEE8]'
                              : 'bg-[#071713] border-[rgba(164,185,154,0.22)] text-[#82958A] group-hover:border-[#A4B99A]/50 group-hover:text-[#E8EEE8]'
                      }`}
                    >
                      {mod.index}
                    </span>
                    {isConnected && !isActive && (
                      <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#A4B99A]">
                        Linked
                      </span>
                    )}
                  </div>

                  <div
                    className={`flex-1 w-full rounded-2xl p-5 border transition-all duration-250 ${
                      isActive
                        ? 'bg-[#102820] border-[#B7E47A]/45 -translate-y-0.5'
                        : isConnected
                          ? 'bg-[#0d221c] border-[rgba(164,185,154,0.28)]'
                          : 'bg-[#071713]/55 border-[rgba(164,185,154,0.14)] group-hover:bg-[#102820]/65 group-hover:border-[rgba(164,185,154,0.28)]'
                    }`}
                  >
                    <p
                      className={`font-display text-[17px] font-semibold tracking-[0.02em] transition-colors ${
                        isActive ? 'text-[#E8EEE8]' : 'text-[#E8EEE8]/82 group-hover:text-[#E8EEE8]'
                      }`}
                    >
                      {mod.name}
                    </p>
                    <p className="mt-1.5 text-[12.5px] text-[#82958A] leading-snug">
                      {mod.tagline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Rich 4-Part Active Stage Spotlight */}
        <div className="mt-8 rounded-[20px] bg-[#102820]/80 border border-[rgba(164,185,154,0.2)] p-7 sm:p-9 lg:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8"
            >
              {/* What It Does */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                <div className="lg:col-span-5">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] tracking-[0.16em] uppercase text-[#A4B99A]">
                    <span className="text-[#B7E47A]">Module {activeModule.index}</span>
                    <span aria-hidden="true" className="text-[#315C43]">
                      /
                    </span>
                    <span>{activeModule.focus}</span>
                  </div>

                  <h3 className="mt-3 font-display text-[28px] sm:text-[32px] font-semibold text-[#E8EEE8] tracking-[-0.02em]">
                    {activeModule.name}
                  </h3>

                  <p className="mt-3.5 text-[15px] leading-[1.7] text-[#E8EEE8]/88">
                    {activeModule.description}
                  </p>
                </div>

                {/* Data Used */}
                <div className="lg:col-span-3 lg:border-l lg:border-[rgba(164,185,154,0.16)] lg:pl-7">
                  <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#82958A] mb-3.5">
                    Data It Uses
                  </p>
                  <ul className="space-y-2.5">
                    {activeModule.dataInputs.map((input) => (
                      <li
                        key={input}
                        className="text-[13.5px] text-[#A4B99A] leading-snug flex items-baseline gap-2.5"
                      >
                        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#A4B99A]/70 shrink-0 translate-y-[-1px]" />
                        <span>{input}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Information Produced */}
                <div className="lg:col-span-4 lg:border-l lg:border-[rgba(164,185,154,0.16)] lg:pl-7">
                  <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#82958A] mb-3.5">
                    Information It Produces
                  </p>
                  <ul className="space-y-2.5">
                    {activeModule.outputs.map((output) => (
                      <li
                        key={output}
                        className="text-[13.5px] text-[#E8EEE8]/90 leading-snug flex items-baseline gap-2.5"
                      >
                        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#B7E47A] shrink-0 translate-y-[-1px]" />
                        <span>{output}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Connections to Other EarthPulse Modules */}
              <div className="pt-6 border-t border-[rgba(164,185,154,0.14)]">
                <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#82958A] mb-4">
                  How {activeModule.name} Connects Across EarthPulse
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeModule.connections.map((conn) => (
                    <button
                      key={conn.targetId}
                      type="button"
                      onClick={() => setActiveId(conn.targetId)}
                      className="group text-left rounded-xl bg-[#071713]/70 border border-[rgba(164,185,154,0.16)] hover:border-[#B7E47A]/45 px-5 py-4 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-[15.5px] font-semibold text-[#E8EEE8] group-hover:text-[#B7E47A] transition-colors">
                          {activeModule.name} &rarr; {conn.targetName}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#A4B99A] group-hover:text-[#B7E47A] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </div>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#82958A]">
                        {conn.relation}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
