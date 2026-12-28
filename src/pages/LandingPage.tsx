import { ContactSection } from '../components/landing/ContactSection';
import { HeroSection } from '../components/landing/HeroSection';
import { LandingFooter } from '../components/landing/LandingFooter';
import { LandingNav } from '../components/landing/LandingNav';
import '../components/landing/landing.css';

export function LandingPage() {
  return (
    <div className="jb-landing">
      <a className="jb-skip" href="#landing-main">
        Skip to content
      </a>
      <LandingNav />
      <main id="landing-main">
        <HeroSection />
        <ContactSection />
      </main>
      <LandingFooter />
    </div>
  );
}
