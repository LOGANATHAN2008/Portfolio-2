import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { FESTIVAL_PRESETS, usePortfolio } from '../context/PortfolioContext';

const INTENSITY_COUNTS = {
  subtle: 22,
  medium: 42,
  festive: 68,
};

/**
 * Lightweight Canvas2D Festive Particle Overlay (sparkles, snow, confetti, petals).
 * Strictly pointer-events-none and pauses automatically when reduced motion is preferred.
 */
export default function FestivalOverlay() {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef(null);
  const { settings } = usePortfolio();

  const festival = settings.festival || {};
  const enabled = Boolean(festival.enabled && festival.effect && festival.effect !== 'none' && !prefersReduced);
  const preset = FESTIVAL_PRESETS.find((f) => f.id === festival.preset) || FESTIVAL_PRESETS[0];

  useEffect(() => {
    if (!enabled) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize, { passive: true });

    const count = INTENSITY_COUNTS[festival.intensity] || 42;
    const palette = preset.colors || ['#2F6BFF', '#38BDF8', '#FBBF24'];

    const particles = Array.from({ length: count }).map((_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: festival.effect === 'snow' ? 2 + Math.random() * 3.5 : 3 + Math.random() * 5,
      vx: (Math.random() - 0.5) * (festival.effect === 'confetti' ? 1.2 : 0.7),
      vy:
        festival.effect === 'sparkles'
          ? 0.35 + Math.random() * 0.75
          : 0.7 + Math.random() * 1.45,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.06,
      alpha: 0.45 + Math.random() * 0.45,
      color: palette[idx % palette.length],
    }));

    let rafId;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx + Math.sin(p.y * 0.012) * 0.35;
        p.y += p.vy;
        p.angle += p.spin;

        if (p.y > height + 16) {
          p.y = -14;
          p.x = Math.random() * width;
        }
        if (p.x > width + 16) p.x = -12;
        if (p.x < -16) p.x = width + 12;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (festival.effect === 'snow') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (festival.effect === 'sparkles') {
          const s = p.size * 1.3;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.32, -s * 0.32);
          ctx.lineTo(s, 0);
          ctx.lineTo(s * 0.32, s * 0.32);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.32, s * 0.32);
          ctx.lineTo(-s, 0);
          ctx.lineTo(-s * 0.32, -s * 0.32);
          ctx.closePath();
          ctx.fill();
        } else if (festival.effect === 'petals') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.15, p.size * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.7, -p.size * 0.4, p.size * 1.4, p.size * 0.8);
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [enabled, festival.effect, festival.intensity, preset.colors]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70]"
    />
  );
}
