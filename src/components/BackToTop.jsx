import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import SlingButton from './SlingButton';

/**
 * Floating "Back to top" elastic slingshot button with circular SVG scroll-progress ring.
 * Users can pull back & release to launch to the top, or tap/click for an instant jump.
 */
export default function BackToTop({ onNavigate }) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef(null);
  const [show, setShow] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [slingState, setSlingState] = useState({ dragging: false, armed: false });

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 160, damping: 24 });

  useEffect(() => {
    const handleScroll = () => {
      setShow(window.scrollY > 480);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLaunchTop = () => {
    if (onNavigate) {
      onNavigate('home', containerRef.current);
    } else {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  const showHint = isHovered || slingState.dragging || slingState.armed;
  const hintLabel = slingState.armed
    ? 'Armed — release to launch top'
    : slingState.dragging
      ? 'Pull further to arm...'
      : 'Pull sling or tap to launch';

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          ref={containerRef}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.88 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.88 }}
          transition={{ duration: 0.22 }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocusCapture={() => setIsHovered(true)}
          onBlurCapture={() => setIsHovered(false)}
          className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 flex items-center gap-3"
        >
          <AnimatePresence>
            {showHint ? (
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 8, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 8, scale: 0.94 }}
                transition={{ duration: 0.18 }}
                role="status"
                aria-live="polite"
                className={`pointer-events-none hidden sm:flex items-center rounded-full border px-3.5 py-1.5 font-accent text-xs font-semibold shadow-pill backdrop-blur-md whitespace-nowrap ${
                  slingState.armed
                    ? 'border-[#2F6BFF] bg-[#2F6BFF] text-white'
                    : 'border-surface-border bg-surface-glass text-ink-primary'
                }`}
              >
                {hintLabel}
              </motion.div>
            ) : null}
          </AnimatePresence>

          <SlingButton
            icon={ArrowUp}
            size={52}
            strokeWidth={3}
            armAt={38}
            maxPull={110}
            launchSpeed={2600}
            recoil={0.22}
            flight={85}
            particles={14}
            spread={60}
            axis="any"
            tapSends
            scrollProgress={prefersReduced ? scrollYProgress : smoothProgress}
            ariaLabel="Back to top — pull sling or tap to launch"
            onStatusChange={setSlingState}
            onSend={handleLaunchTop}
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
