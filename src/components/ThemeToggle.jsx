import { motion } from 'framer-motion';

/**
 * Animated Day/Night scenic pill toggle switch:
 * - Light mode: Azure blue sky with layered clouds + glowing Sun (knob right)
 * - Dark mode: Indigo twilight sky with stars + cratered Moon (knob left)
 */
export default function ThemeToggle({ isDark = false, onToggle, prefersReduced = false }) {
  const spring = prefersReduced
    ? { duration: 0 }
    : { type: 'spring', stiffness: 420, damping: 28, mass: 0.75 };

  const fadeTransition = prefersReduced ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] };

  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={onToggle}
      whileTap={prefersReduced ? undefined : { scale: 0.94 }}
      data-cursor="interactive"
      className="relative inline-flex h-[32px] w-[60px] shrink-0 items-center overflow-hidden rounded-full p-1 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 shadow-[0_6px_18px_-4px_rgba(37,99,235,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)]"
    >
      {/* Daylight Sky Background + Clouds */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isDark ? 0 : 1 }}
        transition={fadeTransition}
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1677FF] via-[#3CA3FF] to-[#67CDFF]"
      >
        <motion.span
          initial={false}
          animate={
            prefersReduced
              ? { opacity: isDark ? 0 : 1 }
              : { y: isDark ? 8 : 0, opacity: isDark ? 0 : 1 }
          }
          transition={spring}
          className="absolute inset-0"
        >
          {/* Top-left small cloud */}
          <svg
            viewBox="0 0 24 14"
            className="absolute top-[4px] left-[13px] h-[7px] w-[12px] fill-white/55"
          >
            <path d="M6.5 13h11.2a3.3 3.3 0 0 0 .4-6.58A4.6 4.6 0 0 0 9.4 4.2 3.8 3.8 0 0 0 6.5 13Z" />
          </svg>
          {/* Mid-left fuller cloud */}
          <svg
            viewBox="0 0 24 14"
            className="absolute top-[11px] left-[4px] h-[9px] w-[15px] fill-white/35"
          >
            <path d="M6.5 13h11.2a3.3 3.3 0 0 0 .4-6.58A4.6 4.6 0 0 0 9.4 4.2 3.8 3.8 0 0 0 6.5 13Z" />
          </svg>
          {/* Bottom-center brighter cloud */}
          <svg
            viewBox="0 0 24 14"
            className="absolute bottom-[2.5px] left-[17px] h-[8px] w-[14px] fill-white/75"
          >
            <path d="M6.5 13h11.2a3.3 3.3 0 0 0 .4-6.58A4.6 4.6 0 0 0 9.4 4.2 3.8 3.8 0 0 0 6.5 13Z" />
          </svg>
          {/* Distant horizon wisp */}
          <svg
            viewBox="0 0 24 14"
            className="absolute top-[10px] left-[23px] h-[6px] w-[10px] fill-white/25"
          >
            <path d="M6.5 13h11.2a3.3 3.3 0 0 0 .4-6.58A4.6 4.6 0 0 0 9.4 4.2 3.8 3.8 0 0 0 6.5 13Z" />
          </svg>
        </motion.span>
      </motion.span>

      {/* Night Sky Background + Stars */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isDark ? 1 : 0 }}
        transition={fadeTransition}
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#4338CA] via-[#5B5EFF] to-[#7B84FF]"
      >
        <motion.span
          initial={false}
          animate={
            prefersReduced
              ? { opacity: isDark ? 1 : 0 }
              : { y: isDark ? 0 : -8, scale: isDark ? 1 : 0.75, opacity: isDark ? 1 : 0 }
          }
          transition={spring}
          className="absolute inset-0"
        >
          {/* Top-center star */}
          <svg
            viewBox="0 0 24 24"
            className="absolute top-[4px] right-[18px] h-[6.5px] w-[6.5px] fill-[#E2E8F0] opacity-90"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          {/* Right hero star */}
          <svg
            viewBox="0 0 24 24"
            className="absolute top-[8px] right-[6px] h-[10px] w-[10px] rotate-12 fill-[#E0E7FF] opacity-80"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          {/* Bottom star */}
          <svg
            viewBox="0 0 24 24"
            className="absolute bottom-[4px] right-[16px] h-[6px] w-[6px] -rotate-12 fill-[#E2E8F0] opacity-75"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </motion.span>
      </motion.span>

      {/* Sliding Sun / Moon Celestial Knob */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ x: isDark ? 0 : 28 }}
        transition={spring}
        className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full"
      >
        {/* Sun Aura Halo + Core */}
        <motion.span
          initial={false}
          animate={{
            opacity: isDark ? 0 : 1,
            scale: isDark ? 0.55 : 1,
            rotate: isDark ? -45 : 0,
          }}
          transition={spring}
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="absolute -inset-[3px] rounded-full bg-[#FDE047]/40" />
          <span className="relative h-full w-full rounded-full bg-gradient-to-br from-[#FDE047] via-[#FACC15] to-[#F59E0B] shadow-[0_2px_8px_rgba(15,23,42,0.28)]" />
        </motion.span>

        {/* Cratered Moon */}
        <motion.span
          initial={false}
          animate={{
            opacity: isDark ? 1 : 0,
            scale: isDark ? 1 : 0.55,
            rotate: isDark ? 0 : 45,
          }}
          transition={spring}
          className="relative h-full w-full rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#F1F5F9] to-[#E2E8F0] shadow-[0_2px_8px_rgba(15,23,42,0.34)]"
        >
          <span className="absolute top-[4.5px] right-[4px] h-[4px] w-[4px] rounded-full bg-[#CBD5E1]" />
          <span className="absolute top-[8px] left-[3px] h-[6.5px] w-[6.5px] rounded-full bg-[#CBD5E1]" />
          <span className="absolute bottom-[3.5px] right-[6px] h-[6px] w-[6px] rounded-full bg-[#CBD5E1]" />
        </motion.span>
      </motion.span>
    </motion.button>
  );
}
