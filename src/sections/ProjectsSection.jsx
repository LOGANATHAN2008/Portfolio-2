import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
} from 'lucide-react';
import Button from '../components/Button';
import FilterTabs from '../components/FilterTabs';
import GlassCard from '../components/GlassCard';
import LiveGithubRepos from '../components/LiveGithubRepos';
import Modal from '../components/Modal';
import RevealImage from '../components/RevealImage';
import { RippleLayer, useClickRipple } from '../components/RippleLayer';
import SectionTitle from '../components/SectionTitle';
import Tag from '../components/Tag';
import TiltCard from '../components/TiltCard';
import { usePortfolio } from '../context/PortfolioContext';

/**
 * Selected Work / Projects (#projects)
 * - Filter tabs (All · Web Apps · AI · Tools)
 * - Desktop horizontal draggable carousel with progress bar & "Drag" cursor
 * - Responsive card grid on mobile
 * - Shared full-screen project details modal with features, tech stack & live link
 * - Highlighted freelance strip below
 */
export default function ProjectsSection() {
  const { data: portfolioData, settings } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  const carouselRef = useRef(null);
  const progressBarRef = useRef(null);
  const floatScrollRef = useRef(0);
  const scrollBoostRef = useRef(0);
  const dragState = useRef({ isDragging: false, startX: 0, scrollLeft: 0, moved: false });

  const allProjects = portfolioData.projects.items;
  const filters = portfolioData.projects.filters;

  const counts = useMemo(() => {
    const map = { All: allProjects.length };
    filters.forEach((cat) => {
      if (cat !== 'All') {
        map[cat] = allProjects.filter((p) => p.categories.includes(cat)).length;
      }
    });
    return map;
  }, [allProjects, filters]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return allProjects;
    return allProjects.filter((p) => p.categories.includes(activeFilter));
  }, [activeFilter, allProjects]);

  const isInfiniteLoop = filteredProjects.length >= 3 && !prefersReduced;

  const displayProjects = useMemo(() => {
    const primary = filteredProjects.map((p) => ({ ...p, _key: p.id, _dup: false }));
    if (!isInfiniteLoop) return primary;
    const secondary = filteredProjects.map((p) => ({ ...p, _key: `dup-${p.id}`, _dup: true }));
    return [...primary, ...secondary];
  }, [filteredProjects, isInfiniteLoop]);

  const syncProgressBar = () => {
    const el = carouselRef.current;
    const bar = progressBarRef.current;
    if (!el || !bar) return;

    if (isInfiniteLoop) {
      const half = el.scrollWidth / 2;
      if (half <= 0) {
        bar.style.transform = 'scaleX(1)';
        return;
      }
      const ratio = (el.scrollLeft % half) / half;
      const scale = Math.max(0.1, Math.min(1, ratio));
      bar.style.transform = `scaleX(${scale})`;
    } else {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) {
        bar.style.transform = 'scaleX(1)';
        return;
      }
      const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
      const scale = Math.max(0.12, ratio);
      bar.style.transform = `scaleX(${scale})`;
    }
  };

  useEffect(() => {
    if (carouselRef.current) {
      floatScrollRef.current = 0;
      carouselRef.current.scrollLeft = 0;
      syncProgressBar();
    }
  }, [activeFilter, isInfiniteLoop]);

  useEffect(() => {
    syncProgressBar();
    window.addEventListener('resize', syncProgressBar, { passive: true });
    return () => window.removeEventListener('resize', syncProgressBar);
  }, [isInfiniteLoop]);

  // Kinetic scroll-velocity boost + silky continuous 60fps RAF glide
  useEffect(() => {
    if (prefersReduced) return;
    let prevScrollY = window.scrollY;
    const onScroll = () => {
      const delta = window.scrollY - prevScrollY;
      prevScrollY = window.scrollY;
      scrollBoostRef.current = Math.max(-340, Math.min(340, scrollBoostRef.current + delta * 2.6));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced || isPaused || Boolean(selectedProject)) return;

    let rafId;
    let lastTime = performance.now();

    const el = carouselRef.current;
    if (el) {
      floatScrollRef.current = el.scrollLeft;
    }

    const tick = (now) => {
      const node = carouselRef.current;
      if (node && !dragState.current.isDragging) {
        const dt = Math.min(now - lastTime, 50) / 1000;
        const baseSpeed = 56;
        const boost = scrollBoostRef.current;
        scrollBoostRef.current *= Math.pow(0.06, dt);
        if (Math.abs(scrollBoostRef.current) < 0.5) scrollBoostRef.current = 0;

        floatScrollRef.current += (baseSpeed + boost) * dt;

        if (isInfiniteLoop) {
          const half = node.scrollWidth / 2;
          if (half > 0) {
            if (floatScrollRef.current >= half) {
              floatScrollRef.current -= half;
            } else if (floatScrollRef.current < 0) {
              floatScrollRef.current += half;
            }
          }
        } else {
          const maxScroll = node.scrollWidth - node.clientWidth;
          if (maxScroll > 0) {
            if (floatScrollRef.current >= maxScroll) {
              floatScrollRef.current = 0;
            } else if (floatScrollRef.current < 0) {
              floatScrollRef.current = 0;
            }
          }
        }

        node.scrollLeft = floatScrollRef.current;
        syncProgressBar();
      }
      lastTime = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced, isPaused, selectedProject, isInfiniteLoop]);

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (el && (isPaused || dragState.current.isDragging)) {
      floatScrollRef.current = el.scrollLeft;
    }
    syncProgressBar();
  };

  const handlePointerDown = (e) => {
    const el = carouselRef.current;
    if (!el) return;
    setIsPaused(true);
    dragState.current = {
      isDragging: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    const el = carouselRef.current;
    if (!dragState.current.isDragging || !el) return;
    const x = e.pageX - el.offsetLeft;
    const delta = x - dragState.current.startX;
    if (Math.abs(delta) > 6) {
      dragState.current.moved = true;
    }
    const nextScroll = dragState.current.scrollLeft - delta * 1.25;
    el.scrollLeft = nextScroll;
    floatScrollRef.current = el.scrollLeft;
  };

  const handlePointerUp = () => {
    dragState.current.isDragging = false;
  };

  const scrollByCard = (direction) => {
    const el = carouselRef.current;
    if (!el) return;
    const cardEl = el.firstElementChild;
    const step = cardEl ? cardEl.getBoundingClientRect().width + 24 : 380;

    if (isInfiniteLoop) {
      const half = el.scrollWidth / 2;
      if (direction < 0 && el.scrollLeft < step) {
        el.scrollLeft = el.scrollLeft + half;
        floatScrollRef.current = el.scrollLeft;
      }
    }

    el.scrollBy({
      left: direction * step,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const openProjectModal = (project) => {
    if (dragState.current.moved) {
      dragState.current.moved = false;
      return;
    }
    setSelectedProject(project);
  };

  return (
    <section
      id="projects"
      aria-label="Selected Projects"
      className="relative overflow-hidden bg-surface-primary py-20 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <SectionTitle
            sectionId="projects"
            eyebrow={portfolioData.projects.eyebrow}
            prefix={portfolioData.projects.headingPrefix}
            accent={portfolioData.projects.headingAccent}
          />

          <FilterTabs
            tabs={filters}
            activeTab={activeFilter}
            onChange={setActiveFilter}
            counts={counts}
            layoutId="projectsFilterPill"
            ariaLabel="Filter portfolio projects"
          />
        </div>

        {/* Carousel Controls */}
        <div className="flex items-center justify-end gap-4 mt-8">
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              onClick={() => scrollByCard(-1)}
              whileHover={prefersReduced ? undefined : { scale: 1.08 }}
              whileTap={prefersReduced ? undefined : { scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22 }}
              aria-label="Scroll projects left"
              data-cursor="interactive"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-surface-border bg-surface-glass text-ink-primary hover:bg-[#2F6BFF] hover:text-white hover:border-[#2F6BFF] hover:shadow-blue-glow transition-colors"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </motion.button>
            <motion.button
              type="button"
              onClick={() => scrollByCard(1)}
              whileHover={prefersReduced ? undefined : { scale: 1.08 }}
              whileTap={prefersReduced ? undefined : { scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22 }}
              aria-label="Scroll projects right"
              data-cursor="interactive"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-surface-border bg-surface-glass text-ink-primary hover:bg-[#2F6BFF] hover:text-white hover:border-[#2F6BFF] hover:shadow-blue-glow transition-colors"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </motion.button>
          </div>
        </div>

        {/* Continuous Smooth Auto-Moving & Draggable Carousel */}
        <div
          className="mt-5"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            dragState.current.isDragging = false;
            setIsPaused(false);
          }}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setTimeout(() => setIsPaused(false), 2600)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
        >
          <div
            ref={carouselRef}
            onScroll={handleCarouselScroll}
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            data-cursor-label="Drag"
            className="relative flex gap-6 overflow-x-auto pb-4 pt-2 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {displayProjects.map((project) => (
              <div
                key={project._key}
                aria-hidden={project._dup ? 'true' : undefined}
                className="w-[84vw] max-w-[336px] sm:w-[360px] sm:max-w-none lg:w-[400px] shrink-0"
              >
                <ProjectCard
                  project={project}
                  onInspect={() => openProjectModal(project)}
                />
              </div>
            ))}
          </div>

          {/* Horizontal Carousel Progress Bar */}
          <div className="mt-4 flex items-center gap-4">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-ice">
              <div
                ref={progressBarRef}
                style={{ width: '100%', transform: 'scaleX(0.12)' }}
                className="h-full origin-left rounded-full bg-[#1D4ED8] bg-gradient-to-r from-[#0A1B4D] via-[#1D4ED8] to-[#2F6BFF] shadow-[0_0_10px_rgba(37,99,235,0.45)]"
              />
            </div>
            <span className="font-accent text-xs font-medium text-ink-muted tabular-nums">
              {filteredProjects.length} Projects
            </span>
          </div>
        </div>

        {/* GitHub Repositories & Profile Action Row + Live GitHub Repos Drawer */}
        {settings.sections?.githubRepos !== false ? (
          <LiveGithubRepos
            cta={portfolioData.projects.githubCta}
            prefersReduced={prefersReduced}
          />
        ) : null}
      </div>

      {/* Full-Screen Animated Project Modal */}
      <Modal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title}
        maxWidth="max-w-3xl"
      >
        {selectedProject ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2.5 pr-10">
              <span className="inline-flex items-center rounded-full border theme-pill-soft px-3 py-0.5 font-accent text-[11px] font-bold tracking-wide tabular-nums">
                Project {selectedProject.index}
              </span>
              <Tag variant="ice">{selectedProject.category}</Tag>
            </div>

            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-ink-primary">
                {selectedProject.title}
              </h3>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-ink-body">
                {selectedProject.description}
              </p>
            </div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden rounded-card border border-surface-border bg-surface-ice aspect-video"
            >
              <img
                src={selectedProject.image}
                alt={`${selectedProject.title} interface preview`}
                className="h-full w-full object-cover"
              />
            </motion.div>

            <div>
              <h4 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent-electric mb-3">
                Key Features
              </h4>
              <ul className="space-y-2.5">
                {selectedProject.features.map((feat, idx) => (
                  <motion.li
                    key={feat}
                    initial={prefersReduced ? false : { opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.32,
                      delay: prefersReduced ? 0 : 0.12 + idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex items-start gap-2.5 text-sm text-ink-body"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-accent-electric mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-surface-border">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-2">
                  Built With
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.tech.map((t) => (
                    <Tag key={t} variant="white">
                      {t}
                    </Tag>
                  ))}
                </div>
              </div>

              <Button
                variant="primary"
                size="md"
                href={selectedProject.url}
                target="_blank"
                rel="noopener noreferrer"
                cursorLabel="Open"
              >
                <span>Open Live Demo</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}

function ProjectCard({ project, onInspect }) {
  const { ripples, triggerRipple, removeRipple } = useClickRipple();

  return (
    <TiltCard maxTilt={6}>
      <GlassCard
        as="article"
        hoverLift={false}
        onPointerDown={triggerRipple}
        className="group relative overflow-hidden h-full flex flex-col justify-between p-4 sm:p-5"
      >
        <RippleLayer
          ripples={ripples}
          onComplete={removeRipple}
          colorClass="bg-[#2563EB]/20"
          ringClass="border-2 border-[#38BDF8]/80"
        />
        <div className="relative z-10">
          {/* Top Project Badge + Category */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center rounded-full border theme-pill-soft px-2.5 py-0.5 font-accent text-[11px] font-bold tracking-wide tabular-nums">
              Project {project.index}
            </span>
            <Tag variant="ice">{project.category}</Tag>
          </div>

          {/* Thumbnail with Clip-Path Reveal + Hover "View Details" Overlay */}
          <motion.button
            type="button"
            onClick={onInspect}
            whileTap={{ scale: 0.975 }}
            data-cursor-label="View"
            aria-label={`View details for ${project.title}`}
            className="relative block w-full overflow-hidden rounded-2xl border border-surface-border bg-surface-ice aspect-video text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-electric"
          >
            <RevealImage
              src={project.image}
              alt={`${project.title} preview thumbnail`}
              immediate
              className="h-full w-full"
              imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-editorial-navy/45 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-display text-xs font-bold text-editorial-navy shadow-lg transition-transform duration-300 group-hover:scale-105">
                <Eye className="h-3.5 w-3.5 text-accent-electric" aria-hidden="true" />
                <span>View Details</span>
              </span>
            </div>
          </motion.button>

          <button
            type="button"
            onClick={onInspect}
            data-cursor-label="View"
            className="mt-4 block text-left w-full"
          >
            <h3 className="font-display text-lg sm:text-xl font-bold text-ink-primary group-hover:text-accent-electric transition-colors">
              {project.title}
            </h3>
          </button>

          <p className="mt-2 text-sm leading-relaxed text-ink-body line-clamp-3">
            {project.description}
          </p>
        </div>

        <div className="relative z-10 mt-5">
          <div className="flex flex-wrap gap-1.5 mb-4">
            {project.tech.map((t) => (
              <Tag key={t} variant="white">
                {t}
              </Tag>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="cardAction"
              size="sm"
              align="between"
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              magnetic={false}
              cursorLabel="Open"
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded-xl py-2.5"
            >
              <span>Live Demo</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </GlassCard>
    </TiltCard>
  );
}
