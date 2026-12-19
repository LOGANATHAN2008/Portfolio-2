import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import LiveUsersNow from './LiveUsersNow';
import { RippleLayer, useClickRipple } from './RippleLayer';

/**
 * Holographic 3D Interactive Profile Card (ReactBits ProfileCard inspired):
 * - Smooth spring-damped 3D tilt, pointer parallax depth, iridescent holographic foil,
 *   radial glare spotlight, floating brand badges, and bottom glass status/contact dock.
 */
export default function ProfileCard({
  name = 'Loganathan M',
  title = 'BCA · Web & AI',
  handle = 'book.loganathanm.in',
  handleUrl,
  status = 'Online',
  contactText = 'Contact',
  avatarUrl,
  avatarAlt,
  badgeImage,
  badgeText = 'Loga ML',
  tagText = 'BCA · DSU',
  holo = 0.8,
  glare = 0.5,
  tiltStrength = 12,
  parallax = 8,
  radius = 24,
  enableTilt = true,
  intro = true,
  showUserInfo = true,
  enableMobileTilt = false,
  theme = 'light',
  onContactClick,
}) {
  const prefersReduced = useReducedMotion();
  const shellRef = useRef(null);
  const animState = useRef({
    currentX: 50,
    currentY: 50,
    targetX: 50,
    targetY: 50,
    hover: 0,
    targetHover: 0,
  });
  const { ripples, triggerRipple, removeRipple } = useClickRipple();
  const {
    ripples: btnRipples,
    triggerRipple: triggerBtnRipple,
    removeRipple: removeBtnRipple,
  } = useClickRipple();

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    shell.style.setProperty('--pc-holo-strength', String(holo));
    shell.style.setProperty('--pc-glare-strength', String(glare));

    if (prefersReduced || !enableTilt) return;

    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isCoarsePointer && !enableMobileTilt) return;

    let rafId;

    const updateVars = () => {
      const st = animState.current;
      st.currentX += (st.targetX - st.currentX) * 0.14;
      st.currentY += (st.targetY - st.currentY) * 0.14;
      st.hover += (st.targetHover - st.hover) * 0.12;

      const normX = (st.currentX - 50) / 50; // -1 .. 1
      const normY = (st.currentY - 50) / 50; // -1 .. 1

      const rx = (normX * tiltStrength * st.hover).toFixed(2);
      const ry = (-normY * tiltStrength * st.hover).toFixed(2);
      const imgX = (-normX * parallax * st.hover).toFixed(2);
      const imgY = (-normY * parallax * st.hover).toFixed(2);
      const bgX = (50 + normX * 28).toFixed(2);
      const bgY = (50 + normY * 28).toFixed(2);

      shell.style.setProperty('--pc-rx', `${rx}deg`);
      shell.style.setProperty('--pc-ry', `${ry}deg`);
      shell.style.setProperty('--pc-px', `${st.currentX.toFixed(1)}%`);
      shell.style.setProperty('--pc-py', `${st.currentY.toFixed(1)}%`);
      shell.style.setProperty('--pc-bg-x', `${bgX}%`);
      shell.style.setProperty('--pc-bg-y', `${bgY}%`);
      shell.style.setProperty('--pc-img-x', `${imgX}px`);
      shell.style.setProperty('--pc-img-y', `${imgY}px`);
      shell.style.setProperty('--pc-hover', st.hover.toFixed(3));

      rafId = requestAnimationFrame(updateVars);
    };

    rafId = requestAnimationFrame(updateVars);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced, enableTilt, enableMobileTilt, holo, glare, tiltStrength, parallax]);

  const handlePointerMove = (e) => {
    const shell = shellRef.current;
    if (!shell || prefersReduced || !enableTilt) return;
    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isCoarsePointer && !enableMobileTilt) return;

    const rect = shell.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));

    animState.current.targetX = px;
    animState.current.targetY = py;
    animState.current.targetHover = 1;
  };

  const handlePointerLeave = () => {
    animState.current.targetX = 50;
    animState.current.targetY = 50;
    animState.current.targetHover = 0;
  };

  const isDarkTheme = theme === 'dark';

  return (
    <motion.div
      initial={
        intro && !prefersReduced
          ? { opacity: 0, y: 26, scale: 0.95 }
          : { opacity: 1 }
      }
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1100 }}
      className="relative group"
    >
      {/* Ambient Behind-Card Glow */}
      <div
        aria-hidden="true"
        style={{ borderRadius: `${radius + 6}px` }}
        className={`pointer-events-none absolute -inset-2 blur-2xl opacity-50 group-hover:opacity-85 transition-opacity duration-500 ${
          isDarkTheme
            ? 'bg-gradient-to-tr from-[#1D4ED8]/45 via-[#38BDF8]/30 to-[#60A5FA]/35'
            : 'bg-gradient-to-tr from-[#93C5FD]/55 via-[#3B82F6]/30 to-[#BAE6FD]/55'
        }`}
      />

      {/* 3D Tilt Shell */}
      <div
        ref={shellRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={triggerRipple}
        style={{ borderRadius: `${radius}px` }}
        className="profile-card-shell profile-card-surface relative aspect-[4/4.85] w-full overflow-hidden cursor-pointer select-none"
      >
        <RippleLayer
          ripples={ripples}
          onComplete={removeRipple}
          colorClass="bg-[#38BDF8]/25"
          ringClass="border-2 border-[#60A5FA]/80"
        />

        {/* Parallax Portrait Layer */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={avatarUrl}
            alt={avatarAlt || name}
            loading="eager"
            className="profile-card-portrait h-full w-full object-cover object-top"
          />
        </div>

        {/* Iridescent Holographic Shimmer + Pattern */}
        {!prefersReduced ? (
          <>
            <div aria-hidden="true" className="profile-card-holo pointer-events-none absolute inset-0" />
            <div aria-hidden="true" className="profile-card-pattern pointer-events-none absolute inset-0" />
            <div aria-hidden="true" className="profile-card-glare pointer-events-none absolute inset-0" />
          </>
        ) : null}

        {/* Top Chrome Pills */}
        <div className="relative z-10 flex items-center justify-between gap-2 p-4 sm:p-5">
          <div className="glass-card-strong inline-flex items-center gap-2 rounded-full pl-1.5 pr-3.5 py-1 shadow-sm">
            {badgeImage ? (
              <img
                src={badgeImage}
                alt={badgeText}
                className="h-6 w-6 rounded-full object-cover border theme-elevated-logo"
              />
            ) : null}
            <span className="font-accent text-xs font-bold text-ink-primary">{badgeText}</span>
          </div>

          <span className="glass-card-strong rounded-full px-3 py-1 font-accent text-[11px] font-bold theme-accent-royal shadow-sm">
            {tagText}
          </span>
        </div>

        {/* Floating Theme-Aware Glass Identity + User Info Dock */}
        <div className="absolute inset-x-0 bottom-0 z-10 p-3.5 sm:p-4">
          <div className="theme-profile-dock rounded-2xl border p-3.5 sm:p-4 backdrop-blur-xl transition-colors duration-300">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate font-display text-base sm:text-lg font-extrabold tracking-tight text-ink-primary">
                  {name}
                </h3>
                <p className="mt-0.5 truncate font-sans text-xs font-medium text-ink-body">
                  {title}
                </p>
              </div>
            </div>

            {showUserInfo ? (
              <div className="theme-profile-dock-divider mt-3 flex items-center justify-between gap-2.5 border-t pt-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {badgeImage ? (
                    <img
                      src={badgeImage}
                      alt={`${name} monogram`}
                      className="h-8 w-8 shrink-0 rounded-full object-cover border theme-elevated-logo"
                    />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    {handleUrl ? (
                      <a
                        href={handleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        className="block truncate font-mono text-xs font-bold text-ink-primary hover:text-accent-electric transition-colors"
                      >
                        {handle}
                      </a>
                    ) : (
                      <p className="truncate font-mono text-xs font-bold text-ink-primary">
                        {handle}
                      </p>
                    )}
                    <LiveUsersNow compact className="mt-0.5" />
                  </div>
                </div>

                <motion.button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    triggerBtnRipple(e);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onContactClick?.(e.currentTarget);
                  }}
                  whileHover={prefersReduced ? undefined : { scale: 1.04 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                  data-cursor="interactive"
                  className="relative overflow-hidden shrink-0 inline-flex items-center gap-1 rounded-xl bg-[#1D4ED8] bg-gradient-to-r from-[#0A1B4D] via-[#1D4ED8] to-[#2F6BFF] px-3.5 py-2 font-display text-xs font-bold text-white shadow-[0_10px_24px_-6px_rgba(37,99,235,0.45)] hover:shadow-[0_14px_28px_-6px_rgba(37,99,235,0.6)] transition-shadow cursor-pointer"
                >
                  <RippleLayer
                    ripples={btnRipples}
                    onComplete={removeBtnRipple}
                    colorClass="bg-white/30"
                  />
                  <span className="relative z-10">{contactText}</span>
                  <ArrowUpRight className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                </motion.button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
