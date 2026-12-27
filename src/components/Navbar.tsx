import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/earthpulseData';
import { BrandMark } from './BrandMark';
import { MobileMenu } from './MobileMenu';

interface NavbarProps {
  onAuthorityAccess: () => void;
  onExplorePlatform: () => void;
}

export function Navbar({ onAuthorityAccess, onExplorePlatform }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll-spy for currently visible section
  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.sectionId);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const handleSpy = () => {
      const scrollMarker = window.scrollY + window.innerHeight * 0.32;
      let current = 'home';

      for (const el of elements) {
        if (el.offsetTop <= scrollMarker) {
          current = el.id;
        }
      }

      // Snap to last section when very close to bottom
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60) {
        current = elements[elements.length - 1].id;
      }

      setActiveSection(current);
    };

    handleSpy();
    window.addEventListener('scroll', handleSpy, { passive: true });
    window.addEventListener('resize', handleSpy, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleSpy);
      window.removeEventListener('resize', handleSpy);
    };
  }, []);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#071713]/94 backdrop-blur-md border-b border-[rgba(164,185,154,0.18)]'
          : 'bg-gradient-to-b from-[#071713]/78 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-18 lg:h-20 flex items-center justify-between gap-6">
        {/* Brand */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('#home');
          }}
          className="inline-flex items-center gap-3 text-[#E8EEE8] whitespace-nowrap shrink-0 group focus-visible:outline-none"
          aria-label="EarthPulse Home"
        >
          <BrandMark size={28} />
          <span className="font-display text-[17px] font-semibold tracking-[0.14em] uppercase">
            Earth<span className="text-[#B7E47A]">Pulse</span>
          </span>
        </a>

        {/* Desktop Nav with Active Section Indicator */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center lg:gap-4.5 xl:gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.sectionId;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.href);
                }}
                className={`relative py-1.5 text-[13px] xl:text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#E8EEE8]' : 'text-[#A4B99A] hover:text-[#E8EEE8]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="ep-nav-indicator"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#B7E47A]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden lg:flex items-center lg:gap-3.5 xl:gap-5 shrink-0">
          <button
            type="button"
            onClick={onAuthorityAccess}
            className="text-[13px] xl:text-[13.5px] font-medium text-[#E8EEE8]/85 hover:text-[#B7E47A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Authority Access
          </button>
          <button
            type="button"
            onClick={onExplorePlatform}
            className="px-4 xl:px-4.5 py-2.5 rounded-lg border border-[#B7E47A]/55 bg-[#B7E47A]/12 text-[#E8EEE8] hover:bg-[#B7E47A] hover:text-[#071713] text-[12.5px] xl:text-[13px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Explore Platform
          </button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[rgba(164,185,154,0.22)] bg-[#102820]/70 text-[#E8EEE8] cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Minimal Scroll Progress Hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className={`h-[1.5px] bg-[#B7E47A]/75 origin-left transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Mobile Navigation Drawer */}
      <MobileMenu
        open={mobileOpen}
        activeSection={activeSection}
        onClose={() => setMobileOpen(false)}
        onNavigate={handleLinkClick}
        onAuthorityAccess={onAuthorityAccess}
        onExplorePlatform={onExplorePlatform}
      />
    </motion.header>
  );
}
