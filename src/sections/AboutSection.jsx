import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Code2, Download, Layers, Rocket, Sparkles } from 'lucide-react';
import Button from '../components/Button';
import GlassCard from '../components/GlassCard';
import ProfileCard from '../components/ProfileCard';
import { RippleLayer, useClickRipple } from '../components/RippleLayer';
import SectionTitle from '../components/SectionTitle';
import { usePortfolio } from '../context/PortfolioContext';

const MINI_ICONS = [Code2, Sparkles, Layers, Rocket];

/**
 * About section (#about)
 * Left tilt portrait card with clip-path reveal + floating Loga ML badge;
 * Right editorial bio with blue highlights, 4 Bento mini-cards, and Hire Me / Resume CTAs.
 */
export default function AboutSection({ isDark = false, onNavigate }) {
  const { data: portfolioData } = usePortfolio();
  const sectionRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [activeBentoIdx, setActiveBentoIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const portraitParallaxY = useTransform(scrollYProgress, [0, 1], [52, -46]);
  const portraitRotate = useTransform(scrollYProgress, [0, 0.5, 1], [-2.5, 0, 2]);
  const bioParallaxY = useTransform(scrollYProgress, [0, 1], [80, -28]);
  const bioScale = useTransform(scrollYProgress, [0, 0.45, 1], [0.95, 1, 0.98]);

  return (
    <motion.section
      ref={sectionRef}
      id="about"
      aria-label="About Me"
      className="relative overflow-hidden bg-surface-primary py-20 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <SectionTitle
          sectionId="about"
          eyebrow={portfolioData.about.eyebrow}
          prefix={portfolioData.about.headingPrefix}
          accent={portfolioData.about.headingAccent}
        />

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 items-start gap-8 lg:gap-10">
          {/* Left: Holographic 3D Interactive ProfileCard with Scroll Parallax */}
          <motion.div
            style={prefersReduced ? undefined : { y: portraitParallaxY, rotate: portraitRotate }}
            className="lg:col-span-5 will-change-transform"
          >
            <ProfileCard
              name={portfolioData.brand.name}
              title="Full-Stack Developer & AI · Bangalore"
              handle="book.loganathanm.in"
              handleUrl="https://book.loganathanm.in"
              status="Online"
              contactText="Contact"
              avatarUrl={portfolioData.brand.aboutImage}
              avatarAlt={portfolioData.brand.aboutImageAlt}
              badgeImage={isDark ? portfolioData.brand.logoMarkDark : portfolioData.brand.logoMarkLight}
              badgeText={portfolioData.brand.shortBrand}
              tagText="BCA · DSU"
              holo={0.8}
              glare={0.5}
              tiltStrength={12}
              parallax={8}
              radius={24}
              enableTilt
              intro
              showUserInfo
              enableMobileTilt={false}
              theme={isDark ? 'dark' : 'light'}
              onContactClick={(triggerEl) => onNavigate?.('contact', triggerEl)}
            />
          </motion.div>

          {/* Right: Bio with Scroll Depth + Interactive 4 Bento Mini-Cards */}
          <motion.div
            style={prefersReduced ? undefined : { y: bioParallaxY, scale: bioScale }}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0.35, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.18 }}
            transition={{ duration: 0.55, delay: prefersReduced ? 0 : 0.08 }}
            className="lg:col-span-7 flex flex-col justify-between gap-6 will-change-transform"
          >
            <GlassCard radius="lg" hoverLift={false} className="p-6 sm:p-8">
              <p className="text-base sm:text-[1.08rem] leading-[1.85] text-ink-body">
                {portfolioData.about.bioSegments.map((seg, i) =>
                  seg.highlight ? (
                    <span
                      key={i}
                      className="font-semibold theme-accent-royal bg-surface-ice px-1.5 py-0.5 rounded-md"
                    >
                      {seg.text}
                    </span>
                  ) : (
                    <span key={i}>{seg.text}</span>
                  )
                )}
              </p>
            </GlassCard>

            {/* 4 Interactive Bento Mini-Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {portfolioData.about.miniCards.map((card, idx) => {
                const Icon = MINI_ICONS[idx] || Code2;
                return (
                  <AboutBentoCard
                    key={card.title}
                    card={card}
                    idx={idx}
                    Icon={Icon}
                    isSelected={activeBentoIdx === idx}
                    prefersReduced={prefersReduced}
                    onSelect={() => setActiveBentoIdx(idx)}
                  />
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Button
                variant="primary"
                size="lg"
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate?.('contact', e.currentTarget);
                }}
              >
                <span>{portfolioData.about.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              <Button
                variant="outline"
                size="lg"
                href={portfolioData.brand.resumeUrl}
                download={portfolioData.brand.resumeFilename}
                cursorLabel="Open"
              >
                <Download className="h-4 w-4 text-accent-electric" aria-hidden="true" />
                <span>{portfolioData.about.secondaryCta}</span>
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}

function AboutBentoCard({ card, idx, Icon, isSelected, prefersReduced, onSelect }) {
  const { ripples, triggerRipple, removeRipple } = useClickRipple();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0.35, y: 26, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{
        type: 'spring',
        stiffness: 320,
        damping: 24,
        delay: prefersReduced ? 0 : idx * 0.05,
      }}
    >
      <motion.button
        type="button"
        onPointerDown={triggerRipple}
        onClick={onSelect}
        whileHover={prefersReduced ? undefined : { y: -4, scale: 1.02 }}
        whileTap={prefersReduced ? undefined : { scale: 0.93 }}
        transition={{ type: 'spring', stiffness: 460, damping: 22 }}
        aria-pressed={isSelected}
        className={`relative overflow-hidden w-full h-full rounded-[24px] p-4 sm:p-5 flex items-start gap-3.5 text-left transition-all cursor-pointer border ${isSelected
          ? 'glass-card-strong border-[#2563EB] shadow-blue-glow'
          : 'glass-card border-surface-border hover:border-[#2563EB]/60 hover:shadow-glass-hover'
          }`}
      >
        <RippleLayer
          ripples={ripples}
          onComplete={removeRipple}
          colorClass="bg-[#2563EB]/20"
          ringClass="border-2 border-[#38BDF8]/80"
        />
        {isSelected ? (
          <motion.span
            layoutId="aboutBentoHighlight"
            transition={
              prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 28 }
            }
            className="pointer-events-none absolute inset-0 rounded-[24px] theme-skill-highlight ring-1 ring-[#2563EB]/30 -z-10"
          />
        ) : null}

        <motion.span
          animate={
            !prefersReduced && isSelected ? { rotate: [0, -12, 10, 0], scale: [1, 1.12, 1] } : undefined
          }
          transition={{ duration: 0.45 }}
          className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${isSelected
            ? 'bg-editorial-gradient text-white shadow-blue-glow'
            : 'bg-surface-ice border border-surface-border text-accent-electric'
            }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </motion.span>
        <div className="relative z-10">
          <h3 className="font-display text-sm sm:text-base font-bold text-ink-primary">
            {card.title}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-ink-body">{card.detail}</p>
        </div>
      </motion.button>
    </motion.div>
  );
}
