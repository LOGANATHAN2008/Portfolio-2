import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

/**
 * Reliable image reveal with clip-path mask animation on scroll.
 * Observes visibility on an unclipped outer wrapper so clip-path never blocks IntersectionObserver.
 */
export default function RevealImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  delay = 0,
  immediate = false,
}) {
  const prefersReduced = useReducedMotion();
  const [done, setDone] = useState(false);
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.01,
    rootMargin: '140px 0px',
  });

  const shouldReveal = immediate || inView || prefersReduced;

  // Fallback safety so the image is never left clipped in edge cases
  useEffect(() => {
    if (!shouldReveal) return;
    const t = setTimeout(() => setDone(true), 950);
    return () => clearTimeout(t);
  }, [shouldReveal]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={
          prefersReduced || immediate
            ? { opacity: 1 }
            : { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.8 }
        }
        animate={
          done || prefersReduced
            ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
            : shouldReveal
            ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
            : { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.8 }
        }
        transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
        onAnimationComplete={() => {
          if (shouldReveal) setDone(true);
        }}
        className="h-full w-full"
      >
        <img
          src={src}
          alt={alt}
          loading={loading}
          className={imgClassName}
        />
      </motion.div>
    </div>
  );
}
