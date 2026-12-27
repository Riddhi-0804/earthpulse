import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { AUDIENCE_GROUPS } from '../data/earthpulseData';

export function DecisionMakersSection() {
  return (
    <section
      id="impact"
      className="relative py-24 lg:py-32 scroll-mt-16 bg-[#071713] border-t border-[rgba(164,185,154,0.14)]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Editorial Visual Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 lg:sticky lg:top-28"
          >
            <p className="font-mono text-[11.5px] tracking-[0.2em] uppercase text-[#A4B99A] mb-4">
              05 · Built for Decision-Makers
            </p>
            <h2 className="font-display font-semibold text-[#E8EEE8] text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] tracking-[-0.02em] [text-wrap:balance]">
              Better intelligence for better preparedness.
            </h2>
            <p className="mt-5 text-[15.5px] leading-[1.7] text-[#82958A]">
              Designed for government authorities and disaster management organisations seeking
              clearer situational framing—connecting environmental change to real-world exposure
              without clutter or black-box claims.
            </p>

            {/* Atmospheric Regional Planning Map Graphic */}
            <div className="mt-9 rounded-[20px] bg-[#102820] border border-[rgba(164,185,154,0.18)] overflow-hidden">
              <div className="relative aspect-[16/10] w-full">
                <svg
                  viewBox="0 0 520 325"
                  className="w-full h-full object-cover"
                  aria-label="Conceptual geospatial terrain and infrastructure corridor illustration"
                >
                  <defs>
                    <radialGradient id="ep-cmd-glow" cx="54%" cy="48%" r="58%">
                      <stop offset="0%" stopColor="#315C43" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#071713" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <rect width="520" height="325" fill="#091d17" />
                  <rect width="520" height="325" fill="url(#ep-cmd-glow)" />

                  {/* Coordinate Grid */}
                  <g stroke="#A4B99A" strokeOpacity="0.08" strokeWidth="1">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <line key={`v-${i}`} x1={65 * i} y1="0" x2={65 * i} y2="325" />
                    ))}
                    {Array.from({ length: 6 }).map((_, i) => (
                      <line key={`h-${i}`} x1="0" y1={65 * i} x2="520" y2={65 * i} />
                    ))}
                  </g>

                  {/* Topographic Basin Contours */}
                  <path
                    d="M -20 210 C 80 185, 130 105, 240 120 C 350 135, 410 75, 540 95"
                    fill="none"
                    stroke="#A4B99A"
                    strokeOpacity="0.22"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M -20 245 C 110 215, 155 138, 265 152 C 375 166, 425 110, 540 130"
                    fill="none"
                    stroke="#A4B99A"
                    strokeOpacity="0.16"
                    strokeWidth="1"
                  />
                  <path
                    d="M -20 175 C 65 150, 115 72, 220 88 C 325 104, 395 48, 540 62"
                    fill="none"
                    stroke="#569E6B"
                    strokeOpacity="0.28"
                    strokeWidth="1.2"
                  />

                  {/* Overlapping Exposure Zone */}
                  <ellipse
                    cx="265"
                    cy="158"
                    rx="96"
                    ry="54"
                    fill="#B7E47A"
                    fillOpacity="0.06"
                    stroke="#B7E47A"
                    strokeOpacity="0.32"
                    strokeDasharray="4 4"
                    transform="rotate(-8 265 158)"
                  />

                  {/* Infrastructure Corridors */}
                  <path
                    d="M 55 270 L 175 190 L 265 158 L 372 135 L 470 72"
                    fill="none"
                    stroke="#E8EEE8"
                    strokeOpacity="0.5"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M 110 55 L 208 118 L 265 158 L 315 248 L 430 278"
                    fill="none"
                    stroke="#A4B99A"
                    strokeOpacity="0.4"
                    strokeWidth="1.2"
                  />

                  {/* Key Nodes */}
                  <circle cx="175" cy="190" r="4" fill="#A4B99A" />
                  <circle cx="265" cy="158" r="5" fill="#B7E47A" />
                  <circle cx="265" cy="158" r="16" fill="none" stroke="#B7E47A" strokeOpacity="0.35" />
                  <circle cx="372" cy="135" r="4" fill="#E8EEE8" />
                  <circle cx="315" cy="248" r="3.5" fill="#A4B99A" />

                  <text
                    x="24"
                    y="296"
                    fill="#82958A"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                    letterSpacing="1.2"
                  >
                    REGIONAL CORRIDOR &amp; EXPOSURE CONTEXT
                  </text>
                </svg>
              </div>
              <div className="px-6 py-4 border-t border-[rgba(164,185,154,0.14)] flex items-center justify-between gap-4 font-mono text-[11px] text-[#82958A]">
                <span>Conceptual Intelligence View</span>
                <span className="text-[#A4B99A]">Multi-Layer Context</span>
              </div>
            </div>

            {/* Institutional Governance Note */}
            <div className="mt-6 flex items-start gap-3 text-[13px] leading-[1.65] text-[#82958A]">
              <ShieldCheck className="w-4.5 h-4.5 text-[#A4B99A] shrink-0 mt-0.5" />
              <p>
                EarthPulse is designed to support human judgment and institutional preparedness. It
                does not replace official public warning systems or independently authorise
                emergency responses.
              </p>
            </div>
          </motion.div>

          {/* Right Audience Directory (Hairline Editorial Rows) */}
          <div className="lg:col-span-7">
            <div className="border-t border-[rgba(164,185,154,0.18)]">
              {AUDIENCE_GROUPS.map((group, idx) => (
                <motion.div
                  key={group.role}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: idx * 0.06 }}
                  className="group py-8 lg:py-9 border-b border-[rgba(164,185,154,0.16)] grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-baseline"
                >
                  <div className="sm:col-span-2 font-mono text-[12px] text-[#A4B99A]/75 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </div>

                  <div className="sm:col-span-5">
                    <h3 className="font-display text-[20px] sm:text-[22px] font-semibold text-[#E8EEE8] group-hover:text-[#B7E47A] transition-colors tracking-[-0.015em]">
                      {group.role}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] tracking-[0.14em] uppercase text-[#82958A]">
                      {group.focus}
                    </p>
                  </div>

                  <p className="sm:col-span-5 text-[14.5px] leading-[1.68] text-[#82958A]">
                    {group.description}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Philosophy Callout Surface (No Left Accent Stripe) */}
            <motion.blockquote
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65 }}
              className="mt-12 rounded-[20px] bg-[#102820]/70 border border-[rgba(164,185,154,0.18)] p-8 lg:p-10"
            >
              <p className="font-display text-[22px] sm:text-[25px] leading-[1.35] font-medium text-[#E8EEE8] tracking-[-0.015em] [text-wrap:balance]">
                &ldquo;One environmental change can trigger a chain of consequences. Understanding
                that chain can help us prepare before it becomes a crisis.&rdquo;
              </p>
              <footer className="mt-5 font-mono text-[11.5px] tracking-[0.16em] uppercase text-[#A4B99A]">
                EarthPulse Core Philosophy
              </footer>
            </motion.blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
