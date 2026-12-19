import { useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useIsTouchDevice } from '../hooks/useIsTouchDevice';

/**
 * 3D Tilt + interactive specular glare container for project and certificate cards.
 * Automatically disables tilt and glare on touch devices and prefers-reduced-motion.
 */
export default function TiltCard({
  children,
  className = '',
  maxTilt = 6,
  glare = true,
}) {
  const cardRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const isTouch = useIsTouchDevice();
  const [hovered, setHovered] = useState(false);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const smoothRotateX = useSpring(rotateX, { stiffness: 220, damping: 20 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 220, damping: 20 });

  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.42), rgba(191, 217, 255, 0.14) 38%, transparent 70%)`;

  const enabled = !prefersReduced && !isTouch;

  const handleMouseMove = (e) => {
    if (!enabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    rotateX.set(-(ny - 0.5) * maxTilt * 2);
    rotateY.set((nx - 0.5) * maxTilt * 2);
    glareX.set(nx * 100);
    glareY.set(ny * 100);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div style={{ perspective: 1100 }} className="h-full">
      <motion.div
        ref={cardRef}
        style={
          enabled
            ? {
                rotateX: smoothRotateX,
                rotateY: smoothRotateY,
              }
            : undefined
        }
        onMouseEnter={() => enabled && setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`relative h-full ${className}`}
      >
        {children}
        {enabled && glare ? (
          <motion.div
            aria-hidden="true"
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            style={{ background: glareBackground }}
            className="pointer-events-none absolute inset-0 rounded-card z-20 mix-blend-overlay"
          />
        ) : null}
      </motion.div>
    </div>
  );
}
