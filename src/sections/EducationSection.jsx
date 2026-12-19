import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { Calendar, CheckCircle2 } from 'lucide-react';
import FilterTabs from '../components/FilterTabs';
import GlassCard from '../components/GlassCard';
import { RippleLayer, useClickRipple } from '../components/RippleLayer';
import SectionTitle from '../components/SectionTitle';
import Tag from '../components/Tag';
import { usePortfolio } from '../context/PortfolioContext';

/**
 * Education & Experience (#education)
 * Hover.dev-inspired Swap-Column Sticky Scroll Showcase:
 * - On desktop/tablet: sticky editorial period/title/institution display glides
 *   left <-> right opposite whichever milestone row is scrolled into view or hovered.
 * - On mobile: clean stacked cards.
 */
export default function EducationSection() {
  const { data: portfolioData } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeIndex, setActiveIndex] = useState(0);

  const items = portfolioData.education.items;

  const counts = useMemo(
    () => ({
      All: items.length,
      Education: items.filter((i) => i.type === 'Education').length,
      Freelance: items.filter((i) => i.type === 'Freelance').length,
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    const list =
      activeFilter === 'All'
        ? items
        : items.filter((item) => item.type === activeFilter);

    return list.map((item, idx) => ({
      ...item,
      contentPosition: idx % 2 === 0 ? 'r' : 'l',
    }));
  }, [activeFilter, items]);

  useEffect(() => {
    setActiveIndex(0);
  }, [activeFilter]);

  const safeIndex = Math.min(activeIndex, Math.max(filteredItems.length - 1, 0));
  const featureInView = filteredItems[safeIndex] ?? filteredItems[0];

  return (
    <section
      id="education"
      aria-label="Experience and Education"
      className="relative overflow-x-clip bg-surface-primary py-20 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <SectionTitle
            sectionId="education"
            eyebrow={portfolioData.education.eyebrow}
            prefix={portfolioData.education.headingPrefix}
            accent={portfolioData.education.headingAccent}
          />

          <FilterTabs
            tabs={portfolioData.education.filters}
            activeTab={activeFilter}
            onChange={setActiveFilter}
            counts={counts}
            layoutId="educationFilterPill"
            ariaLabel="Filter experience and education timeline"
          />
        </div>

        {/* Swap-Column Sticky Display + Scrolling Milestone Cards */}
        {featureInView ? (
          <div className="relative mt-12">
            {/* Desktop Sticky Swapping Editorial Display */}
            <SlidingFeatureDisplay
              featureInView={featureInView}
              prefersReduced={prefersReduced}
            />

            {/* Pull scrolling milestone rows aligned to initial sticky height */}
            <div aria-hidden="true" className="hidden md:block -mt-[360px]" />

            <div className="space-y-6 md:space-y-0">
              {filteredItems.map((item, idx) => (
                <MilestoneSwapRow
                  key={item.id}
                  item={item}
                  idx={idx}
                  isActive={safeIndex === idx}
                  prefersReduced={prefersReduced}
                  onActivate={setActiveIndex}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function SlidingFeatureDisplay({ featureInView, prefersReduced }) {
  const isRight = featureInView?.contentPosition === 'r';

  return (
    <div
      style={{ justifyContent: 'flex-start' }}
      className="pointer-events-none sticky top-28 z-10 hidden md:flex h-[360px] w-full items-center"
    >
      <motion.div
        initial={false}
        animate={{ x: isRight ? '100%' : '0%' }}
        transition={
          prefersReduced
            ? { duration: 0 }
            : { type: 'spring', stiffness: 220, damping: 26, mass: 0.9 }
        }
        className={`w-1/2 flex flex-col justify-center select-none ${
          isRight ? 'pl-8 lg:pl-12 items-start text-left' : 'pr-8 lg:pr-12 items-end text-right'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={featureInView.id}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-md"
          >
            <p className="font-year font-black text-[2.9rem] lg:text-[4rem] tracking-[-0.03em] leading-none whitespace-nowrap text-year-fade">
              {featureInView.period}
            </p>
            <h4 className="mt-4 font-display text-xl lg:text-2xl font-extrabold text-ink-primary leading-snug">
              {featureInView.title}
            </h4>
            <p className="mt-1.5 text-sm lg:text-base font-bold text-accent-royal">
              {featureInView.institution}
            </p>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function MilestoneSwapRow({ item, idx, isActive, prefersReduced, onActivate }) {
  const rowRef = useRef(null);
  const inView = useInView(rowRef, { margin: '-32% 0px -38% 0px' });
  const { ripples, triggerRipple, removeRipple } = useClickRipple();

  const isVisualRight = item.contentPosition === 'r';

  useEffect(() => {
    if (inView) {
      onActivate(idx);
    }
  }, [inView, idx, onActivate]);

  return (
    <div
      ref={rowRef}
      className="relative grid grid-cols-1 md:grid-cols-2 items-center gap-6 md:min-h-[380px]"
    >
      <div
        className={
          isVisualRight
            ? 'md:col-start-1 md:pr-4 lg:pr-8'
            : 'md:col-start-2 md:pl-4 lg:pl-8'
        }
      >
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0.25, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          onMouseEnter={() => onActivate(idx)}
          onPointerDown={(e) => {
            triggerRipple(e);
            onActivate(idx);
          }}
          whileTap={prefersReduced ? undefined : { scale: 0.98 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={`cursor-pointer rounded-[24px] transition-opacity duration-300 ${
            isActive ? 'opacity-100' : 'opacity-100 md:opacity-65 hover:opacity-100'
          }`}
        >
          <GlassCard
            hoverLift={false}
            className={`relative overflow-hidden p-6 sm:p-7 transition-all duration-300 ${
              isActive
                ? 'border-[#2563EB] shadow-blue-glow ring-1 ring-[#38BDF8]/40'
                : ''
            }`}
          >
            <RippleLayer
              ripples={ripples}
              onComplete={removeRipple}
              colorClass="bg-[#2563EB]/20"
              ringClass="border-2 border-[#38BDF8]/80"
            />
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface-ice px-3 py-1 font-mono text-xs font-semibold text-accent-electric">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {item.period}
              </span>
              <Tag variant="white">{item.type}</Tag>
            </div>

            <h3 className="relative z-10 font-display text-lg sm:text-xl font-bold text-ink-primary leading-snug">
              {item.title}
            </h3>
            <p className="relative z-10 mt-1 text-sm font-semibold text-accent-royal">
              {item.institution}
            </p>

            <p className="relative z-10 mt-2.5 text-sm leading-relaxed text-ink-body">
              {item.description}
            </p>

            {item.highlights && item.highlights.length > 0 ? (
              <ul className="relative z-10 mt-4 space-y-2 border-t border-surface-border pt-3.5">
                {item.highlights.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2 text-xs sm:text-sm text-ink-body"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-accent-electric mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="relative z-10 mt-4 flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <Tag key={tag} variant="ice">
                  {tag}
                </Tag>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}
