import { motion, useReducedMotion } from 'framer-motion';
import MagneticWrap from './MagneticWrap';
import { RippleLayer, useClickRipple } from './RippleLayer';

const VARIANTS = {
  primary:
    'bg-[#1D4ED8] bg-gradient-to-r from-[#0A1B4D] via-[#1D4ED8] to-[#2F6BFF] text-white shadow-[0_14px_36px_-8px_rgba(47,107,255,0.42)] hover:shadow-[0_20px_46px_-8px_rgba(37,99,235,0.58)] border border-transparent',
  outline:
    'bg-surface-glass backdrop-blur-md text-ink-primary border border-surface-border hover:border-[#2F6BFF] hover:bg-surface-ice shadow-sm hover:shadow-glass',
  cardAction:
    'bg-surface-glass backdrop-blur-md text-ink-primary border border-surface-border shadow-sm group-hover:!bg-[#2F6BFF] group-hover:!text-white group-hover:!border-[#2F6BFF] hover:!bg-[#1D4ED8] hover:!text-white hover:!border-[#1D4ED8]',
  subtle:
    'bg-surface-ice text-accent-royal border border-surface-border hover:border-[#2F6BFF]/60',
};

const SIZES = {
  sm: 'px-4 py-2 text-xs sm:text-sm rounded-xl gap-1.5',
  md: 'px-5 py-3 text-sm rounded-2xl gap-2',
  lg: 'px-7 py-3.5 text-sm sm:text-base rounded-2xl gap-2.5',
};

/**
 * Reusable magnetic button / anchor component with pointer-origin click ripple,
 * light sheen sweep, and tactile spring detent.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  align = 'center',
  href,
  target,
  rel,
  download,
  magnetic = true,
  cursorLabel,
  className = '',
  onClick,
  type = 'button',
  disabled = false,
  ...rest
}) {
  const prefersReduced = useReducedMotion();
  const { ripples, triggerRipple, removeRipple } = useClickRipple(disabled);
  const justifyClass = align === 'between' ? 'justify-between' : 'justify-center';

  const baseClasses = `btn-sheen-target relative overflow-hidden inline-flex items-center ${justifyClass} font-display font-semibold tracking-tight transition-shadow duration-200 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-electric focus-visible:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none ${
    VARIANTS[variant] || VARIANTS.primary
  } ${SIZES[size] || SIZES.md} ${className}`;

  const cursorAttrs = cursorLabel
    ? { 'data-cursor': 'interactive', 'data-cursor-label': cursorLabel }
    : { 'data-cursor': 'interactive' };

  const rippleColor = variant === 'primary' ? 'bg-white/35' : 'bg-[#2563EB]/25';
  const ringColor =
    variant === 'primary' ? 'border-2 border-white/80' : 'border-2 border-[#2563EB]/75';
  const motionInteractive =
    prefersReduced || disabled
      ? {}
      : {
          whileHover: { y: -3, scale: 1.028 },
          whileTap: { scale: 0.92 },
          transition: { type: 'spring', stiffness: 520, damping: 22 },
        };

  const innerChrome = (
    <>
      <RippleLayer
        ripples={ripples}
        onComplete={removeRipple}
        colorClass={rippleColor}
        ringClass={ringColor}
      />
      {variant === 'primary' && !prefersReduced ? (
        <span
          aria-hidden="true"
          className="btn-sheen-bar pointer-events-none absolute inset-y-0 left-0 w-2/5 -translate-x-[150%] bg-gradient-to-r from-transparent via-white/35 to-transparent z-0"
        />
      ) : null}
      {children}
    </>
  );

  const handlePointerDown = (e) => {
    triggerRipple(e);
  };

  const content = href ? (
    <motion.a
      href={href}
      target={target}
      rel={rel || (target === '_blank' ? 'noopener noreferrer' : undefined)}
      download={download}
      onPointerDown={handlePointerDown}
      onClick={onClick}
      className={baseClasses}
      {...motionInteractive}
      {...cursorAttrs}
      {...rest}
    >
      {innerChrome}
    </motion.a>
  ) : (
    <motion.button
      type={type}
      disabled={disabled}
      onPointerDown={handlePointerDown}
      onClick={onClick}
      className={baseClasses}
      {...motionInteractive}
      {...cursorAttrs}
      {...rest}
    >
      {innerChrome}
    </motion.button>
  );

  if (!magnetic || disabled) {
    return content;
  }

  return <MagneticWrap>{content}</MagneticWrap>;
}
