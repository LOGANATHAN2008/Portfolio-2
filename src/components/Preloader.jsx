import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { portfolioData } from '../data/data';

/**
 * Luminous White & Blue Editorial Preloader featuring self-drawing SVG border
 * around the official white brand logo, 0 -> 100 counter, and upward curtain wipe.
 */
export default function Preloader({ isDark = false }) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => !prefersReduced);
  const [progress, setProgress] = useState(() => (prefersReduced ? 100 : 0));

  useEffect(() => {
    if (prefersReduced) {
      setVisible(false);
      return;
    }

    const duration = 950;
    const start = performance.now();
    let rafId;

    const tick = (now) => {
      const ratio = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - ratio, 2.5);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setVisible(false), 160);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="editorial-preloader"
          initial={{ y: '0%' }}
          exit={{
            y: '-100%',
            transition: { duration: 0.68, ease: [0.76, 0, 0.24, 1] },
          }}
          aria-label="Loading Loga ML Portfolio"
          className="fixed inset-0 z-[110] flex flex-col items-center justify-between theme-screen-bg px-6 py-10 overflow-hidden"
        >
          {/* Soft Sky-Blue Ambient Aurora */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[420px] rounded-full theme-preloader-glow blur-[110px]"
          />

          {/* Top Bar */}
          <div className="relative z-10 w-full max-w-6xl flex items-center justify-between font-mono text-xs uppercase tracking-[0.22em] theme-accent-royal">
            <span>LOGA ML</span>
            <span>PORTFOLIO · 2026</span>
          </div>

          {/* Center White Brand Logo with Animated Blue Stroke Border */}
          <div className="relative z-10 flex flex-col items-center gap-5">
            <div className="relative p-3">
              <svg
                viewBox="0 0 220 220"
                fill="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <motion.rect
                  x="4"
                  y="4"
                  width="212"
                  height="212"
                  rx="36"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                  initial={{ pathLength: 0, opacity: 0.35 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>

              <motion.img
                src={isDark ? portfolioData.brand.logoDark : portfolioData.brand.logoLight}
                alt={portfolioData.brand.logoAlt}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 h-40 w-40 sm:h-48 sm:w-48 rounded-[28px] object-cover theme-elevated-logo shadow-[0_18px_45px_-12px_rgba(37,99,235,0.22)] border"
              />
            </div>

            <p className="font-display text-sm sm:text-base tracking-wide text-ink-body">
              Loganathan M ·{' '}
              <span className="font-accent font-bold theme-accent-royal">
                Creative Engineering
              </span>
            </p>
          </div>

          {/* Bottom Progress & Counter 0 -> 100 */}
          <div className="relative z-10 w-full max-w-6xl flex items-end justify-between gap-6">
            <div className="flex-1 h-[3px] theme-progress-track overflow-hidden rounded-full">
              <div
                style={{ transform: `scaleX(${progress / 100})` }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#102A6B] via-[#1D4ED8] to-[#3B82F6] transition-transform duration-75"
              />
            </div>

            <div className="font-display text-4xl sm:text-5xl font-bold tabular-nums tracking-tight text-ink-primary">
              {String(progress).padStart(2, '0')}
              <span className="theme-accent-bright text-xl sm:text-2xl ml-1">%</span>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
