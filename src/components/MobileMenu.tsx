import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NAV_ITEMS } from '../data/earthpulseData';

interface MobileMenuProps {
  open: boolean;
  activeSection: string;
  onClose: () => void;
  onNavigate: (href: string) => void;
  onAuthorityAccess: () => void;
  onExplorePlatform: () => void;
}

export function MobileMenu({
  open,
  activeSection,
  onClose,
  onNavigate,
  onAuthorityAccess,
  onExplorePlatform,
}: MobileMenuProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="lg:hidden bg-[#071713]/98 backdrop-blur-lg border-b border-[rgba(164,185,154,0.18)]"
        >
          <nav aria-label="Mobile navigation" className="max-w-7xl mx-auto px-6 py-6 flex flex-col">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.sectionId;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    onNavigate(item.href);
                  }}
                  className={`py-3.5 text-[15px] font-medium border-b border-[rgba(164,185,154,0.1)] flex items-center justify-between transition-colors ${
                    isActive
                      ? 'text-[#B7E47A]'
                      : 'text-[#E8EEE8]/90 hover:text-[#B7E47A]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#B7E47A]">
                      Active
                    </span>
                  )}
                </a>
              );
            })}

            <div className="pt-5 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAuthorityAccess();
                }}
                className="flex-1 min-h-[44px] py-3 px-4 rounded-lg border border-[rgba(164,185,154,0.28)] text-[#E8EEE8] text-[14px] font-medium hover:border-[#A4B99A]/60 transition-colors cursor-pointer"
              >
                Authority Access
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExplorePlatform();
                }}
                className="flex-1 min-h-[44px] py-3 px-4 rounded-lg bg-[#B7E47A] text-[#071713] text-[14px] font-semibold hover:bg-[#c8ef93] transition-colors cursor-pointer"
              >
                Explore Platform
              </button>
            </div>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
