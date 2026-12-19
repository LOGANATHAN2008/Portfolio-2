import { useCallback, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * Shared pointer-origin click ripple state + dual-wave sonic ring renderer.
 * Emits both a radial light wash and a sharp expanding ring on every click.
 */
export function useClickRipple(disabled = false) {
  const prefersReduced = useReducedMotion();
  const [ripples, setRipples] = useState([]);

  const triggerRipple = useCallback(
    (e) => {
      if (disabled || prefersReduced || !e?.currentTarget) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.65;
      const hasCoords = typeof e.clientX === 'number' && (e.clientX !== 0 || e.clientY !== 0);
      const x = hasCoords ? e.clientX - rect.left : rect.width / 2;
      const y = hasCoords ? e.clientY - rect.top : rect.height / 2;

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
    },
    [disabled, prefersReduced]
  );

  const removeRipple = useCallback((id) => {
    setRipples((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return { ripples, triggerRipple, removeRipple };
}

export function RippleLayer({
  ripples,
  onComplete,
  colorClass = 'bg-[#2563EB]/25',
  ringClass = 'border-2 border-[#60A5FA]/75',
}) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-0"
    >
      <AnimatePresence>
        {ripples.map((ripple) => (
          <span key={ripple.id} className="pointer-events-none">
            <motion.span
              initial={{ scale: 0, opacity: 0.78 }}
              animate={{ scale: 1.7, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
              onAnimationComplete={() => onComplete?.(ripple.id)}
              style={{
                left: ripple.x - ripple.size / 2,
                top: ripple.y - ripple.size / 2,
                width: ripple.size,
                height: ripple.size,
              }}
              className={`absolute rounded-full ${colorClass}`}
            />
            <motion.span
              initial={{ scale: 0.12, opacity: 0.9 }}
              animate={{ scale: 1.85, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
              style={{
                left: ripple.x - ripple.size / 2,
                top: ripple.y - ripple.size / 2,
                width: ripple.size,
                height: ripple.size,
              }}
              className={`absolute rounded-full ${ringClass}`}
            />
          </span>
        ))}
      </AnimatePresence>
    </span>
  );
}
