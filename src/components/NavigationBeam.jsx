import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  Award,
  Briefcase,
  Cpu,
  GraduationCap,
  Home,
  Mail,
  User,
} from 'lucide-react';

const SECTION_ICONS = {
  home: Home,
  about: User,
  education: GraduationCap,
  projects: Briefcase,
  skills: Cpu,
  certifications: Award,
  contact: Mail,
};

/**
 * Signature White & Blue Curved Beam + Tilted Dashed Icon Shuttle transition.
 * Flights smoothly from any clicked nav item or CTA along an arc to the target section heading.
 */
export default function NavigationBeam({ beamRequest, onComplete }) {
  const prefersReduced = useReducedMotion();
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const glowPathRef = useRef(null);
  const shuttleRef = useRef(null);
  const burstRef = useRef(null);

  useEffect(() => {
    if (!beamRequest || prefersReduced) {
      if (beamRequest && onComplete) onComplete();
      return;
    }

    const { targetId, startX, startY } = beamRequest;
    const flightDuration = 860;
    const fadeDuration = 340;
    const totalDuration = flightDuration + fadeDuration;
    const startTime = performance.now();

    let rafId;
    let arrivalTriggered = false;

    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

    const getEndpoint = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const targetEl = document.querySelector(`[data-section-beam="${targetId}"]`);

      if (!targetEl) {
        return {
          ex: clamp(vw * 0.22, 56, vw - 56),
          ey: clamp(vh * 0.28, 120, vh - 100),
        };
      }

      const rect = targetEl.getBoundingClientRect();
      const targetX = clamp(rect.left + Math.min(rect.width * 0.26, 130), 44, vw - 44);
      const minY = targetId === 'home' ? 130 : 145;
      const targetY = clamp(rect.top + 72, minY, vh - 96);

      return { ex: targetX, ey: targetY };
    };

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = clamp(elapsed / flightDuration, 0, 1);
      const eased = easeInOutCubic(progress);

      const { ex, ey } = getEndpoint();
      const sx = startX;
      const sy = startY;
      const vw = window.innerWidth;

      // Graceful sweeping Bezier arc bowing cleanly toward the open canvas side
      const dy = ey - sy;
      const bowDirection = sx >= ex ? 1 : -1;
      const bowAmount = Math.min(vw * 0.14, 115) * (dy >= 0 ? bowDirection : -bowDirection);
      const cx = (sx + ex) / 2 + bowAmount;
      const cy = (sy + ey) / 2 + (dy >= 0 ? 18 : -18);

      const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;

      const pathEl = pathRef.current;
      const glowEl = glowPathRef.current;
      const shuttleEl = shuttleRef.current;
      const burstEl = burstRef.current;

      if (pathEl && glowEl) {
        pathEl.setAttribute('d', d);
        glowEl.setAttribute('d', d);

        const len = Math.max(pathEl.getTotalLength(), 1);
        const tailProgress =
          elapsed <= flightDuration
            ? Math.max(0, (eased - 0.58) * 0.55)
            : clamp((elapsed - flightDuration) / fadeDuration, 0, 1);

        const headPos = eased * len;
        const tailPos = Math.min(
          headPos,
          (0.24 * Math.pow(tailProgress, 0.9) +
            (elapsed > flightDuration ? tailProgress * 0.76 : 0)) *
            len
        );
        const visibleLen = Math.max(0, headPos - tailPos);

        const dashArray = `${visibleLen.toFixed(1)} ${len.toFixed(1)}`;
        const dashOffset = (-tailPos).toFixed(1);

        pathEl.style.strokeDasharray = dashArray;
        pathEl.style.strokeDashoffset = dashOffset;
        glowEl.style.strokeDasharray = dashArray;
        glowEl.style.strokeDashoffset = dashOffset;

        const strokeOpacity =
          elapsed <= flightDuration
            ? 1
            : clamp(1 - (elapsed - flightDuration) / fadeDuration, 0, 1);
        pathEl.style.opacity = String(strokeOpacity);
        glowEl.style.opacity = String(strokeOpacity * 0.45);
      }

      if (shuttleEl) {
        const oneMinus = 1 - eased;
        const bx = oneMinus * oneMinus * sx + 2 * oneMinus * eased * cx + eased * eased * ex;
        const by = oneMinus * oneMinus * sy + 2 * oneMinus * eased * cy + eased * eased * ey;

        const tilt = -6 - 10 * eased;
        const entryFade = clamp(progress / 0.14, 0, 1);
        const exitFade =
          elapsed <= flightDuration
            ? 1
            : clamp(1 - (elapsed - flightDuration) / (fadeDuration * 0.85), 0, 1);
        const scale =
          elapsed <= flightDuration
            ? 0.58 + 0.46 * Math.sin(Math.min(progress * 1.15, 1) * (Math.PI / 2))
            : 1.04 + 0.12 * ((elapsed - flightDuration) / fadeDuration);

        shuttleEl.style.opacity = String(Math.min(entryFade, exitFade));
        shuttleEl.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${tilt.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      }

      if (elapsed >= flightDuration - 80 && !arrivalTriggered) {
        arrivalTriggered = true;
        window.dispatchEvent(
          new CustomEvent('loga:section-arrive', { detail: { id: targetId } })
        );
      }

      if (burstEl) {
        if (elapsed >= flightDuration - 80) {
          const burstProgress = clamp(
            (elapsed - (flightDuration - 80)) / (fadeDuration + 80),
            0,
            1
          );
          const burstScale = 0.45 + burstProgress * 1.75;
          const burstOpacity = clamp((1 - burstProgress) * 0.9, 0, 1);
          burstEl.style.opacity = String(burstOpacity);
          burstEl.style.transform = `translate3d(${ex.toFixed(1)}px, ${ey.toFixed(1)}px, 0) translate(-50%, -50%) scale(${burstScale.toFixed(3)})`;
        } else {
          burstEl.style.opacity = '0';
        }
      }

      if (elapsed < totalDuration) {
        rafId = requestAnimationFrame(tick);
      } else {
        onComplete?.();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [beamRequest, prefersReduced, onComplete]);

  if (!beamRequest || prefersReduced) return null;

  const Icon = SECTION_ICONS[beamRequest.targetId] || User;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[92] overflow-hidden"
    >
      {/* Curved Glowing Blue Beam SVG */}
      <svg ref={svgRef} className="h-full w-full">
        <defs>
          <linearGradient id="logaBeamGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <filter id="logaBeamBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>

        <path
          ref={glowPathRef}
          fill="none"
          stroke="#3B82F6"
          strokeWidth="6.5"
          strokeLinecap="round"
          filter="url(#logaBeamBlur)"
          style={{ opacity: 0 }}
        />
        <path
          ref={pathRef}
          fill="none"
          stroke="url(#logaBeamGradient)"
          strokeWidth="2.5"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
      </svg>

      {/* Arrival Sonic Shockwave Ring */}
      <div
        ref={burstRef}
        style={{ opacity: 0, left: 0, top: 0 }}
        className="absolute h-20 w-20 rounded-full border-2 border-[#38BDF8] bg-[#2563EB]/10 shadow-[0_0_32px_rgba(37,99,235,0.45)] will-change-transform"
      />

      {/* Flying Tilted Dashed Outer Frame + Frosted Blue Inner Icon Badge */}
      <div
        ref={shuttleRef}
        style={{ opacity: 0, left: 0, top: 0 }}
        className="absolute will-change-transform"
      >
        <div className="rounded-[20px] border-2 border-dashed border-[#3B82F6]/85 theme-beam-outer p-1.5 backdrop-blur-md shadow-[0_14px_38px_-6px_rgba(37,99,235,0.45)]">
          <div className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-[#2563EB]/70 theme-beam-inner shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_18px_rgba(59,130,246,0.4)]">
            <Icon className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
