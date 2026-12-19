import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { ArrowUpRight, Download } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useActiveSection } from '../hooks/useActiveSection';
import GooeyNav from './GooeyNav';
import MagneticWrap from './MagneticWrap';
import { RippleLayer, useClickRipple } from './RippleLayer';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ isDark = false, onToggleTheme, onNavigate, hasTopBanner = false }) {
  const { data: portfolioData } = usePortfolio();
  const SECTION_IDS = ['home', ...portfolioData.navLinks.map((item) => item.id)];
  const prefersReduced = useReducedMotion();
  const activeSection = useActiveSection(SECTION_IDS);
  const { scrollY } = useScroll();

  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { ripples: resumeRipples, triggerRipple: triggerResumeRipple, removeRipple: removeResumeRipple } =
    useClickRipple();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 40);

    if (mobileOpen || latest < 120) {
      setHidden(false);
      return;
    }

    if (latest > prev + 6) {
      setHidden(true);
    } else if (latest < prev - 6) {
      setHidden(false);
    }
  });

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLinkClick = (e, id) => {
    e.preventDefault();
    const triggerEl = e.currentTarget;
    setMobileOpen(false);
    if (onNavigate) {
      onNavigate(id, triggerEl);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <motion.header
        initial={false}
        animate={
          prefersReduced
            ? { y: 0 }
            : { y: hidden ? -110 : 0, opacity: hidden ? 0.4 : 1 }
        }
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed left-0 right-0 z-[82] px-3 sm:px-6 pointer-events-none transition-[top] duration-300 ${
          hasTopBanner ? 'top-12 sm:top-14' : 'top-3 sm:top-4'
        }`}
      >
        <div
          className={`mx-auto transition-all duration-300 pointer-events-auto ${scrolled ? 'max-w-5xl' : 'max-w-6xl'
            }`}
        >
          <nav
            aria-label="Primary Navigation"
            className={`flex items-center justify-between gap-2 rounded-full border transition-all duration-300 ${scrolled
              ? 'glass-card-strong px-2.5 py-1.5 sm:px-4 shadow-pill'
              : 'glass-card px-3 py-1.5 sm:px-5 sm:py-2 shadow-glass'
              }`}
          >
            {/* Brand Monogram with Luminous Blue Gradient Halo + Name + Subtitle */}
            <motion.a
              href="#home"
              onClick={(e) => handleLinkClick(e, 'home')}
              whileTap={prefersReduced ? undefined : { scale: 0.96 }}
              data-cursor="interactive"
              className="flex items-center gap-2 sm:gap-2.5 rounded-full pr-1 sm:pr-1.5 py-0.5 group shrink-0"
            >
              <span className="flex h-[34px] w-[34px] sm:h-10 sm:w-10 rounded-full p-[2px] bg-gradient-to-tr from-[#1D4ED8] via-[#38BDF8] to-[#93C5FD] shadow-[0_6px_16px_-6px_rgba(37,99,235,0.45)] transition-transform duration-200 group-hover:scale-105">
                <span className="flex h-full w-full overflow-hidden rounded-full theme-elevated-logo">
                  <img
                    src={isDark ? portfolioData.brand.logoMarkDark : portfolioData.brand.logoMarkLight}
                    alt={portfolioData.brand.logoAlt}
                    className="h-full w-full object-cover"
                  />
                </span>
              </span>
              <div className="leading-tight">
                <p className="font-display text-[12.5px] sm:text-sm font-extrabold tracking-tight text-ink-primary">
                  {portfolioData.brand.name}
                </p>
                <p className="inline-flex items-center gap-1.5 font-accent text-[9.5px] sm:text-[10px] font-semibold theme-accent-bright tracking-wide">
                  <span className="h-1.5 w-1.5 rounded-full theme-accent-dot" aria-hidden="true" />
                  <span>{portfolioData.brand.subtitle}</span>
                </p>
              </div>
            </motion.a>

            {/* Desktop GooeyNav Liquid Metaball Capsule */}
            <GooeyNav
              items={portfolioData.navLinks.map((link) => ({
                ...link,
                href: `#${link.id}`,
              }))}
              activeId={activeSection}
              theme={isDark ? 'dark' : 'light'}
              size="md"
              frame
              particleCount={15}
              spread={56}
              animationTime={600}
              timeVariance={300}
              gooeyness={0.5}
              wobble={0.5}
              hoverEffect
              onChange={(_, item, event) => handleLinkClick(event, item.id)}
            />

            {/* Right Controls: Scenic Day/Night Theme Toggle + Resume CTA + Asymmetric Editorial Menu Trigger */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {onToggleTheme ? (
                <ThemeToggle
                  isDark={isDark}
                  onToggle={onToggleTheme}
                  prefersReduced={prefersReduced}
                />
              ) : null}

              <div className="hidden md:block">
                <MagneticWrap strength={0.2}>
                  <motion.a
                    href={portfolioData.brand.resumeUrl}
                    download={portfolioData.brand.resumeFilename}
                    onPointerDown={triggerResumeRipple}
                    whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                    data-cursor="interactive"
                    data-cursor-label="Open"
                    className="relative overflow-hidden inline-flex items-center gap-2 rounded-full px-4 py-2 font-display text-xs font-semibold theme-neumorph-btn transition-all duration-200"
                  >
                    <RippleLayer
                      ripples={resumeRipples}
                      onComplete={removeResumeRipple}
                      colorClass="bg-[#2563EB]/20"
                      ringClass="border-2 border-[#38BDF8]/75"
                    />
                    <Download className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="relative z-10">Resume</span>
                  </motion.a>
                </MagneticWrap>
              </div>

              {/* Mobile / Tablet Designer Two-Line Menu Button */}
              <motion.button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                whileHover={prefersReduced ? undefined : { scale: 1.05 }}
                whileTap={prefersReduced ? undefined : { scale: 0.9 }}
                aria-expanded={mobileOpen}
                aria-controls="mobile-fullscreen-menu"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                data-cursor="interactive"
                className="lg:hidden flex h-[34px] w-[34px] sm:h-9 sm:w-9 items-center justify-center rounded-full border theme-nav-icon-btn transition-all cursor-pointer"
              >
                <div className="flex flex-col items-end justify-center gap-1.5 w-4">
                  <motion.span
                    animate={mobileOpen ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="block h-0.5 w-4 rounded-full bg-current origin-center"
                  />
                  <motion.div
                    animate={mobileOpen ? { width: '16px' } : { width: '16px' }}
                    className="flex items-center justify-between w-4"
                  >
                    {!mobileOpen ? (
                      <span className="h-1 w-1 rounded-full theme-accent-dot" aria-hidden="true" />
                    ) : null}
                    <motion.span
                      animate={mobileOpen ? { rotate: -45, y: -4, width: '16px' } : { rotate: 0, y: 0, width: '10px' }}
                      transition={{ duration: 0.2 }}
                      className="block h-0.5 rounded-full bg-current origin-center"
                    />
                  </motion.div>
                </div>
              </motion.button>
            </div>
          </nav>
        </div>
      </motion.header>

      {/* Mobile Fullscreen Overlay Menu */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-fullscreen-menu"
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0.4, clipPath: 'circle(0% at 92% 4.5%)' }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 1, clipPath: 'circle(150% at 92% 4.5%)' }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, clipPath: 'circle(0% at 92% 4.5%)' }
            }
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden fixed inset-0 z-[75] flex flex-col justify-between theme-screen-bg px-6 pt-24 pb-6 overflow-y-auto"
          >
            <div className="relative z-10 flex-1 flex flex-col justify-center">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent-electric mb-3">
                Navigation
              </p>
              <ul className="space-y-2 sm:space-y-3" role="list">
                {portfolioData.navLinks.map((link, idx) => {
                  const isActive = activeSection === link.id;
                  return (
                    <motion.li
                      key={link.id}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.32,
                        delay: prefersReduced ? 0 : 0.05 + idx * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <motion.a
                        href={`#${link.id}`}
                        onClick={(e) => handleLinkClick(e, link.id)}
                        whileTap={prefersReduced ? undefined : { scale: 0.97, x: 4 }}
                        className={`group flex items-baseline justify-between border-b border-surface-border pb-2.5 sm:pb-3 transition-colors ${isActive ? 'text-accent-electric' : 'text-ink-primary hover:text-accent-electric'
                          }`}
                      >
                        <span className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                          {link.label}
                        </span>
                        <span className="font-accent text-xs font-semibold theme-accent-bright">
                          0{idx + 1}
                        </span>
                      </motion.a>
                    </motion.li>
                  );
                })}
              </ul>
            </div>

            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: prefersReduced ? 0 : 0.28 }}
              className="relative z-10 mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <motion.a
                href="#contact"
                onClick={(e) => handleLinkClick(e, 'contact')}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#1D4ED8] bg-gradient-to-r from-[#0A1B4D] via-[#1D4ED8] to-[#2F6BFF] px-6 py-3.5 font-display text-sm font-semibold text-white shadow-[0_14px_36px_-8px_rgba(47,107,255,0.4)]"
              >
                <span>Hire Me</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </motion.a>

              <motion.a
                href={portfolioData.brand.resumeUrl}
                download={portfolioData.brand.resumeFilename}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                className="flex items-center justify-center gap-2 rounded-2xl border border-surface-border bg-surface-ice px-6 py-3.5 font-display text-sm font-semibold text-ink-primary"
              >
                <Download className="h-4 w-4 text-accent-electric" aria-hidden="true" />
                <span>Download Resume</span>
              </motion.a>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
