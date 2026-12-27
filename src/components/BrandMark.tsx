import { motion, useReducedMotion } from 'framer-motion';

interface BrandMarkProps {
  size?: number;
  withPulse?: boolean;
  className?: string;
}

/**
 * Minimal custom EarthPulse emblem inspired by an interconnected planet,
 * orbital horizon lines, and a calm environmental pulse node.
 */
export function BrandMark({ size = 28, withPulse = false, className = '' }: BrandMarkProps) {
  const prefersReduced = useReducedMotion();

  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {withPulse && !prefersReduced && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-[#B7E47A]/40"
          initial={{ scale: 0.9, opacity: 0.55 }}
          animate={{ scale: 1.55, opacity: 0 }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="relative"
      >
        <circle cx="18" cy="18" r="14.5" stroke="#A4B99A" strokeOpacity="0.45" strokeWidth="1.25" />
        <path
          d="M6.5 22.5C11.5 19.2 15.6 18.8 19.5 14.5C22.4 11.3 25.5 11.1 29.5 12.8"
          stroke="#A4B99A"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M7.5 14.2C12.2 12.4 16.5 14.5 19.2 18.2C22.2 22.3 25.8 23.6 29.4 21.8"
          stroke="#B7E47A"
          strokeOpacity="0.8"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="11.5" cy="13.5" r="1.8" fill="#A4B99A" />
        <circle cx="19.3" cy="18.2" r="2.3" fill="#B7E47A" />
        <circle cx="26.3" cy="22.5" r="1.7" fill="#E8EEE8" />
        <circle cx="24.2" cy="12" r="1.4" fill="#A4B99A" fillOpacity="0.85" />
      </svg>
    </span>
  );
}
