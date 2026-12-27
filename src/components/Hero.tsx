import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { BrandMark } from './BrandMark';

const HERO_VIDEO_SRC =
  '/assets/aistudio/Firefly_Transform_the_provided_storm_landscape_image_into_a_--cinematic__photorealistic__seamlessly__ce787e94.mp4';
const HERO_POSTER_SRC = '/assets/aistudio/hero-poster.jpg';

interface HeroProps {
  onExplore: () => void;
  onDiscover: () => void;
}

export function Hero({ onExplore, onDiscover }: HeroProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="home"
      className="relative w-full min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#071713]"
    >
      {/* Background Video Layer with graceful poster fallback */}
      <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('${HERO_POSTER_SRC}'), linear-gradient(160deg, #071713 0%, #102820 48%, #071713 100%)`,
          }}
        />

        {!videoFailed && (
          <video
            className={`relative w-full h-full object-cover object-center scale-[1.01] transition-opacity duration-700 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
            autoPlay={!prefersReduced}
            muted
            loop
            playsInline
            preload="metadata"
            poster={HERO_POSTER_SRC}
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
          >
            <source src={HERO_VIDEO_SRC} type="video/mp4" />
          </video>
        )}

        {/* Measured Dark Forest & Bottom Gradient Scrims for strong legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,23,19,0.72) 0%, rgba(7,23,19,0.38) 38%, rgba(7,23,19,0.62) 72%, #071713 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 60% at 50% 42%, rgba(16,40,32,0.18) 0%, rgba(7,23,19,0.66) 100%)',
          }}
        />
      </div>

      {/* Top Spacer for Fixed Navbar */}
      <div className="h-24 lg:h-28 shrink-0" />

      {/* Center Focal Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-10 w-full py-10 lg:py-16">
        <div className="max-w-4xl">
          {/* Subtle Brand Emblem + Introductory Label */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-3.5 mb-7"
          >
            <BrandMark size={26} withPulse />
            <span className="font-mono text-[11.5px] sm:text-[12px] tracking-[0.2em] uppercase text-[#A4B99A]">
              Environmental Intelligence for a Changing Planet
            </span>
          </motion.div>

          {/* Editorial Display Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="font-display font-semibold text-[#E8EEE8] text-[clamp(2.35rem,5.4vw,4.65rem)] leading-[1.06] tracking-[-0.025em] [text-wrap:balance]"
          >
            Nature doesn&rsquo;t create{' '}
            <span className="text-[#B7E47A]">isolated events.</span>{' '}
            Neither should our{' '}
            <span className="text-[#B7E47A]">intelligence.</span>
          </motion.h1>

          {/* Supporting Description */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 max-w-2xl text-[16px] sm:text-[18.5px] leading-[1.65] text-[#E8EEE8]/85"
          >
            Understand environmental changes. Connect cascading risks. Anticipate what could happen next.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={onExplore}
              className="group inline-flex items-center gap-2.5 min-h-[48px] px-7 py-3.5 rounded-lg bg-[#B7E47A] text-[#071713] font-semibold text-[14.5px] tracking-[-0.005em] hover:bg-[#c8ef93] active:scale-[0.985] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore EarthPulse</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onDiscover}
              className="group inline-flex items-center gap-2.5 min-h-[48px] px-6 py-3.5 rounded-lg border border-[rgba(164,185,154,0.34)] bg-[#071713]/45 backdrop-blur-sm text-[#E8EEE8] font-medium text-[14.5px] hover:border-[#A4B99A]/75 hover:bg-[#102820]/70 active:scale-[0.985] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Discover How It Works</span>
              <ArrowDownRight className="w-4 h-4 text-[#A4B99A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-[#B7E47A]" />
            </button>
          </motion.div>

          {/* Understated Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.75, delay: 0.52 }}
            className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tracking-[0.18em] uppercase text-[#82958A]"
          >
            <span>Multi-Hazard Environmental Intelligence</span>
            <span aria-hidden="true" className="text-[#315C43]">
              /
            </span>
            <span>Predict the Chain. Protect the Future.</span>
          </motion.div>
        </div>
      </div>

      {/* Bottom Scroll Anchor */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.75, delay: 0.65 }}
        className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 w-full pb-8 flex items-end justify-between"
      >
        <p className="hidden sm:block text-[12.5px] text-[#82958A] max-w-md leading-relaxed">
          Transforming environmental observations into connected, explainable risk intelligence for authorities.
        </p>

        <button
          type="button"
          onClick={() => {
            const next = document.querySelector('#connected-crisis');
            if (next) next.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          aria-label="Scroll to The Connected Crisis"
          className="ml-auto inline-flex flex-col items-center gap-2 text-[#A4B99A] hover:text-[#B7E47A] transition-colors cursor-pointer group min-w-[44px] min-h-[44px]"
        >
          <span className="font-mono text-[10.5px] tracking-[0.2em] uppercase">Scroll</span>
          <span className="relative w-px h-10 bg-[rgba(164,185,154,0.28)] overflow-hidden">
            {!prefersReduced && (
              <motion.span
                className="absolute top-0 left-0 w-full h-4 bg-[#B7E47A]"
                animate={{ y: [-16, 40] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
          </span>
        </button>
      </motion.div>
    </section>
  );
}
