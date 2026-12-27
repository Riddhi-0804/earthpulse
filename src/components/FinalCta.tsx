import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface FinalCtaProps {
  onExplore: () => void;
}

export function FinalCta({ onExplore }: FinalCtaProps) {
  return (
    <section className="relative py-28 lg:py-36 bg-[#071713] border-t border-[rgba(164,185,154,0.14)] overflow-hidden">
      {/* Cinematic Dark Planetary Horizon Backdrop */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 62% at 50% 108%, rgba(49,92,67,0.52) 0%, rgba(16,40,32,0.34) 42%, rgba(7,23,19,0) 74%)',
          }}
        />
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-x-0 bottom-0 w-full h-full opacity-75"
        >
          <defs>
            <linearGradient id="ep-limb" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#315C43" stopOpacity="0" />
              <stop offset="30%" stopColor="#A4B99A" stopOpacity="0.32" />
              <stop offset="50%" stopColor="#B7E47A" stopOpacity="0.58" />
              <stop offset="70%" stopColor="#A4B99A" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#315C43" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="ep-planet" cx="50%" cy="100%" r="85%">
              <stop offset="0%" stopColor="#0e251d" />
              <stop offset="65%" stopColor="#071713" />
              <stop offset="100%" stopColor="#071713" />
            </radialGradient>
          </defs>

          {/* Subtle Orbital Latitude Arcs */}
          <ellipse
            cx="720"
            cy="780"
            rx="980"
            ry="505"
            fill="url(#ep-planet)"
            stroke="url(#ep-limb)"
            strokeWidth="1.5"
          />
          <ellipse
            cx="720"
            cy="800"
            rx="1080"
            ry="560"
            fill="none"
            stroke="#A4B99A"
            strokeOpacity="0.1"
            strokeWidth="1"
          />
          <ellipse
            cx="720"
            cy="822"
            rx="1190"
            ry="620"
            fill="none"
            stroke="#315C43"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 lg:px-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="inline-flex justify-center mb-8"
        >
          <BrandMark size={40} withPulse />
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, delay: 0.06 }}
          className="font-display font-semibold text-[#E8EEE8] text-[clamp(2.25rem,4.6vw,3.9rem)] leading-[1.06] tracking-[-0.025em] [text-wrap:balance]"
        >
          The future is uncertain.{' '}
          <span className="text-[#B7E47A]">Preparedness doesn&rsquo;t have to be.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, delay: 0.16 }}
          className="mt-6 max-w-xl mx-auto text-[16.5px] sm:text-[18px] leading-[1.65] text-[#A4B99A]"
        >
          Connect environmental intelligence. Understand the risks. Prepare for what comes next.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, delay: 0.24 }}
          className="mt-10 flex flex-col items-center gap-4"
        >
          <button
            type="button"
            onClick={onExplore}
            className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-lg bg-[#B7E47A] text-[#071713] font-semibold text-[15px] hover:bg-[#c8ef93] transition-colors duration-200 cursor-pointer"
          >
            <span>Explore EarthPulse</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>

          <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#82958A]">
            Predict the Chain · Protect the Future
          </p>
        </motion.div>
      </div>
    </section>
  );
}
