import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useIsTouchDevice } from '../hooks/useIsTouchDevice';

/**
 * Reusable magnetic cursor pull wrapper for buttons and navigation links.
 * Disabled automatically on touch devices and when prefers-reduced-motion is active.
 */
export default function MagneticWrap({
  children,
  strength = 0.22,
  className = '',
  disabled = false,
}) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const isTouch = useIsTouchDevice();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 280, damping: 18, mass: 0.2 });
  const springY = useSpring(y, { stiffness: 280, damping: 18, mass: 0.2 });

  const active = !prefersReduced && !isTouch && !disabled;

  const handleMouseMove = (e) => {
    if (!active || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={active ? { x: springX, y: springY } : undefined}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
