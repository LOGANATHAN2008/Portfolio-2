import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig, useReducedMotion } from 'framer-motion';
import AdminPanel from './components/AdminPanel';
import AnnouncementBar from './components/AnnouncementBar';
import BackToTop from './components/BackToTop';
import CommandPalette from './components/CommandPalette';
import FestivalOverlay from './components/FestivalOverlay';
import MaintenanceScreen from './components/MaintenanceScreen';
import Navbar from './components/Navbar';
import NavigationBeam from './components/NavigationBeam';
import ResumeModal from './components/ResumeModal';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { useTheme } from './hooks/useTheme';
import AboutSection from './sections/AboutSection';
import CertificationsSection from './sections/CertificationsSection';
import ContactSection from './sections/ContactSection';
import EducationSection from './sections/EducationSection';
import FooterSection from './sections/FooterSection';
import HeroSection from './sections/HeroSection';
import ProjectsSection from './sections/ProjectsSection';
import ReviewsSection from './sections/ReviewsSection';
import SkillsSection from './sections/SkillsSection';

gsap.registerPlugin(ScrollTrigger);

function isAdminRoute() {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.toLowerCase().endsWith('/admin') ||
    window.location.hash.toLowerCase() === '#admin'
  );
}

function PortfolioShell() {
  const prefersReduced = useReducedMotion();
  const lenisRef = useRef(null);
  const [beamRequest, setBeamRequest] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(() => isAdminRoute());
  const [hasTopBanner, setHasTopBanner] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { settings } = usePortfolio();

  const openAdmin = useCallback(() => {
    setAdminOpen(true);
    try {
      if (window.location.hash.toLowerCase() !== '#admin') {
        window.history.replaceState(null, '', '#admin');
      }
    } catch {
      // Ignore
    }
  }, []);

  const closeAdmin = useCallback(() => {
    setAdminOpen(false);
    try {
      if (
        window.location.pathname.toLowerCase().endsWith('/admin') ||
        window.location.hash.toLowerCase() === '#admin'
      ) {
        window.history.replaceState(null, '', '/');
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      if (isAdminRoute()) {
        setAdminOpen(true);
      }
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    const onGlobalKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminOpen((prev) => !prev);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (settings.features?.commandPalette === false) return;
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (settings.features?.commandPalette === false) return;
        const tag = document.activeElement?.tagName?.toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && !document.activeElement?.isContentEditable) {
          e.preventDefault();
          setPaletteOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [settings.features?.commandPalette]);

  useEffect(() => {
    if (prefersReduced) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReduced]);

  const scrollToSection = useCallback(
    (id, sourceEl = null) => {
      const target = document.getElementById(id);
      if (!target) return;

      if (settings.features?.navigationBeam !== false && !prefersReduced && typeof window !== 'undefined') {
        const rect = sourceEl?.getBoundingClientRect?.();
        const startX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
        const startY = rect ? rect.top + rect.height / 2 : 42;
        setBeamRequest({
          key: `${id}-${Date.now()}`,
          targetId: id,
          startX,
          startY,
        });
      }

      if (lenisRef.current && !prefersReduced) {
        lenisRef.current.resize();
        lenisRef.current.scrollTo(target, {
          offset: id === 'home' ? 0 : -12,
          duration: 0.96,
          force: true,
        });
      } else {
        target.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [prefersReduced, settings.features?.navigationBeam]
  );

  const vis = settings.sections || {};
  const feat = settings.features || {};

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-surface-primary text-ink-primary">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-xl focus:bg-accent-electric focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to content
        </a>

        <AnnouncementBar onNavigate={scrollToSection} onVisibilityChange={setHasTopBanner} />
        <FestivalOverlay />
        <MaintenanceScreen isAdminOpen={adminOpen} onOpenAdmin={openAdmin} />
        {feat.navigationBeam !== false ? (
          <NavigationBeam beamRequest={beamRequest} onComplete={() => setBeamRequest(null)} />
        ) : null}
        <Navbar
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onNavigate={scrollToSection}
          hasTopBanner={hasTopBanner}
        />
        {feat.commandPalette !== false ? (
          <CommandPalette
            isOpen={paletteOpen}
            onClose={() => setPaletteOpen(false)}
            isDark={isDark}
            onToggleTheme={toggleTheme}
            onNavigate={scrollToSection}
            onOpenResume={() => setResumeOpen(true)}
          />
        ) : null}
        <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
        <AdminPanel
          isOpen={adminOpen}
          onClose={closeAdmin}
          isDark={isDark}
          onToggleTheme={toggleTheme}
        />

        <main id="main-content">
          <HeroSection
            isDark={isDark}
            onNavigate={scrollToSection}
            onOpenResume={() => setResumeOpen(true)}
          />
          {vis.about !== false ? <AboutSection isDark={isDark} onNavigate={scrollToSection} /> : null}
          {vis.education !== false ? <EducationSection /> : null}
          {vis.projects !== false ? <ProjectsSection /> : null}
          {vis.skills !== false ? <SkillsSection /> : null}
          {vis.certifications !== false ? <CertificationsSection /> : null}
          {vis.reviews !== false ? <ReviewsSection isDark={isDark} /> : null}
          {vis.contact !== false ? <ContactSection /> : null}
        </main>

        <FooterSection
          isDark={isDark}
          onNavigate={scrollToSection}
          onOpenCommand={feat.commandPalette !== false ? () => setPaletteOpen(true) : undefined}
        />
        {feat.backToTop !== false ? <BackToTop onNavigate={scrollToSection} /> : null}
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <PortfolioShell />
    </PortfolioProvider>
  );
}
