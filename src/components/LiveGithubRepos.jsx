import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  GitFork,
  Pause,
  Play,
  RefreshCw,
  Star,
} from 'lucide-react';
import MagneticWrap from './MagneticWrap';

const DEFAULT_DESCRIPTION = 'Full-stack build & source repository on GitHub.';

/**
 * GitHub action bar ("View All Repos" toggle, "GitHub Profile", "Explore GitHub Projects")
 * paired with an expandable live horizontal carousel of public repositories from GitHub REST API.
 */
export default function LiveGithubRepos({ cta, prefersReduced }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [repos, setRepos] = useState([]);
  const [totalPublicRepos, setTotalPublicRepos] = useState(null);
  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const carouselRef = useRef(null);
  const floatScrollRef = useRef(0);
  const dragState = useRef({ isDragging: false, startX: 0, scrollLeft: 0, moved: false });
  const abortRef = useRef(null);

  const username = cta?.username || 'LOGANATHAN2008';

  const fetchRepositories = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    setErrorMessage('');

    try {
      const headers = { Accept: 'application/vnd.github+json' };
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
          headers,
          signal: controller.signal,
        }),
        fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&direction=desc&per_page=100`,
          { headers, signal: controller.signal }
        ),
      ]);

      if (!reposRes.ok) {
        if (reposRes.status === 403) {
          throw new Error('GitHub API rate limit reached. Open GitHub directly below.');
        }
        throw new Error(`Unable to load repositories (HTTP ${reposRes.status}).`);
      }

      const reposJson = await reposRes.json();
      const validRepos = Array.isArray(reposJson) ? reposJson : [];

      let publicCount = validRepos.length;
      if (userRes.ok) {
        const userJson = await userRes.json();
        if (typeof userJson?.public_repos === 'number') {
          publicCount = userJson.public_repos;
        }
      }

      setRepos(validRepos);
      setTotalPublicRepos(publicCount);
      setStatus('loaded');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setErrorMessage(err.message || 'Could not load GitHub repositories right now.');
      setStatus('error');
    }
  }, [username]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const handleToggleRepos = () => {
    const next = !isExpanded;
    setIsExpanded(next);
    if (next && status === 'idle') {
      fetchRepositories();
    }
  };

  const isInfiniteLoop = repos.length >= 3 && !prefersReduced;

  const displayRepos = useMemo(() => {
    const primary = repos.map((r) => ({ ...r, _key: `repo-${r.id}`, _dup: false }));
    if (!isInfiniteLoop) return primary;
    const secondary = repos.map((r) => ({ ...r, _key: `dup-repo-${r.id}`, _dup: true }));
    return [...primary, ...secondary];
  }, [repos, isInfiniteLoop]);

  useEffect(() => {
    if (!isExpanded || status !== 'loaded' || prefersReduced || isPaused || userPaused) {
      return undefined;
    }

    let rafId;
    let lastTime = performance.now();
    const node = carouselRef.current;
    if (node) {
      floatScrollRef.current = node.scrollLeft;
    }

    const tick = (now) => {
      const el = carouselRef.current;
      if (el && !dragState.current.isDragging) {
        const dt = Math.min(now - lastTime, 50) / 1000;
        const speed = 48;
        floatScrollRef.current += speed * dt;

        if (isInfiniteLoop) {
          const half = el.scrollWidth / 2;
          if (half > 0) {
            if (floatScrollRef.current >= half) {
              floatScrollRef.current -= half;
            } else if (floatScrollRef.current < 0) {
              floatScrollRef.current += half;
            }
          }
        } else {
          const maxScroll = el.scrollWidth - el.clientWidth;
          if (maxScroll > 0 && floatScrollRef.current >= maxScroll) {
            floatScrollRef.current = 0;
          }
        }

        el.scrollLeft = floatScrollRef.current;
      }
      lastTime = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isExpanded, status, prefersReduced, isPaused, userPaused, isInfiniteLoop]);

  const handleScroll = () => {
    const el = carouselRef.current;
    if (el && (isPaused || userPaused || dragState.current.isDragging)) {
      floatScrollRef.current = el.scrollLeft;
    }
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
    el.scrollLeft = dragState.current.scrollLeft - delta * 1.2;
    floatScrollRef.current = el.scrollLeft;
  };

  const handlePointerUp = () => {
    dragState.current.isDragging = false;
  };

  const scrollByCard = (direction) => {
    const el = carouselRef.current;
    if (!el) return;
    const cardEl = el.firstElementChild;
    const step = cardEl ? cardEl.getBoundingClientRect().width + 20 : 340;

    if (isInfiniteLoop) {
      const half = el.scrollWidth / 2;
      if (direction < 0 && el.scrollLeft < step) {
        el.scrollLeft += half;
        floatScrollRef.current = el.scrollLeft;
      }
    }

    el.scrollBy({
      left: direction * step,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  if (!cta) return null;

  const hoverMotion = prefersReduced
    ? undefined
    : {
        whileHover: { y: -2, scale: 1.025 },
        whileTap: { scale: 0.95 },
        transition: { type: 'spring', stiffness: 480, damping: 22 },
      };

  const effectivelyPaused = isPaused || userPaused;

  return (
    <div className="mt-8">
      {/* Top 3-Item GitHub Action Row */}
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-5"
      >
        <MagneticWrap strength={0.22}>
          <motion.button
            type="button"
            onClick={handleToggleRepos}
            aria-expanded={isExpanded}
            aria-controls="live-github-repos-panel"
            data-cursor="interactive"
            data-cursor-label={isExpanded ? 'Hide' : 'Repos'}
            {...hoverMotion}
            className="inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 font-display text-sm font-semibold tracking-tight bg-[#0B1220] text-white hover:bg-[#172542] shadow-[0_12px_28px_-8px_rgba(11,18,32,0.35)] dark:bg-[#F3F6FA] dark:text-[#0B1220] dark:hover:bg-white dark:shadow-[0_0_26px_-4px_rgba(255,255,255,0.28),0_10px_28px_-8px_rgba(56,189,248,0.35)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-electric focus-visible:ring-offset-2"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-[18px] w-[18px] shrink-0"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
            <span>{isExpanded ? cta.hideReposLabel || 'Hide Repos' : cta.reposLabel}</span>
          </motion.button>
        </MagneticWrap>

        <MagneticWrap strength={0.22}>
          <motion.a
            href={cta.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="interactive"
            data-cursor-label="Open"
            {...hoverMotion}
            className="group inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-display text-sm font-semibold tracking-tight border border-surface-border bg-surface-glass backdrop-blur-md text-ink-primary hover:border-[#2F6BFF]/60 hover:bg-surface-ice shadow-sm dark:border-white/15 dark:bg-[#0B162C]/90 dark:text-white dark:hover:border-white/30 dark:hover:bg-[#122142] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-electric focus-visible:ring-offset-2"
          >
            <span>{cta.profileLabel}</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </motion.a>
        </MagneticWrap>

        <motion.a
          href={cta.exploreUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="interactive"
          data-cursor-label="Open"
          whileHover={prefersReduced ? undefined : { x: 2 }}
          whileTap={prefersReduced ? undefined : { scale: 0.96 }}
          className="group inline-flex items-center gap-1.5 px-2 py-2 font-sans text-sm font-medium text-ink-muted hover:text-ink-primary transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-electric focus-visible:ring-offset-2 rounded-lg"
        >
          <span>{cta.exploreLabel}</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </motion.a>
      </motion.div>

      {/* Expandable Live GitHub Repositories Drawer */}
      <AnimatePresence initial={false}>
        {isExpanded ? (
          <motion.div
            id="live-github-repos-panel"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-10 pb-2">
              {/* Header + Carousel Controls */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink-primary">
                    Live GitHub Repositories
                  </h3>
                  <p className="mt-1.5 max-w-xl text-sm text-ink-muted">
                    {status === 'loaded' && totalPublicRepos !== null
                      ? `${totalPublicRepos} public repositories — hover to pause, scroll sideways, or click any card to open on GitHub.`
                      : `Fetching public repositories for @${username} — hover to pause, scroll sideways, or click any card to open on GitHub.`}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start sm:self-end">
                  <motion.button
                    type="button"
                    onClick={() => scrollByCard(-1)}
                    whileHover={prefersReduced ? undefined : { scale: 1.08 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                    aria-label="Scroll repositories left"
                    data-cursor="interactive"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-surface-border bg-surface-glass text-ink-primary hover:bg-[#2F6BFF] hover:text-white hover:border-[#2F6BFF] hover:shadow-blue-glow transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => setUserPaused((p) => !p)}
                    whileHover={prefersReduced ? undefined : { scale: 1.08 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                    aria-label={
                      userPaused
                        ? 'Resume repository auto-scroll'
                        : 'Pause repository auto-scroll'
                    }
                    aria-pressed={userPaused}
                    data-cursor="interactive"
                    className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                      effectivelyPaused
                        ? 'border-[#2F6BFF] bg-[#2F6BFF]/15 text-[#2F6BFF] dark:text-[#60A5FA]'
                        : 'border-surface-border bg-surface-glass text-ink-primary hover:bg-[#2F6BFF] hover:text-white hover:border-[#2F6BFF]'
                    }`}
                  >
                    {userPaused ? (
                      <Play className="h-4 w-4 ml-0.5" aria-hidden="true" />
                    ) : (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    )}
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => scrollByCard(1)}
                    whileHover={prefersReduced ? undefined : { scale: 1.08 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                    aria-label="Scroll repositories right"
                    data-cursor="interactive"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-surface-border bg-surface-glass text-ink-primary hover:bg-[#2F6BFF] hover:text-white hover:border-[#2F6BFF] hover:shadow-blue-glow transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </motion.button>
                </div>
              </div>

              {/* Loading Skeleton */}
              {status === 'loading' ? (
                <div className="mt-6 flex gap-5 overflow-hidden">
                  {[0, 1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="w-[82vw] max-w-[310px] sm:w-[320px] sm:max-w-none shrink-0 rounded-[20px] border border-surface-border bg-surface-glass p-5 animate-pulse"
                    >
                      <div className="flex items-center justify-between">
                        <div className="h-5 w-36 rounded-md bg-surface-ice" />
                        <div className="h-8 w-8 rounded-full bg-surface-ice" />
                      </div>
                      <div className="mt-4 space-y-2">
                        <div className="h-3.5 w-full rounded bg-surface-ice" />
                        <div className="h-3.5 w-5/6 rounded bg-surface-ice" />
                        <div className="h-3.5 w-2/3 rounded bg-surface-ice" />
                      </div>
                      <div className="mt-6 flex items-center justify-between">
                        <div className="h-3.5 w-32 rounded bg-surface-ice" />
                        <div className="h-3.5 w-16 rounded bg-surface-ice" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {/* Error Fallback */}
              {status === 'error' ? (
                <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[20px] border border-surface-border bg-surface-glass p-5">
                  <p className="text-sm text-ink-body">{errorMessage}</p>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={fetchRepositories}
                      className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface-ice px-4 py-2 font-display text-xs font-semibold text-ink-primary hover:border-[#2F6BFF] transition-colors"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                    <a
                      href={cta.reposUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#2F6BFF] px-4 py-2 font-display text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
                    >
                      <span>Open GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ) : null}

              {/* Empty State */}
              {status === 'loaded' && repos.length === 0 ? (
                <div className="mt-6 rounded-[20px] border border-surface-border bg-surface-glass p-6 text-sm text-ink-body">
                  No public repositories found for @{username}.
                </div>
              ) : null}

              {/* Live Auto-Scrolling Horizontal Repository Carousel */}
              {status === 'loaded' && repos.length > 0 ? (
                <div
                  className="mt-6"
                  onMouseEnter={() => setIsPaused(true)}
                  onMouseLeave={() => {
                    dragState.current.isDragging = false;
                    setIsPaused(false);
                  }}
                  onTouchStart={() => setIsPaused(true)}
                  onTouchEnd={() => setTimeout(() => setIsPaused(false), 2400)}
                  onFocusCapture={() => setIsPaused(true)}
                  onBlurCapture={() => setIsPaused(false)}
                >
                  <div
                    ref={carouselRef}
                    onScroll={handleScroll}
                    onMouseDown={handlePointerDown}
                    onMouseMove={handlePointerMove}
                    onMouseUp={handlePointerUp}
                    onMouseLeave={handlePointerUp}
                    data-cursor-label="Drag"
                    className="flex gap-5 overflow-x-auto pb-3 pt-1 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {displayRepos.map((repo) => (
                      <RepoCard
                        key={repo._key}
                        repo={repo}
                        ariaHidden={repo._dup}
                        onClickCapture={(e) => {
                          if (dragState.current.moved) {
                            e.preventDefault();
                            dragState.current.moved = false;
                          }
                        }}
                      />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function RepoCard({ repo, ariaHidden, onClickCapture }) {
  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      aria-hidden={ariaHidden ? 'true' : undefined}
      tabIndex={ariaHidden ? -1 : undefined}
      onClick={onClickCapture}
      data-cursor="interactive"
      data-cursor-label="Open"
      className="group relative flex w-[82vw] max-w-[310px] sm:w-[320px] sm:max-w-none shrink-0 flex-col justify-between overflow-hidden rounded-[20px] border border-surface-border bg-surface-glass p-5 shadow-glass transition-all duration-300 hover:-translate-y-1 hover:border-[#2F6BFF]/60 hover:shadow-glass-hover dark:hover:border-[#38BDF8]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-electric"
    >
      {/* Subtle bottom-up cyan/blue ambient glow on hover (matches reference) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-[radial-gradient(ellipse_at_50%_110%,rgba(47,107,255,0.22),transparent_68%)] dark:bg-[radial-gradient(ellipse_at_50%_110%,rgba(45,212,191,0.18),transparent_68%)]"
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3">
          <h4 className="font-display text-base font-bold text-ink-primary truncate group-hover:text-accent-electric dark:group-hover:text-[#5EEAD4] transition-colors">
            {repo.name}
          </h4>

          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-surface-border bg-surface-ice/70 text-ink-muted transition-all duration-200 group-hover:border-[#2F6BFF]/60 group-hover:bg-[#2F6BFF]/15 group-hover:text-[#2F6BFF] dark:group-hover:border-[#2DD4BF]/50 dark:group-hover:bg-[#2DD4BF]/15 dark:group-hover:text-[#2DD4BF]">
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>

        <p className="mt-2.5 text-[13px] leading-relaxed text-ink-body line-clamp-3 min-h-[3.75rem]">
          {repo.description || DEFAULT_DESCRIPTION}
        </p>
      </div>

      <div className="relative z-10 mt-5 flex items-center justify-between gap-2 pt-2 text-xs">
        <div className="flex items-center gap-3 text-ink-muted tabular-nums">
          <span className="inline-flex items-center gap-1 truncate max-w-[115px]">
            <Code2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{repo.language || 'Code'}</span>
          </span>
          <span className="inline-flex items-center gap-1" title="Stars">
            <Star className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{repo.stargazers_count ?? 0}</span>
          </span>
          <span className="inline-flex items-center gap-1" title="Forks">
            <GitFork className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{repo.forks_count ?? 0}</span>
          </span>
        </div>

        <span className="shrink-0 font-display text-xs font-semibold text-[#2563EB] dark:text-[#2DD4BF] group-hover:underline underline-offset-4">
          Open Repo
        </span>
      </div>
    </a>
  );
}
