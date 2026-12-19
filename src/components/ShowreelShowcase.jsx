import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  Film,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import GlassCard from './GlassCard';

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const SPEED_OPTIONS = [1, 0.75, 1.25];

/**
 * Premium Studio Cinema Showreel Showcase:
 * - Scroll-linked 3D perspective entrance into an ambient-lit glass monitor frame
 * - Precision header bar with live playing equalizer, speed selector, playback/audio controls, timecode & Theater trigger
 * - Pure, unobstructed 16:9 canvas with click-to-toggle feedback and subtle bottom hairline progress
 */
export default function ShowreelShowcase({ showreel, prefersReduced, embedded = false }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const theaterVideoRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(!prefersReduced);
  const [isMuted, setIsMuted] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(10);
  const [isTheaterOpen, setIsTheaterOpen] = useState(false);
  const [centerPulse, setCenterPulse] = useState(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'center center'],
  });
  const frameScale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const frameY = useTransform(scrollYProgress, [0, 1], [48, 0]);
  const frameRotateX = useTransform(scrollYProgress, [0, 1], [8, 0]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return undefined;

    let rafId;
    const syncTime = () => {
      if (vid) {
        setCurrentTime(vid.currentTime || 0);
      }
      if (!vid.paused && !vid.ended) {
        rafId = requestAnimationFrame(syncTime);
      }
    };

    const onPlay = () => {
      setIsPlaying(true);
      rafId = requestAnimationFrame(syncTime);
    };
    const onPause = () => {
      setIsPlaying(false);
      cancelAnimationFrame(rafId);
    };
    const onLoadedMetadata = () => {
      if (Number.isFinite(vid.duration) && vid.duration > 0) {
        setDuration(vid.duration);
      }
    };

    vid.addEventListener('play', onPlay);
    vid.addEventListener('pause', onPause);
    vid.addEventListener('loadedmetadata', onLoadedMetadata);
    if (!vid.paused) {
      rafId = requestAnimationFrame(syncTime);
    }

    return () => {
      cancelAnimationFrame(rafId);
      vid.removeEventListener('play', onPlay);
      vid.removeEventListener('pause', onPause);
      vid.removeEventListener('loadedmetadata', onLoadedMetadata);
    };
  }, []);

  const closeTheater = useCallback(() => {
    const inlineVid = videoRef.current;
    const theaterVid = theaterVideoRef.current;
    if (inlineVid && theaterVid) {
      inlineVid.currentTime = theaterVid.currentTime || 0;
      if (!theaterVid.paused) {
        inlineVid.play().catch(() => {});
      } else {
        inlineVid.pause();
      }
    }
    setIsTheaterOpen(false);
  }, []);

  useEffect(() => {
    if (!isTheaterOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const inlineVid = videoRef.current;
    const theaterVid = theaterVideoRef.current;
    if (inlineVid && theaterVid) {
      theaterVid.currentTime = inlineVid.currentTime || 0;
      theaterVid.muted = isMuted;
      theaterVid.playbackRate = playbackRate;
      if (!inlineVid.paused) {
        theaterVid.play().catch(() => {});
      }
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeTheater();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isTheaterOpen, isMuted, playbackRate, closeTheater]);

  if (!showreel?.src) return null;

  const triggerCenterPulse = (nextPlaying) => {
    setCenterPulse({ id: Date.now(), playing: nextPlaying });
  };

  const togglePlay = (withPulse = false) => {
    const vid = isTheaterOpen ? theaterVideoRef.current : videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
      if (withPulse) triggerCenterPulse(true);
    } else {
      vid.pause();
      setIsPlaying(false);
      if (withPulse) triggerCenterPulse(false);
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    if (videoRef.current) videoRef.current.muted = nextMuted;
    if (theaterVideoRef.current) theaterVideoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(playbackRate);
    const nextSpeed = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setPlaybackRate(nextSpeed);
    if (videoRef.current) videoRef.current.playbackRate = nextSpeed;
    if (theaterVideoRef.current) theaterVideoRef.current.playbackRate = nextSpeed;
  };

  return (
    <>
      <div
        style={{ perspective: 1200 }}
        className={embedded ? 'relative w-full h-full' : 'relative mt-16 mx-auto max-w-4xl'}
      >
        {/* Soft Ambient Aurora Glow Behind Monitor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-6 -inset-y-4 -z-10 rounded-[44px] bg-[radial-gradient(ellipse_at_50%_45%,rgba(47,107,255,0.16),rgba(56,189,248,0.08)_48%,transparent_76%)] blur-2xl dark:bg-[radial-gradient(ellipse_at_50%_45%,rgba(47,107,255,0.28),rgba(56,189,248,0.14)_48%,transparent_76%)]"
        />

        <motion.div
          ref={containerRef}
          style={
            prefersReduced || embedded
              ? undefined
              : { scale: frameScale, y: frameY, rotateX: frameRotateX }
          }
          initial={
            prefersReduced
              ? { opacity: 1 }
              : embedded
                ? { opacity: 0, x: -32, rotateY: 5, scale: 0.96 }
                : { opacity: 0.45 }
          }
          whileInView={
            embedded ? { opacity: 1, x: 0, rotateY: 0, scale: 1 } : { opacity: 1 }
          }
          viewport={{ once: embedded, amount: embedded ? 0.2 : 0.15 }}
          transition={{ duration: embedded ? 0.72 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={`will-change-transform ${embedded ? 'h-full' : ''}`}
        >
          <GlassCard
            radius="lg"
            hoverLift={false}
            strong
            className={`relative overflow-hidden p-3.5 sm:p-5 shadow-[0_24px_70px_-18px_rgba(29,78,216,0.22)] dark:shadow-[0_28px_80px_-16px_rgba(0,0,0,0.65)] ${
              embedded ? 'h-full flex flex-col justify-between' : ''
            }`}
          >
            {/* Precision Studio Monitor Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-1.5 pb-3.5">
              <div className="flex items-center gap-3">
                {/* Live Status / Animated Equalizer Badge */}
                <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[#BFDBFE]/90 bg-[#EFF6FF] px-2.5 dark:border-[#2F6BFF]/40 dark:bg-[#1D4ED8]/20">
                  <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
                    {[0, 1, 2].map((bar) => (
                      <motion.span
                        key={bar}
                        animate={
                          isPlaying && !prefersReduced
                            ? {
                                height: ['35%', '100%', '45%', '85%', '35%'],
                              }
                            : { height: '40%' }
                        }
                        transition={{
                          duration: 0.9 + bar * 0.18,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: bar * 0.14,
                        }}
                        className="w-[2.5px] rounded-full bg-[#2563EB] dark:bg-[#60A5FA]"
                      />
                    ))}
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#93C5FD]">
                    {isPlaying ? 'Playing' : 'Paused'}
                  </span>
                </span>

                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-ink-primary">
                  <Film className="h-3.5 w-3.5 text-accent-electric" aria-hidden="true" />
                  <span>{showreel.eyebrow}</span>
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <motion.button
                  type="button"
                  onClick={() => togglePlay(false)}
                  whileHover={prefersReduced ? undefined : { scale: 1.07 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                  aria-label={isPlaying ? 'Pause showcase video' : 'Play showcase video'}
                  data-cursor="interactive"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-surface-border bg-surface-snow text-ink-primary hover:border-[#2F6BFF] hover:bg-[#2F6BFF] hover:text-white transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5 ml-0.5" aria-hidden="true" />
                  )}
                </motion.button>

                <motion.button
                  type="button"
                  onClick={toggleMute}
                  whileHover={prefersReduced ? undefined : { scale: 1.07 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                  aria-label={isMuted ? 'Unmute showcase video' : 'Mute showcase video'}
                  data-cursor="interactive"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-surface-border bg-surface-snow text-ink-primary hover:border-[#2F6BFF] hover:bg-[#2F6BFF] hover:text-white transition-colors"
                >
                  {isMuted ? (
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </motion.button>

                <button
                  type="button"
                  onClick={cycleSpeed}
                  aria-label={`Playback speed ${playbackRate}x. Click to change.`}
                  data-cursor="interactive"
                  className="inline-flex items-center rounded-full border border-surface-border bg-surface-snow px-2.5 py-1 font-mono text-[11px] font-semibold text-ink-primary hover:border-[#2F6BFF] hover:text-accent-electric transition-colors tabular-nums"
                >
                  {playbackRate}×
                </button>

                <span className="hidden xs:inline-flex items-center rounded-full border theme-pill-soft px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide tabular-nums">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>

                <motion.button
                  type="button"
                  onClick={() => setIsTheaterOpen(true)}
                  whileHover={prefersReduced ? undefined : { scale: 1.07 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                  aria-label="Open theater view"
                  data-cursor="interactive"
                  data-cursor-label="Expand"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-surface-border bg-surface-snow text-ink-primary hover:border-[#2F6BFF] hover:bg-[#2F6BFF] hover:text-white transition-colors"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                </motion.button>
              </div>
            </div>

            {/* Clean 16:9 Stage (100% Unobstructed — No Floating Dock Overlay) */}
            <div className="group relative overflow-hidden rounded-[22px] border border-[#BFDBFE]/80 dark:border-[#2F6BFF]/35 bg-[#F1F5F9] dark:bg-[#081330] aspect-video shadow-[inset_0_0_0_1px_rgba(255,255,255,0.5)]">
              <video
                ref={videoRef}
                src={showreel.src}
                autoPlay={!prefersReduced}
                loop
                muted={isMuted}
                playsInline
                preload="metadata"
                aria-label={showreel.title}
                onClick={() => togglePlay(true)}
                className="h-full w-full object-cover cursor-pointer"
              />

              {/* Crisp Inner Specular Border */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-[#0B1B3A]/10 dark:ring-white/10"
              />

              {/* Center Click Feedback Pulse */}
              <AnimatePresence>
                {centerPulse ? (
                  <motion.div
                    key={centerPulse.id}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0.95, scale: 0.72 }}
                    animate={{ opacity: 0, scale: 1.35 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    onAnimationComplete={() => setCenterPulse(null)}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#0A1B4D]/80 text-white backdrop-blur-md shadow-xl border border-white/25">
                      {centerPulse.playing ? (
                        <Play className="h-6 w-6 ml-0.5" />
                      ) : (
                        <Pause className="h-6 w-6" />
                      )}
                    </span>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            {/* Editorial Studio Metadata Footer */}
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1.5 pt-1">
              <div className="flex items-start sm:items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#2F6BFF]/40 dark:bg-[#1D4ED8]/25 dark:text-[#93C5FD]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-ink-primary leading-tight">
                    {showreel.title}
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm text-ink-muted">
                    {showreel.subtitle || 'Brand motion identity, interactive UI & full-stack craft.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(showreel.tags || ['Brand Motion', 'Interactive UI', 'HD Loop']).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full border border-surface-border bg-surface-snow px-2.5 py-1 font-accent text-[11px] font-semibold text-ink-body"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* Cinema Theater Modal (Portaled to document.body so transforms never clip fixed positioning) */}
      {typeof document !== 'undefined'
        ? createPortal(
            <AnimatePresence>
              {isTheaterOpen ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  onClick={closeTheater}
                  data-lenis-prevent
                  className="fixed inset-0 z-[110] flex items-center justify-center bg-[#040A1E]/90 p-4 sm:p-8 backdrop-blur-xl"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${showreel.title} Theater View`}
                >
                  <motion.div
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-[28px] border border-white/15 bg-[#081330] p-3 sm:p-5 shadow-[0_30px_100px_rgba(0,0,0,0.75)]"
                  >
                    <div className="mb-3 flex items-center justify-between gap-3 px-1 shrink-0">
                      <div className="flex items-center gap-2.5 text-white">
                        <Film className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                        <span className="font-mono text-xs font-semibold uppercase tracking-widest">
                          {showreel.eyebrow} — Theater
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={closeTheater}
                        aria-label="Close theater view"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-[#2F6BFF] hover:border-[#2F6BFF] transition-colors"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="overflow-hidden rounded-[20px] border border-white/10 bg-black aspect-video max-h-[75vh] w-full">
                      <video
                        ref={theaterVideoRef}
                        src={showreel.src}
                        controls
                        autoPlay={!prefersReduced}
                        loop
                        muted={isMuted}
                        playsInline
                        className="h-full w-full object-contain"
                      />
                    </div>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body
          )
        : null}
    </>
  );
}
