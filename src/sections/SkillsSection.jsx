import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, Gauge } from 'lucide-react';
import FilterTabs from '../components/FilterTabs';
import GlassCard from '../components/GlassCard';
import MarqueeBand from '../components/MarqueeBand';
import { RippleLayer, useClickRipple } from '../components/RippleLayer';
import SectionTitle from '../components/SectionTitle';
import Tag from '../components/Tag';
import TechIcon from '../components/TechIcon';
import { usePortfolio } from '../context/PortfolioContext';

const VISIBLE_SKILL_COUNT = 6;

/**
 * Technical Skills (#skills)
 * - Two-row infinite marquee moving in opposite directions (reverses on scroll, pauses on hover)
 * - Category filter tabs (All · Frontend · Backend & DB · AI / Tools · Creative)
 * - Collapsible Bento grid with stacked "Showcase More Skills" pill
 * - Interactive Stack Inspector panel showing selected skill icon, usage description & proficiency ring
 */
export default function SkillsSection() {
  const { data: portfolioData } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const skills = portfolioData.skills.items;
  const categories = portfolioData.skills.categories;

  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedSkillState, setSelectedSkill] = useState(skills[3] || skills[0]); // Default: React
  const [showAllSkills, setShowAllSkills] = useState(false);

  const selectedSkill =
    skills.find((s) => s.name === selectedSkillState?.name) || skills[0];

  const counts = useMemo(() => {
    const map = { All: skills.length };
    categories.forEach((cat) => {
      if (cat !== 'All') {
        map[cat] = skills.filter((s) => s.category === cat).length;
      }
    });
    return map;
  }, [skills, categories]);

  const filteredSkills = useMemo(() => {
    if (activeCategory === 'All') return skills;
    return skills.filter((s) => s.category === activeCategory);
  }, [activeCategory, skills]);

  const hasMoreSkills = filteredSkills.length > VISIBLE_SKILL_COUNT;
  const visibleSkills =
    !hasMoreSkills || showAllSkills
      ? filteredSkills
      : filteredSkills.slice(0, VISIBLE_SKILL_COUNT);
  const hiddenSkills = hasMoreSkills ? filteredSkills.slice(VISIBLE_SKILL_COUNT) : [];

  const firstRow = skills.slice(0, 7);
  const secondRow = skills.slice(7);

  return (
    <section
      id="skills"
      aria-label="Technical Skills"
      className="relative overflow-hidden bg-surface-primary py-20 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <SectionTitle
            sectionId="skills"
            eyebrow={portfolioData.skills.eyebrow}
            prefix={portfolioData.skills.headingPrefix}
            accent={portfolioData.skills.headingAccent}
          />

          <FilterTabs
            tabs={categories}
            activeTab={activeCategory}
            onChange={(cat) => {
              setActiveCategory(cat);
              setShowAllSkills(false);
              const firstMatch =
                cat === 'All' ? skills[0] : skills.find((s) => s.category === cat);
              if (firstMatch) setSelectedSkill(firstMatch);
            }}
            counts={counts}
            layoutId="skillsFilterPill"
            ariaLabel="Filter technical skills by category"
          />
        </div>
      </div>

      {/* Two-Row Opposite Infinite Marquee */}
      <div className="mt-10 space-y-3.5 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <MarqueeBand baseVelocity={-2.8} pauseOnHover reverseOnScroll>
          {firstRow.map((skill) => (
            <button
              key={`row1-${skill.name}`}
              type="button"
              onClick={() => setSelectedSkill(skill)}
              onMouseEnter={() => setSelectedSkill(skill)}
              data-cursor="interactive"
              className="glass-card inline-flex items-center gap-2.5 rounded-full pl-2.5 pr-4 py-2 text-sm font-semibold text-ink-primary hover:border-accent-electric transition-colors shrink-0"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border theme-icon-tile shadow-sm">
                <TechIcon name={skill.name} className="h-4 w-4" />
              </span>
              <span>{skill.name}</span>
            </button>
          ))}
        </MarqueeBand>

        <MarqueeBand baseVelocity={2.8} pauseOnHover reverseOnScroll>
          {secondRow.map((skill) => (
            <button
              key={`row2-${skill.name}`}
              type="button"
              onClick={() => setSelectedSkill(skill)}
              onMouseEnter={() => setSelectedSkill(skill)}
              data-cursor="interactive"
              className="glass-card inline-flex items-center gap-2.5 rounded-full pl-2.5 pr-4 py-2 text-sm font-semibold text-ink-primary hover:border-accent-electric transition-colors shrink-0"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border theme-icon-tile shadow-sm">
                <TechIcon name={skill.name} className="h-4 w-4" />
              </span>
              <span>{skill.name}</span>
            </button>
          ))}
        </MarqueeBand>
      </div>

      {/* Interactive Skills Grid + Stack Inspector Panel */}
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Selectable Skills Grid + Overlapping Icon Showcase Pill */}
          <div className="lg:col-span-7">
            <motion.div
              key={activeCategory}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-2 sm:grid-cols-3 gap-3.5"
            >
              {visibleSkills.map((skill, idx) => {
                const isSelected = selectedSkill?.name === skill.name;

                return (
                  <SkillTile
                    key={skill.name}
                    skill={skill}
                    idx={idx}
                    isExtra={idx >= VISIBLE_SKILL_COUNT}
                    isSelected={isSelected}
                    prefersReduced={prefersReduced}
                    onSelect={() => setSelectedSkill(skill)}
                  />
                );
              })}
            </motion.div>

            {hasMoreSkills ? (
              <div className="mt-7 flex justify-center">
                <ShowcaseMoreSkillsPill
                  expanded={showAllSkills}
                  hiddenSkills={hiddenSkills}
                  prefersReduced={prefersReduced}
                  onToggle={() => setShowAllSkills((prev) => !prev)}
                />
              </div>
            ) : null}
          </div>

          {/* Right: Animated Stack Inspector Panel (hidden on mobile < 768px) */}
          <div className="hidden md:block lg:col-span-5 lg:sticky lg:top-24">
            <GlassCard radius="lg" hoverLift={false} strong className="p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-surface-border">
                <div className="flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-accent-electric" aria-hidden="true" />
                  <span className="font-mono text-xs font-semibold uppercase tracking-widest text-accent-electric">
                    Stack Inspector
                  </span>
                </div>
                <span className="font-mono text-[11px] text-ink-muted">Hover or select</span>
              </div>

              <AnimatePresence mode="wait">
                {selectedSkill ? (
                  <motion.div
                    key={selectedSkill.name}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-6"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <motion.span
                          initial={prefersReduced ? false : { scale: 0.7, rotate: -18 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 theme-icon-tile-active shadow-[0_12px_28px_-8px_rgba(37,99,235,0.28)]"
                        >
                          <TechIcon name={selectedSkill.name} className="h-8 w-8" />
                        </motion.span>
                        <div>
                          <Tag variant="ice">{selectedSkill.category}</Tag>
                          <h3 className="mt-2 font-display text-2xl font-bold text-ink-primary">
                            {selectedSkill.name}
                          </h3>
                        </div>
                      </div>

                      {/* Circular SVG Proficiency Ring */}
                      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                        <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90" aria-hidden="true">
                          <circle
                            cx="24"
                            cy="24"
                            r="19"
                            fill="none"
                            strokeWidth="4"
                            className="theme-ring-track"
                          />
                          <motion.circle
                            key={`dial-${selectedSkill.name}`}
                            cx="24"
                            cy="24"
                            r="19"
                            fill="none"
                            strokeWidth="4"
                            strokeLinecap="round"
                            className="theme-ring-fill"
                            initial={{ pathLength: prefersReduced ? selectedSkill.proficiency / 100 : 0 }}
                            animate={{ pathLength: selectedSkill.proficiency / 100 }}
                            transition={{
                              duration: prefersReduced ? 0 : 0.7,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          />
                        </svg>
                        <span className="absolute font-accent text-[11px] font-bold theme-accent-royal tabular-nums">
                          {selectedSkill.proficiency}%
                        </span>
                      </div>
                    </div>

                    <p className="mt-5 text-sm sm:text-base leading-relaxed text-ink-body">
                      {selectedSkill.usage}
                    </p>

                    {/* Animated Proficiency Meter */}
                    <div className="mt-7 rounded-2xl border border-surface-border bg-surface-snow p-4">
                      <div className="flex items-center justify-between text-xs font-accent mb-2.5">
                        <span className="uppercase tracking-wider text-ink-muted">
                          Proficiency Index
                        </span>
                        <span className="font-bold text-[#2563EB] tabular-nums">
                          {selectedSkill.proficiency}%
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-ice">
                        <motion.div
                          key={`bar-${selectedSkill.name}`}
                          initial={{ scaleX: prefersReduced ? selectedSkill.proficiency / 100 : 0 }}
                          animate={{ scaleX: selectedSkill.proficiency / 100 }}
                          transition={{
                            duration: prefersReduced ? 0 : 0.65,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="h-full w-full origin-left rounded-full bg-editorial-gradient"
                        />
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </GlassCard>
          </div>
        </div>
      </div>
    </section>
  );
}

function SkillTile({ skill, idx, isExtra, isSelected, prefersReduced, onSelect }) {
  const { ripples, triggerRipple, removeRipple } = useClickRipple();

  return (
    <motion.button
      type="button"
      onPointerDown={triggerRipple}
      onClick={onSelect}
      onMouseEnter={onSelect}
      initial={
        prefersReduced || !isExtra ? false : { opacity: 0, scale: 0.94, y: 12 }
      }
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={prefersReduced ? undefined : { y: -3 }}
      whileTap={prefersReduced ? undefined : { scale: 0.94 }}
      transition={{
        duration: 0.28,
        delay: prefersReduced || !isExtra ? 0 : Math.min((idx - VISIBLE_SKILL_COUNT) * 0.04, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      data-cursor="interactive"
      aria-pressed={isSelected}
      className={`group relative overflow-hidden text-left rounded-card p-4 transition-colors duration-200 border ${
        isSelected
          ? 'glass-card-strong border-[#2563EB] shadow-glass-hover'
          : 'glass-card hover:border-accent-electric/60'
      }`}
    >
      <RippleLayer ripples={ripples} onComplete={removeRipple} colorClass="bg-[#2563EB]/15" />

      {isSelected ? (
        <motion.span
          layoutId="activeSkillHighlight"
          transition={
            prefersReduced
              ? { duration: 0 }
              : { type: 'spring', stiffness: 420, damping: 28 }
          }
          className="pointer-events-none absolute inset-0 rounded-card ring-2 ring-[#2563EB]/30 theme-skill-highlight -z-10"
        />
      ) : null}

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all ${
            isSelected
              ? 'theme-icon-tile-active shadow-[0_8px_20px_-6px_rgba(37,99,235,0.35)] scale-105'
              : 'theme-icon-tile shadow-sm group-hover:border-[#60A5FA] group-hover:scale-105'
          }`}
        >
          <TechIcon name={skill.name} className="h-6 w-6" />
        </span>
        <span className="font-accent text-[11px] font-bold theme-accent-bright tabular-nums">
          {skill.proficiency}%
        </span>
      </div>

      <h3 className="relative z-10 mt-3 font-display text-sm sm:text-base font-bold text-ink-primary truncate">
        {skill.name}
      </h3>
      <p className="relative z-10 font-mono text-[10px] uppercase tracking-wider text-ink-muted mt-0.5 truncate">
        {skill.category}
      </p>
    </motion.button>
  );
}

function ShowcaseMoreSkillsPill({ expanded, hiddenSkills, prefersReduced, onToggle }) {
  const { ripples, triggerRipple, removeRipple } = useClickRipple();
  const previewSkills = hiddenSkills.slice(0, 5);

  return (
    <motion.button
      type="button"
      onPointerDown={triggerRipple}
      onClick={onToggle}
      aria-expanded={expanded}
      whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
      whileTap={prefersReduced ? undefined : { scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 460, damping: 24 }}
      data-cursor="interactive"
      className="group relative overflow-hidden inline-flex items-center gap-3.5 rounded-full border theme-showcase-pill pl-2.5 pr-5 py-2 shadow-[0_12px_30px_-10px_rgba(37,99,235,0.22)] hover:border-[#2563EB] hover:shadow-[0_16px_38px_-10px_rgba(37,99,235,0.34)] transition-all cursor-pointer backdrop-blur-md"
    >
      <RippleLayer
        ripples={ripples}
        onComplete={removeRipple}
        colorClass="bg-[#2563EB]/20"
        ringClass="border-2 border-[#38BDF8]/80"
      />

      {/* Overlapping Circular Tech Badge Stack */}
      <span
        aria-hidden="true"
        className="relative z-10 flex items-center -space-x-2.5 group-hover:-space-x-1 transition-all duration-300"
      >
        {previewSkills.map((skill, idx) => (
          <span
            key={skill.name}
            style={{ zIndex: previewSkills.length - idx }}
            className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 theme-stack-ring shadow-[0_3px_10px_-2px_rgba(37,99,235,0.25)] transition-transform duration-300 group-hover:scale-105"
          >
            <TechIcon name={skill.name} className="h-4 w-4" />
          </span>
        ))}
      </span>

      <span className="relative z-10 font-display text-xs sm:text-sm font-bold tracking-tight">
        {expanded ? 'Show Fewer Skills' : `Showcase More Skills (+${hiddenSkills.length})`}
      </span>

      <motion.span
        aria-hidden="true"
        animate={{ rotate: expanded ? 180 : 0 }}
        transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full border theme-pill-soft"
      >
        <ChevronDown className="h-4 w-4" />
      </motion.span>
    </motion.button>
  );
}
