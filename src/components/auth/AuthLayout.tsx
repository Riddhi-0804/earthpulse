import { ArrowLeft, Shield } from 'lucide-react';
import { BrandMark } from '../BrandMark';
import { useRouter } from '../../context/RouterContext';

interface AuthLayoutProps {
  children: React.ReactNode;
  wide?: boolean;
}

export function AuthLayout({ children, wide = false }: AuthLayoutProps) {
  const { navigate } = useRouter();

  return (
    <div className="relative min-h-[100svh] bg-[#071713] text-[#E8EEE8] flex flex-col justify-between overflow-x-hidden">
      {/* Restrained Atmospheric Background */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 ep-topo-grid opacity-45" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 58% at 18% 22%, rgba(49,92,67,0.34) 0%, rgba(7,23,19,0) 68%), radial-gradient(ellipse 60% 50% at 88% 82%, rgba(16,40,32,0.7) 0%, rgba(7,23,19,0) 70%)',
          }}
        />
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-35"
        >
          <path
            d="M -80 680 C 260 610, 480 420, 820 460 C 1140 500, 1280 310, 1520 260"
            fill="none"
            stroke="#A4B99A"
            strokeOpacity="0.16"
            strokeWidth="1.2"
          />
          <path
            d="M -80 735 C 290 660, 520 480, 855 515 C 1170 550, 1320 375, 1520 325"
            fill="none"
            stroke="#315C43"
            strokeOpacity="0.32"
            strokeWidth="1"
          />
          <path
            d="M -80 790 C 310 715, 560 540, 895 572 C 1190 600, 1350 435, 1520 385"
            fill="none"
            stroke="#A4B99A"
            strokeOpacity="0.09"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-6 lg:px-10 h-20 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-3 text-[#E8EEE8] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none"
          aria-label="Return to EarthPulse home"
        >
          <BrandMark size={28} />
          <span className="font-display text-[17px] font-semibold tracking-[0.14em] uppercase">
            Earth<span className="text-[#B7E47A]">Pulse</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[#A4B99A] hover:text-[#E8EEE8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Overview</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 lg:px-10 py-10 lg:py-14">
        <div
          className={`w-full ${
            wide ? 'max-w-5xl' : 'max-w-5xl'
          } grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center`}
        >
          {/* Left Institutional Identity Column (Desktop) */}
          <div className={`hidden lg:flex flex-col justify-center ${wide ? 'lg:col-span-4' : 'lg:col-span-5'}`}>
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#B7E47A]">
              Authorised Access Portal
            </p>
            <h2 className="mt-4 font-display text-[clamp(1.85rem,2.7vw,2.5rem)] font-semibold text-[#E8EEE8] leading-[1.12] tracking-[-0.02em] [text-wrap:balance]">
              Predict the Chain. Protect the Future.
            </h2>
            <p className="mt-5 text-[15px] leading-[1.7] text-[#82958A] max-w-sm">
              Dedicated environmental intelligence workspace for government authorities, disaster
              management teams, and authorised research organisations.
            </p>

            <div className="mt-8 pt-6 border-t border-[rgba(164,185,154,0.16)] flex items-start gap-3 text-[12.5px] leading-relaxed text-[#A4B99A]/90 max-w-sm">
              <Shield className="w-4 h-4 text-[#B7E47A] shrink-0 mt-0.5" />
              <p>
                Frontend prototype interface. Production access requires server-verified
                credentials, role-based access control, and organisational approval.
              </p>
            </div>
          </div>

          {/* Right Form Card Slot */}
          <div className={`w-full ${wide ? 'lg:col-span-8' : 'lg:col-span-7'}`}>
            {children}
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 max-w-7xl w-full mx-auto px-6 lg:px-10 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-[#82958A]">
        <p>&copy; {new Date().getFullYear()} EarthPulse. Authorised access prototype.</p>
        <p className="font-mono text-[11px] text-[#A4B99A]/80">
          Stage 03 · No live backend authentication connected
        </p>
      </footer>
    </div>
  );
}
