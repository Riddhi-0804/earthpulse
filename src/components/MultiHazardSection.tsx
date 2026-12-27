import { motion } from 'framer-motion';
import { ArrowUpRight, Droplets, Mountain, SunMedium, Waves } from 'lucide-react';
import { HAZARDS, RISK_LEGEND, type HazardIntelligence } from '../data/earthpulseData';
import { HazardVisual } from './HazardVisuals';

interface MultiHazardSectionProps {
  onSelectHazard: (hazard: HazardIntelligence) => void;
}

const HAZARD_ICONS: Record<HazardIntelligence['id'], React.ComponentType<{ className?: string }>> = {
  flood: Waves,
  heatwave: SunMedium,
  drought: Droplets,
  landslide: Mountain,
};

export function MultiHazardSection({ onSelectHazard }: MultiHazardSectionProps) {
  return (
    <section
      id="multi-hazard"
      className="relative py-24 lg:py-32 scroll-mt-16 bg-[#071713] border-t border-[rgba(164,185,154,0.14)]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-7"
          >
            <p className="font-mono text-[11.5px] tracking-[0.2em] uppercase text-[#A4B99A] mb-4">
              03 · Multi-Hazard Approach
            </p>
            <h2 className="font-display font-semibold text-[#E8EEE8] text-[clamp(2rem,3.9vw,3.35rem)] leading-[1.08] tracking-[-0.02em] [text-wrap:balance]">
              One platform. Multiple environmental threats.
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="lg:col-span-5 lg:justify-self-end"
          >
            <p className="text-[15px] leading-[1.7] text-[#82958A] max-w-md">
              Select any hazard domain to open its detailed intelligence profile, relevant
              environmental indicators, and intended assessment focus.
            </p>
          </motion.div>
        </div>

        {/* Asymmetric Editorial Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {HAZARDS.map((hazard, index) => {
            const Icon = HAZARD_ICONS[hazard.id];
            const colSpan =
              index === 0 || index === 3 ? 'lg:col-span-7' : 'lg:col-span-5';
            const isWide = index === 0 || index === 3;

            return (
              <motion.article
                key={hazard.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.52, delay: index * 0.06 }}
                onClick={() => onSelectHazard(hazard)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectHazard(hazard);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Open ${hazard.name} briefing panel`}
                className={`${colSpan} group relative rounded-[20px] bg-[#102820] border border-[rgba(164,185,154,0.18)] hover:border-[rgba(183,228,122,0.45)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7E47A]`}
              >
                {/* Scientific Visual Banner */}
                <div
                  className={`relative w-full ${
                    isWide ? 'h-52 sm:h-56' : 'h-48 sm:h-56'
                  } border-b border-[rgba(164,185,154,0.14)] overflow-hidden`}
                >
                  <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                    <HazardVisual hazardId={hazard.id} />
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#102820] to-transparent"
                  />
                  {/* Subtle Top Hairline Accent on Hover */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 inset-x-0 h-[2px] bg-[#B7E47A] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300"
                  />
                </div>

                {/* Card Content */}
                <div className="flex-1 p-7 lg:p-8 flex flex-col justify-between gap-7">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.14em] uppercase text-[#A4B99A]">
                        <span className="tabular-nums">{hazard.index}</span>
                        <span aria-hidden="true" className="text-[#315C43]">
                          ·
                        </span>
                        <span>{hazard.shortTag}</span>
                      </div>
                      <Icon className="w-4.5 h-4.5 text-[#A4B99A] group-hover:text-[#B7E47A] group-hover:scale-110 transition-all duration-250 shrink-0" />
                    </div>

                    <h3 className="mt-3.5 font-display text-[23px] sm:text-[26px] font-semibold text-[#E8EEE8] group-hover:text-white tracking-[-0.015em] transition-colors">
                      {hazard.name}
                    </h3>

                    <p className="mt-3 text-[14.5px] leading-[1.68] text-[#82958A] max-w-xl">
                      {hazard.description}
                    </p>

                    <ul
                      className={`mt-6 grid gap-x-6 gap-y-2 ${
                        isWide ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                      }`}
                    >
                      {hazard.indicators.map((ind) => (
                        <li
                          key={ind}
                          className="text-[13px] text-[#E8EEE8]/85 flex items-baseline gap-2.5 leading-snug"
                        >
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full shrink-0 translate-y-[-1px]"
                            style={{ backgroundColor: hazard.semanticColor }}
                          />
                          <span>{ind}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Row */}
                  <div className="pt-5 border-t border-[rgba(164,185,154,0.14)] flex items-center justify-between gap-4">
                    <span
                      className="font-mono text-[11px] tracking-[0.06em]"
                      style={{ color: hazard.semanticColor }}
                    >
                      {hazard.semanticLabel}
                    </span>

                    <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#E8EEE8] group-hover:text-[#B7E47A] transition-colors">
                      <span>Explore Intelligence</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Semantic Risk Classification Reference Bar */}
        <div className="mt-12 pt-6 border-t border-[rgba(164,185,154,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#82958A]">
            Reserved Semantic Risk Scale
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {RISK_LEGEND.map((item) => (
              <span
                key={item.level}
                className="inline-flex items-center gap-2 text-[12.5px] text-[#A4B99A]"
              >
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
