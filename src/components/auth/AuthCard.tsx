import { motion } from 'framer-motion';

interface AuthCardProps {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

export function AuthCard({ eyebrow, title, description, children }: AuthCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="w-full rounded-[20px] ep-glass p-7 sm:p-9 lg:p-10 shadow-2xl"
    >
      <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#A4B99A]">
        {eyebrow}
      </p>
      <h1 className="mt-2.5 font-display text-[26px] sm:text-[31px] font-semibold text-[#E8EEE8] leading-[1.15] tracking-[-0.02em] [text-wrap:balance]">
        {title}
      </h1>
      <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#82958A]">{description}</p>

      <div className="mt-7 h-px w-full bg-[rgba(164,185,154,0.16)]" />

      <div className="mt-7">{children}</div>
    </motion.div>
  );
}
