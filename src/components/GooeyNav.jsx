import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import MagneticWrap from './MagneticWrap';
import { RippleLayer, useClickRipple } from './RippleLayer';

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * ReactBits-inspired GooeyNav capsule navigation:
 * - Isolates the SVG `<feGaussianBlur>` + `<feColorMatrix>` metaball filter onto the
 *   underlying liquid pill + radial particle burst layer so link text stays crisp.
 * - Supports scroll-spy activeId sync, optional hover glide (`hoverEffect`), liquid
 *   wobble (`wobble`), radial gooey droplet bursts (`particleCount`, `spread`,
 *   `animationTime`, `timeVariance`), Light/Dark palettes, and reduced-motion safety.
 */
export default function GooeyNav({
  items = [],
  activeId,
  initialActiveIndex = 0,
  theme = 'light',
  size = 'md',
  frame = true,
  particleCount = 15,
  spread = 56,
  animationTime = 600,
  timeVariance = 300,
  gooeyness = 0.5,
  wobble = 0.5,
  hoverEffect = true,
  className = '',
  onChange,
}) {
  const prefersReduced = useReducedMotion();
  const rawFilterId = useId();
  const filterId = `gooey-nav-${rawFilterId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const tabRefs = useRef({});
  const burstTimersRef = useRef([]);
  const prevTargetRef = useRef(null);

  const [internalIndex, setInternalIndex] = useState(initialActiveIndex);
  const [hoveredId, setHoveredId] = useState(null);
  const [bursts, setBursts] = useState([]);
  const [wobblePulse, setWobblePulse] = useState(0);
  const [pillPos, setPillPos] = useState({
    left: 4,
    top: 4,
    width: 0,
    height: 36,
    opacity: 0,
  });

  const resolvedActiveId =
    activeId !== undefined
      ? items.some((item) => item.id === activeId)
        ? activeId
        : null
      : items[internalIndex]?.id ?? null;

  const targetId = hoverEffect ? hoveredId ?? resolvedActiveId : resolvedActiveId;

  const syncPillToTab = useCallback((id) => {
    const el = id ? tabRefs.current[id] : null;
    if (!el) {
      setPillPos((prev) => ({ ...prev, opacity: 0 }));
      return;
    }

    setPillPos({
      left: el.offsetLeft,
      top: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
      opacity: 1,
    });
  }, []);

  useEffect(() => {
    syncPillToTab(targetId);
    if (targetId && prevTargetRef.current && prevTargetRef.current !== targetId) {
      setWobblePulse((c) => c + 1);
    }
    prevTargetRef.current = targetId;
  }, [targetId, syncPillToTab]);

  useEffect(() => {
    const handleResize = () => syncPillToTab(targetId);
    window.addEventListener('resize', handleResize);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => syncPillToTab(targetId)).catch(() => {});
    }
    return () => window.removeEventListener('resize', handleResize);
  }, [targetId, syncPillToTab]);

  useEffect(() => {
    return () => {
      burstTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  const spawnGooBurst = useCallback(
    (id) => {
      if (prefersReduced || particleCount <= 0) return;
      const el = tabRefs.current[id];
      if (!el) return;

      const cx = el.offsetLeft + el.offsetWidth / 2;
      const cy = el.offsetTop + el.offsetHeight / 2;
      const halfW = el.offsetWidth * 0.48;
      const halfH = el.offsetHeight * 0.42;

      const isDark = theme === 'dark';
      const primaryFill = isDark ? '#2563EB' : '#1D4ED8';
      const accentFill = isDark ? '#38BDF8' : '#2563EB';

      const particles = Array.from({ length: particleCount }).map((_, idx) => {
        const baseAngle = (idx / particleCount) * Math.PI * 2;
        const angle = baseAngle + randRange(-0.26, 0.26);
        const reach = spread * randRange(0.55, 1.08);
        const tx = Math.cos(angle) * (halfW * 0.65 + reach);
        const ty = Math.sin(angle) * (halfH * 0.65 + reach * 0.72);
        const startX = Math.cos(angle) * (halfW * 0.55);
        const startY = Math.sin(angle) * (halfH * 0.55);
        const pDuration = Math.max(
          260,
          animationTime + randRange(-timeVariance * 0.5, timeVariance * 0.5)
        );
        const diameter = randRange(7, 13);

        return {
          key: `${idx}-${Math.random().toString(36).slice(2, 7)}`,
          startX,
          startY,
          tx,
          ty,
          diameter,
          duration: pDuration / 1000,
          delay: randRange(0, 0.06),
          color: idx % 4 === 0 ? accentFill : primaryFill,
        };
      });

      const burstId = Date.now() + Math.random();
      setBursts((prev) => [...prev.slice(-3), { id: burstId, cx, cy, particles }]);

      const ttl = animationTime + timeVariance + 220;
      const timer = setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== burstId));
      }, ttl);
      burstTimersRef.current.push(timer);
    },
    [prefersReduced, particleCount, spread, animationTime, timeVariance, theme]
  );

  const isDark = theme === 'dark';
  const blurDeviation = Math.max(1.5, 2.8 + gooeyness * 5.2).toFixed(2);
  const pillFill = isDark ? '#2563EB' : '#1D4ED8';
  const paddingSize = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-[13px]';

  return (
    <div
      onMouseLeave={() => {
        if (hoverEffect) setHoveredId(null);
      }}
      onBlur={(e) => {
        if (hoverEffect && !e.currentTarget.contains(e.relatedTarget)) {
          setHoveredId(null);
        }
      }}
      className={`relative hidden lg:flex items-center ${
        frame
          ? 'rounded-full border theme-nav-capsule p-1 shadow-[inset_0_1px_2px_rgba(37,99,235,0.06)]'
          : 'p-1'
      } ${className}`}
    >
      {/* Hidden SVG Gooey Filter Definition */}
      {!prefersReduced ? (
        <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
          <defs>
            <filter
              id={filterId}
              x="-60%"
              y="-140%"
              width="220%"
              height="380%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation={blurDeviation} result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
                result="goo"
              />
            </filter>
          </defs>
        </svg>
      ) : null}

      {/* Underlying Filtered Gooey Pill + Radial Droplets Layer */}
      <div
        aria-hidden="true"
        style={{
          filter: prefersReduced
            ? undefined
            : `url(#${filterId}) drop-shadow(0 8px 18px rgba(37, 99, 235, ${isDark ? 0.45 : 0.34}))`,
        }}
        className="pointer-events-none absolute inset-0 z-0 overflow-visible"
      >
        {/* Sliding & Wobbling Goo Pill */}
        <motion.div
          initial={false}
          animate={{
            left: pillPos.left,
            top: pillPos.top,
            width: pillPos.width,
            height: pillPos.height,
            opacity: pillPos.opacity,
          }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { type: 'spring', stiffness: 360, damping: 26, mass: 0.78 }
          }
          className="absolute"
        >
          <motion.span
            key={wobblePulse}
            initial={
              prefersReduced || wobble <= 0 || wobblePulse === 0
                ? false
                : { scaleX: 1 + 0.16 * wobble, scaleY: 1 - 0.14 * wobble }
            }
            animate={{ scaleX: 1, scaleY: 1 }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { type: 'spring', stiffness: 340, damping: 14 }
            }
            style={{ backgroundColor: pillFill }}
            className="block h-full w-full rounded-full"
          />
        </motion.div>

        {/* Erupting Gooey Droplets per Click Burst */}
        {bursts.map((burst) => (
          <div
            key={burst.id}
            style={{ left: burst.cx, top: burst.cy }}
            className="pointer-events-none absolute h-0 w-0"
          >
            {burst.particles.map((p) => (
              <motion.span
                key={p.key}
                initial={{
                  x: p.startX - p.diameter / 2,
                  y: p.startY - p.diameter / 2,
                  scale: 0.75,
                  opacity: 1,
                }}
                animate={{
                  x: [
                    p.startX - p.diameter / 2,
                    p.tx * 0.7 - p.diameter / 2,
                    p.tx - p.diameter / 2,
                  ],
                  y: [
                    p.startY - p.diameter / 2,
                    p.ty * 0.7 - p.diameter / 2,
                    p.ty - p.diameter / 2,
                  ],
                  scale: [0.85, 1.2, 0.15],
                  opacity: [1, 1, 0],
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  width: p.diameter,
                  height: p.diameter,
                  backgroundColor: p.color,
                }}
                className="absolute block rounded-full"
              />
            ))}
          </div>
        ))}
      </div>

      {/* Crisp Top-Layer Specular Highlight Following Pill (outside blur filter) */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          left: pillPos.left,
          top: pillPos.top,
          width: pillPos.width,
          height: pillPos.height,
          opacity: pillPos.opacity,
        }}
        transition={
          prefersReduced
            ? { duration: 0 }
            : { type: 'spring', stiffness: 360, damping: 26, mass: 0.78 }
        }
        className="pointer-events-none absolute z-[1] rounded-full bg-gradient-to-b from-white/25 via-transparent to-black/10 ring-1 ring-inset ring-white/25"
      />

      {/* Razor-Sharp Text Links (ul stays static so offsetParent matches outer capsule frame) */}
      <ul className="z-10 flex items-center gap-0.5" role="list">
        {items.map((item, idx) => {
          const isPillOver = targetId === item.id;
          const isCurrentSection = resolvedActiveId === item.id;

          return (
            <GooeyNavItem
              key={item.id ?? item.label}
              item={item}
              paddingSize={paddingSize}
              isPillOver={isPillOver}
              isActive={isCurrentSection}
              prefersReduced={prefersReduced}
              tabRef={(el) => {
                if (el) {
                  tabRefs.current[item.id] = el;
                } else {
                  delete tabRefs.current[item.id];
                }
              }}
              onHover={() => {
                if (hoverEffect) setHoveredId(item.id);
              }}
              onSelect={(e) => {
                setInternalIndex(idx);
                spawnGooBurst(item.id);
                onChange?.(idx, item, e);
              }}
            />
          );
        })}
      </ul>
    </div>
  );
}

function GooeyNavItem({
  item,
  paddingSize,
  isPillOver,
  isActive,
  prefersReduced,
  tabRef,
  onHover,
  onSelect,
}) {
  const { ripples, triggerRipple, removeRipple } = useClickRipple();

  return (
    <li
      ref={tabRef}
      onMouseEnter={onHover}
      className="relative flex items-center"
    >
      <MagneticWrap strength={0.14}>
        <a
          href={item.href || `#${item.id}`}
          onFocus={onHover}
          onPointerDown={triggerRipple}
          onClick={onSelect}
          aria-current={isActive ? 'location' : undefined}
          data-cursor="interactive"
          className={`group relative overflow-hidden isolate whitespace-nowrap cursor-pointer ${paddingSize} rounded-full transition-colors duration-200 inline-flex items-center justify-center ${
            isPillOver
              ? 'text-white font-semibold'
              : isActive
                ? 'theme-nav-text-active font-semibold'
                : 'text-ink-body font-medium hover:text-ink-primary'
          }`}
        >
          <RippleLayer
            ripples={ripples}
            onComplete={removeRipple}
            colorClass={isPillOver ? 'bg-white/25' : 'bg-[#2563EB]/20'}
            ringClass={isPillOver ? 'border-2 border-white/60' : 'border-2 border-[#3B82F6]/65'}
          />
          {prefersReduced ? (
            <span className="pointer-events-none relative z-10 leading-none">{item.label}</span>
          ) : (
            <span className="pointer-events-none relative z-10 inline-flex overflow-hidden leading-none transition-transform duration-150 group-active:scale-95">
              <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
                {item.label}
              </span>
              <span
                aria-hidden="true"
                className={`absolute inset-0 inline-block translate-y-full font-semibold transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 ${
                  isPillOver ? 'text-white' : 'theme-accent-bright'
                }`}
              >
                {item.label}
              </span>
            </span>
          )}
        </a>
      </MagneticWrap>
    </li>
  );
}
