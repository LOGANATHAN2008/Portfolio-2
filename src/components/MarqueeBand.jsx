import { useRef, useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';

/**
 * Infinite GPU marquee band that smoothly reverses direction based on scroll direction
 * and pauses cleanly on hover. Falls back to static wrapped row on prefers-reduced-motion.
 */
export default function MarqueeBand({
  children,
  baseVelocity = -3.2,
  pauseOnHover = true,
  reverseOnScroll = true,
  className = '',
  innerClassName = 'gap-4',
}) {
  const prefersReduced = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 360 });
  const directionFactor = useRef(1);

  const velocityBoost = useTransform(smoothVelocity, [-1500, 0, 1500], [-3.5, 0, 3.5]);

  useAnimationFrame((_, delta) => {
    if (prefersReduced || (pauseOnHover && isHovered)) return;

    if (reverseOnScroll) {
      const v = smoothVelocity.get();
      if (v < -35) {
        directionFactor.current = -1;
      } else if (v > 35) {
        directionFactor.current = 1;
      }
    }

    const dt = Math.min(delta, 50) / 1000;
    let moveBy = directionFactor.current * baseVelocity * dt;
    if (reverseOnScroll) {
      const boostSign = baseVelocity >= 0 ? 1 : -1;
      moveBy += directionFactor.current * boostSign * Math.abs(velocityBoost.get()) * dt;
    }

    let next = baseX.get() + moveBy;
    if (next <= -50) {
      next += 50;
    } else if (next > 0) {
      next -= 50;
    }
    baseX.set(next);
  });

  const xPercent = useTransform(baseX, (v) => `${v}%`);

  if (prefersReduced) {
    return (
      <div className={`flex flex-wrap items-center justify-center ${innerClassName} ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => pauseOnHover && setIsHovered(true)}
      onMouseLeave={() => pauseOnHover && setIsHovered(false)}
      className={`relative overflow-hidden py-2 ${className}`}
    >
      <motion.div
        style={{ x: xPercent }}
        className="flex w-max will-change-transform"
      >
        <div className={`flex shrink-0 items-center ${innerClassName} pr-4`}>{children}</div>
        <div className={`flex shrink-0 items-center ${innerClassName} pr-4`} aria-hidden="true">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
