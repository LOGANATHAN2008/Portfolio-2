import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';

/**
 * Fixed top blue-gradient reading progress bar driven by GPU scaleX transform.
 */
export default function ScrollProgress() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 190,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-[85] h-[4px] bg-[#EAF2FF]/60"
    >
      <motion.div
        className="relative h-full w-full origin-left bg-gradient-to-r from-[#102A6B] via-[#2563EB] to-[#38BDF8] shadow-[0_0_16px_rgba(37,99,235,0.75)]"
        style={{ scaleX: prefersReduced ? scrollYProgress : smoothProgress }}
      >
        <span className="absolute right-0 top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-[#38BDF8] shadow-[0_0_14px_rgba(56,189,248,0.95)]" />
      </motion.div>
    </div>
  );
}
