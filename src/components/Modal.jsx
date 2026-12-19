import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

/**
 * Accessible animated modal supporting Escape key, backdrop close, and body scroll lock.
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  maxWidth = 'max-w-3xl',
  children,
}) {
  const prefersReduced = useReducedMotion();
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      previousFocus?.focus?.();
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title || 'Details modal'}
          className="fixed inset-0 z-[95] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-editorial-navy/60 backdrop-blur-md"
          />

          {/* Modal Surface */}
          <motion.div
            data-lenis-prevent
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.91, y: 28 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.95, y: 14 }
            }
            transition={
              prefersReduced
                ? { duration: 0.2 }
                : { type: 'spring', stiffness: 360, damping: 28 }
            }
            className={`relative z-10 w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-card-lg glass-card-strong p-6 sm:p-8 shadow-glass-hover`}
          >
            <motion.button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              data-cursor="interactive"
              whileHover={prefersReduced ? undefined : { rotate: 90, scale: 1.08 }}
              whileTap={prefersReduced ? undefined : { scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              className="sticky top-0 float-right z-20 flex h-10 w-10 items-center justify-center rounded-full border theme-nav-icon-btn transition-all shadow-sm"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </motion.button>

            {children}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
