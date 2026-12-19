import { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, RotateCcw, Send } from 'lucide-react';
import { RippleLayer, useClickRipple } from './RippleLayer';

/**
 * Interactive Origami FoldSend Button (ReactBits FoldSend inspired):
 * - Idle: Full-width editorial gradient pill ("Send Message") with hover sheen & click ripple.
 * - Folding (foldDuration): Contracts smoothly while 3D origami triangular flaps crease inward
 *   to reveal a faceted multi-tone blue/white SVG paper airplane.
 * - Pending ("Sending"): Paper plane hovers smoothly until async delivery settles.
 * - Flight (flightDuration): Plane banks upward along an arcing sky-blue dashed SVG contrail.
 * - Success / Error (resetDelay): Morphs smoothly into successColor ("Sent") or errorColor ("Try again")
 *   before gracefully unfolding back to idle.
 */
export default function FoldSend({
  actionRef,
  onBeforeSend,
  onSend,
  onError,
  label = 'Send Message',
  pendingLabel = 'Sending',
  successLabel = 'Sent',
  retryLabel = 'Try again',
  background = 'linear-gradient(135deg, #0A1B4D 0%, #1D4ED8 48%, #2F6BFF 100%)',
  color = '#FAFAFA',
  successColor = '#8CD8B6',
  errorColor = '#F29B91',
  width,
  height = 52,
  radius = 16,
  foldDuration = 480,
  flightDuration = 570,
  resetDelay = 1700,
  disabled = false,
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState('idle');
  const [nudge, setNudge] = useState(0);
  const timersRef = useRef([]);
  const mountedRef = useRef(true);
  const { ripples, triggerRipple, removeRipple } = useClickRipple(disabled || phase !== 'idle');

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const wait = useCallback(
    (ms) =>
      new Promise((resolve) => {
        const id = setTimeout(resolve, ms);
        timersRef.current.push(id);
      }),
    []
  );

  const scheduleReset = useCallback(() => {
    const id = setTimeout(() => {
      if (mountedRef.current) setPhase('idle');
    }, resetDelay);
    timersRef.current.push(id);
  }, [resetDelay]);

  const handleTrigger = useCallback(async () => {
    if (disabled) return;
    if (phase !== 'idle' && phase !== 'error') return;

    if (onBeforeSend) {
      const canProceed = onBeforeSend();
      if (canProceed === false) {
        setNudge((n) => n + 1);
        return;
      }
    }

    if (prefersReduced) {
      setPhase('pending');
      try {
        await onSend?.();
        if (!mountedRef.current) return;
        setPhase('success');
        scheduleReset();
      } catch (err) {
        if (!mountedRef.current) return;
        onError?.(err);
        setPhase('error');
        scheduleReset();
      }
      return;
    }

    setPhase('folding');
    const foldTimer = wait(foldDuration);
    let sendSettled = false;
    const sendPromise = Promise.resolve().then(() => onSend?.());
    sendPromise.then(
      () => {
        sendSettled = true;
      },
      () => {
        sendSettled = true;
      }
    );

    try {
      await foldTimer;
      if (!mountedRef.current) return;

      if (!sendSettled) {
        setPhase('pending');
      }

      await sendPromise;
      if (!mountedRef.current) return;

      setPhase('flight');
      await wait(flightDuration);
      if (!mountedRef.current) return;

      setPhase('success');
      scheduleReset();
    } catch (err) {
      await foldTimer.catch(() => {});
      if (!mountedRef.current) return;
      onError?.(err);
      setPhase('error');
      scheduleReset();
    }
  }, [disabled, phase, onBeforeSend, onSend, onError, prefersReduced, foldDuration, flightDuration, wait, scheduleReset]);

  useImperativeHandle(
    actionRef,
    () => ({
      trigger: handleTrigger,
    }),
    [handleTrigger]
  );

  const isCompactStage = phase === 'folding' || phase === 'pending' || phase === 'flight';

  const resolvedBackground =
    phase === 'success'
      ? successColor
      : phase === 'error'
        ? errorColor
        : phase === 'folding' || phase === 'pending' || phase === 'flight'
          ? 'linear-gradient(135deg, #1D4ED8 0%, #2563EB 60%, #38BDF8 100%)'
          : background;

  const resolvedTextColor =
    phase === 'success'
      ? '#063B27'
      : phase === 'error'
        ? '#450A0A'
        : color;

  const shellTargetStyle = {
    width: isCompactStage ? `${height + 8}px` : width ? `${width}px` : '100%',
    height: `${height}px`,
    borderRadius: isCompactStage ? `${Math.ceil((height + 8) / 2)}px` : `${radius}px`,
  };

  return (
    <div className={`relative flex justify-center w-full overflow-visible ${className}`}>
      {/* Parabolic Curved Sky-Blue Dashed Contrail on Takeoff */}
      <AnimatePresence>
        {phase === 'flight' && !prefersReduced ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 220 110"
            className="pointer-events-none absolute left-1/2 bottom-2 -translate-x-1/4 w-[220px] h-[110px] overflow-visible z-20"
          >
            <motion.path
              d="M 10 92 Q 86 78 168 14"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="5 6"
              initial={{ pathLength: 0, opacity: 0.9 }}
              animate={{ pathLength: 1, opacity: 0 }}
              transition={{ duration: flightDuration / 1000, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
        ) : null}
      </AnimatePresence>

      {/* Main Animated Morphing Button / Origami Dock */}
      <motion.button
        type="button"
        disabled={disabled || phase === 'folding' || phase === 'pending' || phase === 'flight'}
        onPointerDown={(e) => {
          if (phase === 'idle') triggerRipple(e);
        }}
        onClick={handleTrigger}
        animate={{
          width: shellTargetStyle.width,
          height: shellTargetStyle.height,
          borderRadius: shellTargetStyle.borderRadius,
          x: nudge > 0 && phase === 'idle' ? [0, -6, 6, -4, 4, 0] : 0,
        }}
        whileHover={
          prefersReduced || disabled || phase !== 'idle'
            ? undefined
            : { y: -2, scale: 1.01 }
        }
        whileTap={
          prefersReduced || disabled || phase !== 'idle'
            ? undefined
            : { scale: 0.97 }
        }
        transition={{
          width: { duration: (foldDuration * 0.85) / 1000, ease: [0.22, 1, 0.36, 1] },
          borderRadius: { duration: (foldDuration * 0.85) / 1000, ease: [0.22, 1, 0.36, 1] },
          x: { duration: 0.35 },
          type: 'spring',
          stiffness: 380,
          damping: 26,
        }}
        style={{
          background: resolvedBackground,
          color: resolvedTextColor,
        }}
        data-cursor="interactive"
        className={`btn-sheen-target relative overflow-visible inline-flex items-center justify-center font-display text-sm sm:text-base font-semibold select-none transition-shadow duration-300 cursor-pointer disabled:cursor-default ${
          phase === 'success'
            ? 'shadow-[0_12px_28px_-6px_rgba(140,216,182,0.55)]'
            : phase === 'error'
              ? 'shadow-[0_12px_28px_-6px_rgba(242,155,145,0.55)]'
              : 'shadow-[0_14px_34px_-8px_rgba(37,99,235,0.48)] hover:shadow-[0_18px_40px_-8px_rgba(37,99,235,0.62)]'
        }`}
      >
        {/* Clipped Sheen + Click Ripple Surface */}
        <span
          aria-hidden="true"
          style={{ borderRadius: shellTargetStyle.borderRadius }}
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <RippleLayer
            ripples={ripples}
            onComplete={removeRipple}
            colorClass="bg-white/30"
            ringClass="border-2 border-[#93C5FD]/80"
          />
          {!prefersReduced && phase === 'idle' ? (
            <span className="btn-sheen-bar pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          ) : null}

          {/* Origami Fold Flap Crease Lines */}
          {phase === 'folding' && !prefersReduced ? (
            <>
              <motion.span
                initial={{ scaleX: 0, opacity: 0.7 }}
                animate={{ scaleX: 1, opacity: 0 }}
                transition={{ duration: foldDuration / 1000, ease: 'easeInOut' }}
                className="absolute inset-0 bg-gradient-to-r from-white/25 via-transparent to-white/25 origin-center"
              />
              <motion.span
                initial={{ clipPath: 'polygon(0 0, 100% 0, 50% 0)' }}
                animate={{ clipPath: 'polygon(0 0, 100% 0, 50% 58%)' }}
                transition={{ duration: (foldDuration * 0.75) / 1000, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 bg-white/15"
              />
            </>
          ) : null}
        </span>

        {/* Stage Contents */}
        <AnimatePresence mode="wait" initial={false}>
          {phase === 'idle' ? (
            <motion.span
              key="idle"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.88 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 inline-flex items-center gap-2.5 whitespace-nowrap px-5"
            >
              <span>{label}</span>
              <Send className="h-4 w-4" aria-hidden="true" />
            </motion.span>
          ) : null}

          {phase === 'folding' || phase === 'pending' || phase === 'flight' ? (
            <motion.span
              key="plane"
              initial={
                prefersReduced
                  ? { opacity: 1 }
                  : { scale: 0.4, rotate: 24, rotateX: 55, opacity: 0 }
              }
              animate={
                phase === 'flight'
                  ? {
                      x: [0, 52, 132],
                      y: [0, -24, -64],
                      rotate: [-8, -18, -26],
                      scale: [1.05, 1.15, 0.55],
                      opacity: [1, 1, 0],
                    }
                  : phase === 'pending'
                    ? {
                        x: [-2, 2, -2],
                        y: [-2.5, 2.5, -2.5],
                        rotate: [-8, -4, -8],
                        scale: 1,
                        rotateX: 0,
                        opacity: 1,
                      }
                    : {
                        scale: 1,
                        rotate: -6,
                        rotateX: 0,
                        opacity: 1,
                      }
              }
              transition={
                phase === 'flight'
                  ? { duration: flightDuration / 1000, ease: [0.22, 1, 0.36, 1] }
                  : phase === 'pending'
                    ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: (foldDuration * 0.75) / 1000, ease: [0.22, 1, 0.36, 1] }
              }
              aria-label={pendingLabel}
              className="relative z-20 inline-flex items-center justify-center"
            >
              {/* Multi-faceted Origami Paper Plane SVG */}
              <svg viewBox="0 0 36 36" className="h-7 w-7 drop-shadow-[0_4px_10px_rgba(10,27,77,0.35)]">
                {/* Upper wing */}
                <polygon points="4,18 32,7 22,29 15,21" fill="#FFFFFF" />
                {/* Inner folded center crease */}
                <polygon points="15,21 32,7 18.5,24.5" fill="#BFDBFE" />
                {/* Lower keel shadow fold */}
                <polygon points="15,21 18.5,24.5 16,29" fill="#60A5FA" />
              </svg>
            </motion.span>
          ) : null}

          {phase === 'success' ? (
            <motion.span
              key="success"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.85, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap px-5 font-bold"
            >
              <motion.span
                initial={prefersReduced ? false : { scale: 0, rotate: -35 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 460, damping: 18 }}
                className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#063B27]/15"
              >
                <Check className="h-3.5 w-3.5 stroke-[2.6]" aria-hidden="true" />
              </motion.span>
              <span>{successLabel}</span>
            </motion.span>
          ) : null}

          {phase === 'error' ? (
            <motion.span
              key="error"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap px-5 font-bold"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{retryLabel}</span>
            </motion.span>
          ) : null}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
