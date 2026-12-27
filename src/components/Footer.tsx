import { NAV_ITEMS } from '../data/earthpulseData';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onAuthorityAccess: () => void;
}

export function Footer({ onAuthorityAccess }: FooterProps) {
  const scrollTo = (href: string) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#05110e] border-t border-[rgba(164,185,154,0.16)]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('#home');
              }}
              className="inline-flex items-center gap-3 text-[#E8EEE8]"
            >
              <BrandMark size={26} />
              <span className="font-display text-[17px] font-semibold tracking-[0.14em] uppercase">
                Earth<span className="text-[#B7E47A]">Pulse</span>
              </span>
            </a>

            <p className="mt-4 max-w-sm text-[14px] leading-[1.7] text-[#82958A]">
              An AI-powered, multi-hazard environmental intelligence and decision support platform
              built to help authorities understand cascading consequences and prepare for what comes
              next.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#A4B99A] mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(item.href);
                    }}
                    className="text-[14px] text-[#82958A] hover:text-[#E8EEE8] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Institutional Contact Placeholder */}
          <div className="md:col-span-4">
            <h3 className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#A4B99A] mb-4">
              Institutional Enquiries
            </h3>
            <p className="text-[14px] text-[#82958A] leading-relaxed">
              For government authorities, research partners, and disaster management organisations:
            </p>
            <p className="mt-3 font-mono text-[13px] text-[#E8EEE8]">
              enquiries@earthpulse.org
            </p>
            <button
              type="button"
              onClick={onAuthorityAccess}
              className="mt-4 text-[13.5px] font-medium text-[#B7E47A] hover:text-[#c8ef93] underline underline-offset-4 decoration-[#B7E47A]/40 transition-colors cursor-pointer"
            >
              Authority Access Overview
            </button>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-12 pt-6 border-t border-[rgba(164,185,154,0.12)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12.5px] text-[#82958A]">
          <p>&copy; {new Date().getFullYear()} EarthPulse. All rights reserved.</p>
          <p>Visual identity &amp; public platform overview · Predict the Chain. Protect the Future.</p>
        </div>
      </div>
    </footer>
  );
}
