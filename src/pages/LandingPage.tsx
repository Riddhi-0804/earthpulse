import { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { ConnectedCrisis } from '../components/ConnectedCrisis';
import { ChainReactionEngine } from '../components/ChainReactionEngine';
import { MultiHazardSection } from '../components/MultiHazardSection';
import { HazardDetailPanel } from '../components/HazardDetailPanel';
import { WorkflowModules } from '../components/WorkflowModules';
import { DecisionMakersSection } from '../components/DecisionMakersSection';
import { FinalCta } from '../components/FinalCta';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthProvider';
import { useRouter } from '../context/RouterContext';
import type { HazardIntelligence } from '../data/earthpulseData';

export function LandingPage() {
  const [selectedHazard, setSelectedHazard] = useState<HazardIntelligence | null>(null);
  const { isAuthenticated, session } = useAuth();
  const { navigate } = useRouter();

  const scrollToSection = (selector: string) => {
    const target = document.querySelector(selector);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAuthorityAccess = () => {
    if (isAuthenticated && session) {
      if (session.isDemo) {
        navigate('/demo');
        return;
      }
      navigate(session.user.onboardingCompleted ? '/dashboard' : '/onboarding');
      return;
    }
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#071713] text-[#E8EEE8]">
      <Navbar
        onAuthorityAccess={handleAuthorityAccess}
        onExplorePlatform={() => scrollToSection('#our-intelligence')}
      />

      <main>
        <Hero
          onExplore={() => scrollToSection('#our-intelligence')}
          onDiscover={() => scrollToSection('#how-it-works')}
        />
        <ConnectedCrisis />
        <ChainReactionEngine />
        <MultiHazardSection onSelectHazard={(hazard) => setSelectedHazard(hazard)} />
        <WorkflowModules />
        <DecisionMakersSection />
        <FinalCta onExplore={() => scrollToSection('#our-intelligence')} />
      </main>

      <Footer onAuthorityAccess={handleAuthorityAccess} />

      <HazardDetailPanel
        hazard={selectedHazard}
        onClose={() => setSelectedHazard(null)}
        onSelectHazard={(hazard) => setSelectedHazard(hazard)}
      />
    </div>
  );
}
