import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, animate } from 'framer-motion';
import { MessageCircle } from 'lucide-react';

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Interactive Elastic Slingshot Launch Button (ReactBits SlingButton inspired):
 * - Pull back past `armAt` in any direction (`axis="any"`) to stretch two anchored
 *   elastic bands, see live tension ring & Armed indicator, and release to launch
 *   with overshoot (`flight`), damped recoil (`recoil`), and directional particle burst.
 * - Supports quick tap/click (`tapSends`) as an accessible instant-launch shortcut.
 */
export default function SlingButton({
  onSend,
  icon: Icon = MessageCircle,
  size = 56,
  strokeWidth = 3,
  armAt = 48,
  maxPull = 160,
  launchSpeed = 2600,
  recoil = 0.2,
  flight = 120,
  particles = 14,
  spread = 60,
  axis = 'any',
  tapSends = true,
  disabled = false,
  ariaLabel = 'Pull or tap to launch',
  scrollProgress = null,
  onStatusChange,
}) {
  const prefersReduced = useReducedMotion();
  const wellRef = useRef(null);
  const timerIdsRef = useRef([]);

  const pullX = useMotionValue(0);
  const pullY = useMotionValue(0);

  const [pullState, setPullState] = useState({
    dragging: false,
    dist: 0,
    armed: false,
    dx: 0,
    dy: 0,
  });
  const [bursts, setBursts] = useState([]);

  const dragMeta = useRef({
    active: false,
    startClientX: 0,
    startClientY: 0,
    dx: 0,
    dy: 0,
    dist: 0,
    armed: false,
  });

  useEffect(() => {
    onStatusChange?.({
      dragging: pullState.dragging,
      armed: pullState.armed,
    });
  }, [pullState.dragging, pullState.armed, onStatusChange]);

  useEffect(() => {
    return () => {
      timerIdsRef.current.forEach(clearTimeout);
    };
  }, []);

  const spawnParticleBurst = useCallback(
    (dirX, dirY) => {
      if (prefersReduced || particles <= 0) return;

      const baseAngle = Math.atan2(dirY, dirX);
      const spreadRad = (spread * Math.PI) / 180;
      const items = Array.from({ length: particles }).map((_, idx) => {
        const angle = baseAngle + randRange(-spreadRad * 0.5, spreadRad * 0.5);
        const travel = randRange(flight * 0.45, flight * 1.15);
        const diameter = randRange(4.5, 9);
        const colors = ['#2563EB', '#38BDF8', '#1D4ED8', '#10B981', '#93C5FD'];

        return {
          key: `${idx}-${Math.random().toString(36).slice(2, 7)}`,
          tx: Math.cos(angle) * travel,
          ty: Math.sin(angle) * travel,
          diameter,
          color: colors[idx % colors.length],
          duration: randRange(0.42, 0.72),
          delay: randRange(0, 0.05),
        };
      });

      const burstId = Date.now() + Math.random();
      setBursts((prev) => [...prev.slice(-3), { id: burstId, items }]);

      const tid = setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== burstId));
      }, 850);
      timerIdsRef.current.push(tid);
    },
    [prefersReduced, particles, spread, flight]
  );

  const launchShot = useCallback(
    async (dirX, dirY) => {
      const len = Math.hypot(dirX, dirY) || 1;
      const ux = dirX / len;
      const uy = dirY / len;

      // Fire synchronously inside pointer/tap gesture so browser doesn't block popups
      onSend?.();
      spawnParticleBurst(ux, uy);

      if (prefersReduced) {
        pullX.set(0);
        pullY.set(0);
        return;
      }

      const shootTime = Math.max(0.11, Math.min(0.24, flight / Math.max(launchSpeed, 600) + 0.09));
      const targetX = ux * flight;
      const targetY = uy * flight;

      await Promise.all([
        animate(pullX, targetX, { duration: shootTime, ease: [0.22, 1, 0.36, 1] }),
        animate(pullY, targetY, { duration: shootTime, ease: [0.22, 1, 0.36, 1] }),
      ]);

      const damping = Math.max(10, Math.round(24 - recoil * 28));
      animate(pullX, 0, { type: 'spring', stiffness: 360, damping });
      animate(pullY, 0, { type: 'spring', stiffness: 360, damping });
    },
    [onSend, spawnParticleBurst, prefersReduced, flight, launchSpeed, recoil, pullX, pullY]
  );

  const handlePointerDown = (e) => {
    if (disabled) return;
    if (e.button !== undefined && e.button !== 0) return;

    e.currentTarget.setPointerCapture?.(e.pointerId);
    pullX.stop();
    pullY.stop();

    dragMeta.current = {
      active: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      dx: 0,
      dy: 0,
      dist: 0,
      armed: false,
    };

    setPullState({ dragging: true, dist: 0, armed: false, dx: 0, dy: 0 });
  };

  const handlePointerMove = (e) => {
    const meta = dragMeta.current;
    if (!meta.active || prefersReduced) return;

    let rawDx = e.clientX - meta.startClientX;
    let rawDy = e.clientY - meta.startClientY;

    if (axis === 'x') rawDy = 0;
    else if (axis === 'y') rawDx = 0;

    const rawDist = Math.hypot(rawDx, rawDy);
    const clampedDist =
      rawDist <= maxPull
        ? rawDist
        : maxPull + (rawDist - maxPull) * 0.16;

    const scale = rawDist > 0 ? Math.min(clampedDist, maxPull * 1.12) / rawDist : 0;
    const dx = rawDx * scale;
    const dy = rawDy * scale;
    const dist = Math.hypot(dx, dy);
    const armed = dist >= armAt;

    meta.dx = dx;
    meta.dy = dy;
    meta.dist = dist;
    meta.armed = armed;

    pullX.set(dx);
    pullY.set(dy);
    setPullState({ dragging: true, dist, armed, dx, dy });
  };

  const handlePointerUp = () => {
    const meta = dragMeta.current;
    if (!meta.active) return;
    meta.active = false;

    const { dx, dy, dist, armed } = meta;
    setPullState({ dragging: false, dist: 0, armed: false, dx: 0, dy: 0 });

    if (armed) {
      // Launch in the exact opposite direction of pull!
      launchShot(-dx, -dy);
    } else if (dist < 8 && tapSends) {
      // Quick crisp tap launches diagonally upward-right
      launchShot(0.76, -0.65);
    } else {
      animate(pullX, 0, { type: 'spring', stiffness: 420, damping: 24 });
      animate(pullY, 0, { type: 'spring', stiffness: 420, damping: 24 });
    }
  };

  const center = size / 2;
  const dist = pullState.dist;
  const hasPull = dist > 2;
  const ux = hasPull ? pullState.dx / dist : 0;
  const uy = hasPull ? pullState.dy / dist : 1;
  // Normal vector perpendicular to pull angle keeps twin bands untangled in 360 degrees
  const nx = -uy;
  const ny = ux;
  const anchorRadius = size * 0.44;
  const ax1 = center + nx * anchorRadius;
  const ay1 = center + ny * anchorRadius;
  const ax2 = center - nx * anchorRadius;
  const ay2 = center - ny * anchorRadius;
  const pocketX = center + pullState.dx - ux * (size * 0.16);
  const pocketY = center + pullState.dy - uy * (size * 0.16);

  const armProgress = Math.min(dist / Math.max(armAt, 1), 1);
  const bandStrokeColor = pullState.armed ? '#38BDF8' : '#2563EB';
  const ringCircumference = 2 * Math.PI * (center - 2);

  return (
    <div
      ref={wellRef}
      style={{ width: size, height: size }}
      className="relative shrink-0 select-none overflow-visible"
    >
      {/* Anchored Launch Well + Tension Arc Ring */}
      <div
        aria-hidden="true"
        className={`theme-sling-well relative h-full w-full rounded-full border-2 transition-transform duration-200 ${
          pullState.dragging ? 'scale-95' : 'scale-100'
        }`}
      >
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="pointer-events-none absolute -inset-[2px] h-[calc(100%+4px)] w-[calc(100%+4px)] -rotate-90"
        >
          <circle
            cx={center}
            cy={center}
            r={center - 2}
            fill="none"
            stroke={pullState.armed ? '#38BDF8' : '#2563EB'}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringCircumference * (1 - armProgress)}
            style={{ opacity: hasPull ? 0.95 : 0, transition: 'stroke-dashoffset 60ms linear' }}
          />
        </svg>
      </div>

      {/* Dual Elastic Slingshot Bands SVG */}
      {hasPull && !prefersReduced ? (
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${size} ${size}`}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
        >
          <line
            x1={ax1}
            y1={ay1}
            x2={pocketX}
            y2={pocketY}
            stroke={bandStrokeColor}
            strokeWidth={Math.max(1.8, strokeWidth - armProgress * 0.9)}
            strokeLinecap="round"
          />
          <line
            x1={ax2}
            y1={ay2}
            x2={pocketX}
            y2={pocketY}
            stroke={bandStrokeColor}
            strokeWidth={Math.max(1.8, strokeWidth - armProgress * 0.9)}
            strokeLinecap="round"
          />
          <circle cx={ax1} cy={ay1} r={3.2} fill={bandStrokeColor} />
          <circle cx={ax2} cy={ay2} r={3.2} fill={bandStrokeColor} />
        </svg>
      ) : null}

      {/* Particle Eruption Layer */}
      {bursts.map((burst) => (
        <div
          key={burst.id}
          aria-hidden="true"
          style={{ left: center, top: center }}
          className="pointer-events-none absolute z-30 h-0 w-0"
        >
          {burst.items.map((p) => (
            <motion.span
              key={p.key}
              initial={{ x: -p.diameter / 2, y: -p.diameter / 2, scale: 0.9, opacity: 1 }}
              animate={{
                x: p.tx - p.diameter / 2,
                y: p.ty - p.diameter / 2,
                scale: [1.1, 0.7, 0],
                opacity: [1, 0.9, 0],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ width: p.diameter, height: p.diameter, backgroundColor: p.color }}
              className="absolute block rounded-full"
            />
          ))}
        </div>
      ))}

      {/* Draggable / Tappable Launchpad Sphere */}
      <motion.button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            launchShot(0.76, -0.65);
          }
        }}
        whileHover={prefersReduced || pullState.dragging ? undefined : { scale: 1.07 }}
        style={{
          width: size,
          height: size,
          x: pullX,
          y: pullY,
        }}
        data-cursor="interactive"
        data-cursor-label={pullState.armed ? 'Launch' : 'Drag'}
        className={`absolute inset-0 z-20 flex items-center justify-center rounded-full border-2 touch-none select-none transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
          pullState.dragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${pullState.armed ? 'theme-sling-pad-armed scale-105' : 'theme-sling-pad'}`}
      >
        <Icon className="relative z-10 h-5 w-5" aria-hidden="true" />
        {scrollProgress ? (
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${size} ${size}`}
            style={{ opacity: hasPull ? 0 : 1, transition: 'opacity 150ms ease' }}
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          >
            <circle
              cx={center}
              cy={center}
              r={center - 6}
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.14"
              strokeWidth="2.5"
            />
            <motion.circle
              cx={center}
              cy={center}
              r={center - 6}
              fill="none"
              stroke="#2F6BFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              style={{ pathLength: scrollProgress }}
            />
          </svg>
        ) : null}
      </motion.button>
    </div>
  );
}
