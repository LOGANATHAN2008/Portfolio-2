import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Eye,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
} from 'lucide-react';
import AnimatedCounter from '../components/AnimatedCounter';
import Button from '../components/Button';
import GlassCard from '../components/GlassCard';
import HeroParticleCanvas from '../components/HeroParticleCanvas';
import MagneticWrap from '../components/MagneticWrap';
import { RippleLayer, useClickRipple } from '../components/RippleLayer';
import SplitText from '../components/SplitText';
import TechIcon from '../components/TechIcon';
import { usePortfolio } from '../context/PortfolioContext';
import { useIsTouchDevice } from '../hooks/useIsTouchDevice';
import { useTypewriter } from '../hooks/useTypewriter';

const SOCIAL_ICONS = {
  Github,
  Linkedin,
  Instagram,
  MessageCircle,
  Globe,
  Mail,
};

const ORBIT_POSITIONS = [
  'top-4 left-0 sm:-left-3',
  'top-10 right-0 sm:-right-3',
  'bottom-20 left-0 sm:-left-4',
  'bottom-6 right-1 sm:-right-2',
];

/**
 * Editorial Hero (#home) featuring OGL WebGL particles, parallax outlined LOGA ML backdrop,
 * split-text heading, role typewriter, arch-framed cutout with orbiting tech badges, and stat strip.
 */
export default function HeroSection({ isDark = false, onNavigate, onOpenResume }) {
  const { data: portfolioData, settings } = usePortfolio();
  const heroRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const isTouch = useIsTouchDevice();
  const { text: roleText, isReduced } = useTypewriter(portfolioData.hero.roles);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const [portraitPulses, setPortraitPulses] = useState([]);
  const [selectedStat, setSelectedStat] = useState(null);

  const watermarkY = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const watermarkX = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const watermarkScale = useTransform(scrollYProgress, [0, 1], [1, 1.22]);

  const portraitScrollY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const portraitScrollScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const leftColumnX = useTransform(scrollYProgress, [0, 1], [0, -45]);
  const leftColumnY = useTransform(scrollYProgress, [0, 1], [0, -28]);

  const heroScale = useTransform(scrollYProgress, [0, 0.9], [1, 0.95]);
  const heroOpacity = useTransform(scrollYProgress, [0.25, 1], [1, 0.35]);

  const badgeX0 = useTransform(scrollYProgress, [0, 1], [0, -44]);
  const badgeY0 = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const badgeX1 = useTransform(scrollYProgress, [0, 1], [0, 44]);
  const badgeY1 = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const badgeX2 = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const badgeY2 = useTransform(scrollYProgress, [0, 1], [0, 26]);
  const badgeX3 = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const badgeY3 = useTransform(scrollYProgress, [0, 1], [0, 30]);
  const badgeScrollTransforms = [
    { x: badgeX0, y: badgeY0 },
    { x: badgeX1, y: badgeY1 },
    { x: badgeX2, y: badgeY2 },
    { x: badgeX3, y: badgeY3 },
  ];

  const triggerPortraitPulse = () => {
    if (prefersReduced) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setPortraitPulses((prev) => [...prev.slice(-2), id]);
  };

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const parallaxX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const parallaxY = useSpring(mouseY, { stiffness: 120, damping: 24 });

  const handleMouseMove = (e) => {
    if (prefersReduced || isTouch || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx * 22);
    mouseY.set(ny * 18);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const nameTokens = portfolioData.hero.heading.split(' ');

  return (
    <section
      ref={heroRef}
      id="home"
      aria-label="Hero Introduction"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-surface-primary pt-28 pb-14 sm:pt-32 sm:pb-16"
    >
      {/* Background: OGL Particles + Aurora Blobs + Grain */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {settings.heroParticles !== false ? <HeroParticleCanvas isDarkBlue={isDark} /> : null}

        <div className="animate-aurora-1 absolute -top-28 -left-24 h-[420px] w-[420px] sm:h-[560px] sm:w-[560px] rounded-full theme-hero-aurora-1 blur-[90px] opacity-80" />
        <div className="animate-aurora-2 absolute top-1/4 -right-24 h-[380px] w-[380px] sm:h-[520px] sm:w-[520px] rounded-full theme-hero-aurora-2 blur-[100px] opacity-80" />

        <div className="noise-overlay absolute inset-0" />

        {/* Huge Outlined LOGA + Light-Blue ML Watermark with Multi-Axis Scroll Parallax */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : { y: watermarkY, x: watermarkX, scale: watermarkScale }
          }
          className="absolute inset-x-0 top-[20%] sm:top-[16%] flex justify-center select-none overflow-hidden will-change-transform"
        >
          <span className="font-display text-[15vw] sm:text-[13vw] lg:text-[11rem] font-extrabold tracking-tighter leading-none whitespace-nowrap">
            <span className="text-outline-blue">{portfolioData.brand.watermark.split(' ')[0]} </span>
            <span style={{ color: '#60A5FA', opacity: 0.3 }}>
              {portfolioData.brand.watermark.split(' ').slice(1).join(' ') || 'ML'}
            </span>
          </span>
        </motion.div>
      </div>

      <motion.div
        style={prefersReduced ? undefined : { scale: heroScale, opacity: heroOpacity }}
        className="relative z-10 mx-auto max-w-6xl w-full px-5 sm:px-8 will-change-transform"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
          {/* Left Column */}
          <motion.div
            data-section-beam="home"
            style={prefersReduced ? undefined : { x: leftColumnX, y: leftColumnY }}
            className="lg:col-span-7 text-center lg:text-left will-change-transform"
          >
            {/* Eyebrow Badge */}
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2.5 rounded-full border border-surface-border bg-surface-glass px-4 py-1.5 shadow-glass backdrop-blur-xl mb-6"
            >
              {settings.features?.availableBadge !== false ? (
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-electric opacity-65" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-electric" />
                </span>
              ) : null}
              <span className="font-mono text-[11px] sm:text-xs font-semibold tracking-wide text-ink-primary">
                {portfolioData.hero.eyebrow}
              </span>
            </motion.div>

            {/* Giant Split-Text Heading */}
            <h1 className="font-display text-[2.6rem] sm:text-6xl lg:text-7xl xl:text-[4.85rem] font-extrabold tracking-tight leading-[1.06] text-ink-primary">
              <SplitText text={nameTokens[0]} mode="chars" inView={false} delay={0.08} stagger={0.03} />
              {' '}
              <SplitText
                text={nameTokens.slice(1).join(' ')}
                mode="chars"
                inView={false}
                delay={0.32}
                stagger={0.04}
                gradient
              />
            </h1>

            {/* Typewriter Rotating Roles */}
            <div className="mt-4 min-h-[2.25rem] flex items-center justify-center lg:justify-start">
              <p className="font-display text-base sm:text-xl lg:text-2xl font-bold text-accent-electric">
                <span>{roleText}</span>
                {!isReduced ? (
                  <span
                    aria-hidden="true"
                    className="ml-1 inline-block h-5 sm:h-6 w-[2.5px] align-middle bg-accent-electric animate-pulse rounded-full"
                  />
                ) : null}
              </p>
            </div>

            {/* Tagline & Short Intro */}
            <motion.p
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: prefersReduced ? 0 : 0.35 }}
              className="mt-4 font-display text-base sm:text-lg font-semibold text-ink-primary"
            >
              {portfolioData.hero.tagline}
            </motion.p>

            <motion.p
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: prefersReduced ? 0 : 0.44 }}
              className="mt-2.5 mx-auto lg:mx-0 max-w-xl text-sm sm:text-base leading-relaxed text-ink-body"
            >
              {portfolioData.hero.intro}
            </motion.p>

            {/* Primary & Outline CTAs */}
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: prefersReduced ? 0 : 0.52 }}
              className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3.5 sm:gap-4"
            >
              <Button
                variant="primary"
                size="lg"
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate?.('contact', e.currentTarget);
                }}
              >
                <span>{portfolioData.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              <Button
                variant="outline"
                size="lg"
                href={portfolioData.brand.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                cursorLabel="View"
                onClick={(e) => {
                  if (onOpenResume) {
                    e.preventDefault();
                    onOpenResume();
                  }
                }}
              >
                <Eye className="h-4 w-4 text-ink-body" aria-hidden="true" />
                <span>{portfolioData.hero.secondaryCta}</span>
                <ArrowUpRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              </Button>
            </motion.div>

            {/* Social Links Row */}
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: prefersReduced ? 0 : 0.6 }}
              className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3"
            >
              <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted mr-1">
                Connect
              </span>
              {portfolioData.hero.socials.map((social) => {
                const Icon = SOCIAL_ICONS[social.icon] || Github;
                return (
                  <MagneticWrap key={social.name} strength={0.25}>
                    <motion.a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.name}
                      title={social.name}
                      data-cursor="interactive"
                      data-cursor-label="Open"
                      whileHover={prefersReduced ? undefined : { y: -3, scale: 1.09 }}
                      whileTap={prefersReduced ? undefined : { scale: 0.9 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-surface-border bg-surface-glass text-ink-primary hover:bg-accent-electric hover:text-white hover:border-accent-electric hover:shadow-blue-glow shadow-sm transition-colors duration-200"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </motion.a>
                  </MagneticWrap>
                );
              })}
            </motion.div>
          </motion.div>

          {/* Right Column: Arch Portrait Cutout with Scroll Fan & Click Sonar + 4 Orbiting Badges */}
          <motion.div
            style={prefersReduced ? undefined : { y: portraitScrollY, scale: portraitScrollScale }}
            className="lg:col-span-5 flex justify-center will-change-transform"
          >
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: prefersReduced ? 0 : 0.25 }}
              style={
                prefersReduced || isTouch
                  ? undefined
                  : { x: parallaxX, y: parallaxY }
              }
              className="relative w-full max-w-[310px] sm:max-w-[370px] lg:max-w-[400px] py-4 px-3 sm:px-6"
            >
              <motion.button
                type="button"
                onClick={triggerPortraitPulse}
                whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                aria-label="Loganathan M portrait — click for aura pulse"
                className="relative flex w-full items-end justify-center aspect-[4/4.4] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-full"
              >
                {/* Soft radial sky-blue aura behind cutout */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-full theme-hero-cutout-aura"
                />

                {/* Expanding Click Sonar Rings */}
                <AnimatePresence>
                  {portraitPulses.map((pulseId) => (
                    <motion.span
                      key={pulseId}
                      aria-hidden="true"
                      initial={{ scale: 0.45, opacity: 0.85 }}
                      animate={{ scale: 1.45, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                      onAnimationComplete={() =>
                        setPortraitPulses((prev) => prev.filter((id) => id !== pulseId))
                      }
                      className="pointer-events-none absolute inset-6 rounded-full border-2 border-[#38BDF8] shadow-[0_0_24px_rgba(37,99,235,0.45)]"
                    />
                  ))}
                </AnimatePresence>

                <img
                  src={portfolioData.brand.cutoutImage}
                  alt={portfolioData.brand.cutoutAlt}
                  loading="eager"
                  className="relative z-10 h-full w-full object-contain object-bottom"
                />
              </motion.button>

              {/* 4 Orbiting Floating Glass Badges with 4-Way Scroll Spread & Click Pop */}
              {portfolioData.hero.orbitBadges.map((badge, idx) => {
                const posClass = ORBIT_POSITIONS[idx] || ORBIT_POSITIONS[0];
                const scrollTransform = badgeScrollTransforms[idx];

                return (
                  <OrbitBadgeItem
                    key={badge.id}
                    badge={badge}
                    idx={idx}
                    posClass={posClass}
                    scrollTransform={scrollTransform}
                    prefersReduced={prefersReduced}
                    onClick={(e) => onNavigate?.('skills', e.currentTarget)}
                  />
                );
              })}
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom Stat Strip */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: prefersReduced ? 0 : 0.65 }}
          className="mt-12 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5"
        >
          {portfolioData.hero.stats.map((stat, idx) => (
            <HeroStatCard
              key={stat.id}
              stat={stat}
              idx={idx}
              isSelected={selectedStat === stat.id}
              prefersReduced={prefersReduced}
              onSelect={() => setSelectedStat((prev) => (prev === stat.id ? null : stat.id))}
            />
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}

function OrbitBadgeItem({
  badge,
  idx,
  posClass,
  scrollTransform,
  prefersReduced,
  onClick,
}) {
  const { ripples, triggerRipple, removeRipple } = useClickRipple();

  return (
    <motion.div
      style={prefersReduced ? undefined : scrollTransform}
      className={`absolute z-20 ${posClass}`}
    >
      <motion.div
        animate={prefersReduced ? undefined : { y: [0, idx % 2 === 0 ? -8 : 8, 0] }}
        transition={{
          duration: 4.4 + idx * 0.45,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: idx * 0.25,
        }}
      >
        <motion.button
          type="button"
          onPointerDown={triggerRipple}
          onClick={onClick}
          aria-label={`${badge.label} — ${badge.detail}. Jump to skills`}
          whileHover={
            prefersReduced
              ? undefined
              : { scale: 1.09, y: -4, transition: { type: 'spring', stiffness: 460, damping: 20 } }
          }
          whileTap={
            prefersReduced
              ? undefined
              : { scale: 0.9, rotate: -3, transition: { type: 'spring', stiffness: 520, damping: 22 } }
          }
          className="glass-card-strong relative overflow-hidden flex items-center gap-2 rounded-2xl px-3 py-2 shadow-glass hover:border-[#2563EB] hover:shadow-blue-glow text-left transition-colors cursor-pointer"
        >
          <RippleLayer
            ripples={ripples}
            onComplete={removeRipple}
            colorClass="bg-[#2563EB]/25"
            ringClass="border-2 border-[#38BDF8]/80"
          />
          <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-xl border theme-icon-tile shadow-sm">
            <TechIcon name={badge.id} className="h-5 w-5" />
          </span>
          <div className="relative z-10">
            <p className="font-display text-xs font-bold text-ink-primary leading-none">
              {badge.label}
            </p>
            <p className="font-mono text-[10px] text-ink-muted mt-0.5 leading-none">
              {badge.detail}
            </p>
          </div>
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

function HeroStatCard({ stat, idx, isSelected, prefersReduced, onSelect }) {
  const { ripples, triggerRipple, removeRipple } = useClickRipple();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay: prefersReduced ? 0 : 0.6 + idx * 0.06 }}
    >
      <motion.button
        type="button"
        onPointerDown={triggerRipple}
        onClick={onSelect}
        whileHover={prefersReduced ? undefined : { y: -4, scale: 1.02 }}
        whileTap={prefersReduced ? undefined : { scale: 0.93 }}
        transition={{ type: 'spring', stiffness: 460, damping: 24 }}
        className={`relative overflow-hidden w-full h-full rounded-[24px] p-4 sm:p-5 text-center sm:text-left transition-all cursor-pointer border ${isSelected
          ? 'glass-card-strong border-[#2563EB] shadow-blue-glow ring-2 ring-[#38BDF8]/40'
          : 'glass-card border-surface-border hover:border-[#2563EB]/60 hover:shadow-glass-hover'
          }`}
      >
        <RippleLayer
          ripples={ripples}
          onComplete={removeRipple}
          colorClass="bg-[#2563EB]/22"
          ringClass="border-2 border-[#38BDF8]/80"
        />
        <p className="relative z-10 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-editorial-gradient">
          {stat.type === 'counter' ? (
            <AnimatedCounter target={stat.value} suffix={stat.suffix} />
          ) : (
            stat.display
          )}
        </p>
        <p className="relative z-10 mt-1 font-mono text-[11px] sm:text-xs font-medium uppercase tracking-wider text-ink-body">
          {stat.label}
        </p>
      </motion.button>
    </motion.div>
  );
}
