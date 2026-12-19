import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RippleLayer, useClickRipple } from './RippleLayer';

const PRESET_LEVELS = [
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
];

/**
 * Tactile JellyRadio Chip Selector (ReactBits JellyRadio inspired):
 * - Selected chip swells cleanly while neighbors shrink & barge outward along a
 *   staggered gelatinous spring wave.
 * - Supports icons, count badges, disabled chips, Light/Dark themes, and keyboard arrows.
 */
export default function JellyRadio({
  items = [],
  value,
  defaultValue,
  onChange,
  size = 'md',
  gap = 8,
  radius = 18,
  swell = 0.2,
  barge = 6,
  shrink = 0.05,
  jelly = 1,
  bounce = 0.25,
  stagger = 22,
  stiffness = 580,
  disabled = false,
  ariaLabel = 'Filter options',
  className = '',
}) {
  const prefersReduced = useReducedMotion();

  const normalizedItems = useMemo(() => {
    const source = items === 'levels' ? PRESET_LEVELS : Array.isArray(items) ? items : [];
    return source.map((item) =>
      typeof item === 'string'
        ? { value: item, label: item }
        : {
            value: item.value ?? item.label,
            label: item.label ?? String(item.value),
            icon: item.icon ?? null,
            count: typeof item.count === 'number' ? item.count : null,
            disabled: Boolean(item.disabled),
          }
    );
  }, [items]);

  const [internalValue, setInternalValue] = useState(
    defaultValue ?? normalizedItems[0]?.value
  );

  const selectedValue = value !== undefined ? value : internalValue;
  const activeIndex = Math.max(
    0,
    normalizedItems.findIndex((item) => item.value === selectedValue)
  );

  const selectItem = (item, idx) => {
    if (disabled || item.disabled) return;
    if (value === undefined) {
      setInternalValue(item.value);
    }
    onChange?.(item.value, idx);
  };

  const handleKeyDown = (e, currentIdx) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    for (let step = 1; step <= normalizedItems.length; step++) {
      const nextIdx = (currentIdx + dir * step + normalizedItems.length) % normalizedItems.length;
      const candidate = normalizedItems[nextIdx];
      if (candidate && !candidate.disabled) {
        selectItem(candidate, nextIdx);
        break;
      }
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      style={{ gap: `${gap}px` }}
      className={`inline-flex flex-wrap items-center py-1.5 px-1 ${className}`}
    >
      {normalizedItems.map((item, idx) => {
        const isActive = idx === activeIndex && normalizedItems[idx]?.value === selectedValue;
        const offsetFromActive = idx - activeIndex;
        const absDist = Math.abs(offsetFromActive);
        const dir = Math.sign(offsetFromActive);

        const targetScale = prefersReduced
          ? 1
          : isActive
            ? 1 + swell * 0.42
            : Math.max(0.9, 1 - shrink / Math.max(absDist * 0.65, 1));

        const targetBargeX = prefersReduced || isActive
          ? 0
          : dir * (barge / (1 + (absDist - 1) * 0.45));

        const damping = Math.max(12, Math.round(28 - bounce * 34));
        const delaySec = prefersReduced ? 0 : (absDist * stagger) / 1000;

        return (
          <JellyChip
            key={item.value}
            item={item}
            isActive={isActive}
            size={size}
            radius={radius}
            jelly={jelly}
            disabled={disabled || item.disabled}
            prefersReduced={prefersReduced}
            targetScale={targetScale}
            targetBargeX={targetBargeX}
            stiffness={stiffness}
            damping={damping}
            delaySec={delaySec}
            onSelect={() => selectItem(item, idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
          />
        );
      })}
    </div>
  );
}

function JellyChip({
  item,
  isActive,
  size,
  radius,
  jelly,
  disabled,
  prefersReduced,
  targetScale,
  targetBargeX,
  stiffness,
  damping,
  delaySec,
  onSelect,
  onKeyDown,
}) {
  const { ripples, triggerRipple, removeRipple } = useClickRipple(disabled);

  const paddingClass =
    size === 'sm'
      ? 'px-3 py-1.5 text-xs'
      : size === 'lg'
        ? 'px-5 py-2.5 text-sm sm:text-base'
        : 'px-3.5 sm:px-4 py-2 text-xs sm:text-[13px]';

  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={isActive}
      disabled={disabled}
      onPointerDown={triggerRipple}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      initial={false}
      animate={{
        scale: targetScale,
        x: targetBargeX,
      }}
      whileHover={
        prefersReduced || disabled
          ? undefined
          : { y: -2, scale: isActive ? targetScale * 1.03 : targetScale * 1.04 }
      }
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.9 }}
      transition={
        prefersReduced
          ? { duration: 0.15 }
          : {
              type: 'spring',
              stiffness,
              damping,
              mass: 0.72,
              delay: delaySec,
            }
      }
      style={{ borderRadius: `${radius}px` }}
      data-cursor={disabled ? undefined : 'interactive'}
      className={`relative overflow-hidden border font-semibold select-none transition-colors duration-200 ${paddingClass} ${
        disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
      } ${isActive ? 'theme-jelly-chip-active z-10' : 'theme-jelly-chip z-0'}`}
    >
      <RippleLayer
        ripples={ripples}
        onComplete={removeRipple}
        colorClass={isActive ? 'bg-white/30' : 'bg-[#2563EB]/20'}
        ringClass={isActive ? 'border-2 border-white/75' : 'border-2 border-[#3B82F6]/65'}
      />

      {/* Elastic Jelly Squash-Stretch Wrapper on Active Chip Switch */}
      <motion.span
        animate={
          isActive && !prefersReduced
            ? {
                scaleX: [1, 1 + 0.13 * jelly, 0.95, 1],
                scaleY: [1, 1 - 0.11 * jelly, 1.05, 1],
              }
            : { scaleX: 1, scaleY: 1 }
        }
        transition={
          prefersReduced
            ? { duration: 0 }
            : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
        }
        className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap"
      >
        {item.icon ? <span className="inline-flex shrink-0">{item.icon}</span> : null}
        <span>{item.label}</span>
        {item.count !== null ? (
          <span
            className={`rounded-full px-2 py-0.5 font-accent text-[11px] font-bold tabular-nums transition-colors duration-200 ${
              isActive ? 'theme-jelly-count-active' : 'theme-jelly-count'
            }`}
          >
            {item.count}
          </span>
        ) : null}
      </motion.span>
    </motion.button>
  );
}
