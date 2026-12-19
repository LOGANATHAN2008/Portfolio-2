import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { MessageSquareQuote, Quote, Sparkles } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import LiquidDrag from '../components/LiquidDrag';
import SectionTitle from '../components/SectionTitle';
import ShowreelShowcase from '../components/ShowreelShowcase';
import { usePortfolio } from '../context/PortfolioContext';

/**
 * Studio Reel & Client Voices (#reviews):
 * - Left: Featured Motion Showcase (interactive cinema reel, timeline scrub, Theater mode)
 * - Right: WebGL LiquidDrag interactive client testimonial carousel with liquid refraction
 * - Scroll-linked parallax depth, ambient aurora bridge, and synchronized 3D split entrance
 */
export default function ReviewsSection({ isDark = false }) {
  const { data: portfolioData, settings } = usePortfolio();
  const sectionRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const reviews = portfolioData.reviews.items;
  const showVideo = settings.sections?.showreel !== false && Boolean(portfolioData.projects.showreel?.src);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const quoteParallaxY = useTransform(scrollYProgress, [0, 1], [-55, 65]);
  const quoteRotate = useTransform(scrollYProgress, [0, 1], [-12, 12]);
  const stageY = useTransform(scrollYProgress, [0, 0.5, 1], [32, 0, -18]);
  const stageScale = useTransform(scrollYProgress, [0, 0.45, 1], [0.96, 1, 0.98]);

  const activeReview = reviews[activeIndex] || reviews[0];
  const slideNumber = String(activeIndex + 1).padStart(2, '0');
  const totalSlides = String(reviews.length).padStart(2, '0');

  return (
    <section
      ref={sectionRef}
      id="reviews"
      aria-label="Motion Showcase and Client Reviews"
      className="relative overflow-hidden bg-surface-primary py-20 sm:py-28"
    >
      {/* Parallax Giant Quote Mark */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: quoteParallaxY, rotate: quoteRotate }}
        className="pointer-events-none absolute top-14 right-6 sm:right-20 opacity-[0.07] text-accent-electric"
      >
        <Quote className="h-44 w-44 sm:h-64 sm:w-64" />
      </motion.div>

      {/* Breathing Dual-Column Aurora Ambient Bridge */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : { opacity: [0.45, 0.8, 0.45], scale: [0.98, 1.03, 0.98] }
        }
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[min(92vw,1040px)] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(47,107,255,0.12),rgba(56,189,248,0.06)_48%,transparent_75%)] blur-3xl dark:bg-[radial-gradient(ellipse_at_center,rgba(47,107,255,0.22),rgba(56,189,248,0.1)_48%,transparent_75%)]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <SectionTitle
          sectionId="reviews"
          eyebrow={portfolioData.reviews.eyebrow}
          prefix={portfolioData.reviews.headingPrefix}
          accent={portfolioData.reviews.headingAccent}
          description={portfolioData.reviews.description}
          align="center"
        />

        {/* Split Showcase: Left = Motion Video Reel (when enabled), Right = Client Voices */}
        <motion.div
          style={prefersReduced ? undefined : { y: stageY, scale: stageScale }}
          className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-stretch will-change-transform"
        >
          {/* Left Column: Studio Visual Reel */}
          {showVideo ? (
            <div className="lg:col-span-6 flex">
              <ShowreelShowcase
                showreel={portfolioData.projects.showreel}
                prefersReduced={prefersReduced}
                embedded
              />
            </div>
          ) : null}

          {/* Right Column: Interactive WebGL Client Voices */}
          <div
            style={{ perspective: 1200 }}
            className={`relative flex ${showVideo ? 'lg:col-span-6' : 'lg:col-span-8 lg:col-start-3'}`}
          >
            {/* Soft Ambient Aurora Glow Behind Client Voices */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-5 -inset-y-4 -z-10 rounded-[44px] bg-[radial-gradient(ellipse_at_50%_45%,rgba(56,189,248,0.14),rgba(47,107,255,0.08)_48%,transparent_76%)] blur-2xl dark:bg-[radial-gradient(ellipse_at_50%_45%,rgba(56,189,248,0.24),rgba(47,107,255,0.14)_48%,transparent_76%)]"
            />

            <motion.div
              initial={
                prefersReduced
                  ? { opacity: 1 }
                  : { opacity: 0, x: 32, rotateY: -5, scale: 0.96 }
              }
              whileInView={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.72, delay: prefersReduced ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="w-full h-full will-change-transform"
            >
              <GlassCard
                radius="lg"
                hoverLift={false}
                strong
                className="relative overflow-hidden p-3.5 sm:p-5 h-full flex flex-col justify-between shadow-[0_24px_70px_-18px_rgba(29,78,216,0.22)] dark:shadow-[0_28px_80px_-16px_rgba(0,0,0,0.65)]"
              >
                {/* Matching Studio Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-1.5 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[#BFDBFE]/90 bg-[#EFF6FF] px-2.5 dark:border-[#2F6BFF]/40 dark:bg-[#1D4ED8]/20">
                      <span className="relative flex h-2 w-2" aria-hidden="true">
                        {!prefersReduced ? (
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2563EB] dark:bg-[#60A5FA] opacity-65" />
                        ) : null}
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2563EB] dark:bg-[#60A5FA]" />
                      </span>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#93C5FD]">
                        Verified
                      </span>
                    </span>

                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-ink-primary">
                      <MessageSquareQuote
                        className="h-3.5 w-3.5 text-accent-electric"
                        aria-hidden="true"
                      />
                      <span>Client Voices</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-surface-border bg-surface-snow px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                      <Sparkles className="h-3 w-3 text-accent-electric" aria-hidden="true" />
                      <span>Liquid Drag</span>
                    </span>

                    <div className="inline-flex items-center rounded-full border theme-pill-soft px-3 py-1 font-mono text-[11px] font-semibold tracking-wide tabular-nums overflow-hidden">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={slideNumber}
                          initial={prefersReduced ? { opacity: 1 } : { y: 8, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={prefersReduced ? { opacity: 0 } : { y: -8, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          {slideNumber}
                        </motion.span>
                      </AnimatePresence>
                      <span className="mx-1 opacity-55">/</span>
                      <span>{totalSlides}</span>
                    </div>
                  </div>
                </div>

                {/* LiquidDrag WebGL Carousel */}
                <div className="flex-1 flex flex-col justify-center">
                  <LiquidDrag
                    items={reviews}
                    isDark={isDark}
                    initialIndex={0}
                    duration={0.85}
                    dragSensitivity={1}
                    distortion={1}
                    dispersion={1}
                    shine={1}
                    maxDpr={2}
                    draggable
                    keyboard
                    showArrows
                    loop
                    autoPlayMs={5400}
                    onIndexChange={setActiveIndex}
                    className="w-full"
                    stageClassName="h-[345px] sm:h-[310px]"
                  />
                </div>

                {/* Subtle Active Launch Strip */}
                {activeReview?.project ? (
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-surface-border/70 px-1.5 pt-3 text-xs">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                      Delivered Launch
                    </span>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={activeReview.id}
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                        transition={{ duration: 0.22 }}
                        className="font-display font-semibold text-accent-electric truncate"
                      >
                        {activeReview.project}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                ) : null}
              </GlassCard>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
