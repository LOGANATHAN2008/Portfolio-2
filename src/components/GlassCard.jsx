import { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Reusable Glassmorphism card with editorial radius (24px–36px), hairline border,
 * animated gradient hover rim, and subtle cursor-following radial aurora spotlight.
 */
export default function GlassCard({
  children,
  className = '',
  radius = 'card',
  gradientBorder = true,
  spotlight = true,
  hoverLift = true,
  strong = false,
  as = 'div',
  onMouseMove,
  onMouseLeave,
  ...rest
}) {
  const cardRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const radiusMap = {
    card: 'rounded-[24px]',
    lg: 'rounded-[32px]',
    xl: 'rounded-[36px]',
  };
  const radiusClass = radiusMap[radius] || 'rounded-[24px]';
  const surfaceClass = strong ? 'glass-card-strong' : 'glass-card';
  const borderClass = gradientBorder ? 'gradient-border-hover' : '';
  const spotlightClass = spotlight && !prefersReduced ? 'card-spotlight' : '';

  const MotionTag = motion[as] || motion.div;

  const handleMouseMove = (e) => {
    if (spotlight && !prefersReduced && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        cardRef.current.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
        cardRef.current.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
        cardRef.current.style.setProperty('--spot-opacity', '1');
      }
    }
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e) => {
    if (spotlight && cardRef.current) {
      cardRef.current.style.setProperty('--spot-opacity', '0');
    }
    onMouseLeave?.(e);
  };

  return (
    <MotionTag
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={
        hoverLift && !prefersReduced
          ? {
              y: -6,
              scale: 1.006,
              transition: { type: 'spring', stiffness: 360, damping: 24 },
            }
          : undefined
      }
      className={`${surfaceClass} ${radiusClass} ${borderClass} ${spotlightClass} hover:shadow-glass-hover ${className}`}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}
