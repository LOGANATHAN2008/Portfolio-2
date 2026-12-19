import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Button from './Button';

/**
 * Full-Screen PDF Resume Viewer:
 * - Covers the entire viewport (100vw x 100dvh) edge-to-edge with zero boxed popup margins
 * - Hides Chrome's heavy thumbnail sidebar (`#toolbar=0&navpanes=0&view=FitH`)
 * - Includes a sleek top studio bar with Open in New Tab, Download PDF, and Close (Esc)
 */
export default function ResumeModal({ isOpen, onClose }) {
  const { data: portfolioData } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const closeButtonRef = useRef(null);

  const resumeUrl = portfolioData.brand.resumeUrl;
  const resumeFilename = portfolioData.brand.resumeFilename;

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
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
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${portfolioData.brand.name} — Resume Full Screen`}
          data-lenis-prevent
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[120] flex h-[100dvh] w-screen flex-col bg-surface-primary"
        >
          {/* Sleek Full-Width Studio Header Bar */}
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-surface-border bg-surface-glass px-4 py-3 sm:px-6 backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border theme-pill-soft px-3 py-1 font-accent text-xs font-bold tracking-wide">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Resume · PDF</span>
              </span>
              <span className="hidden sm:inline font-display text-sm font-bold text-ink-primary">
                {portfolioData.brand.name}
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              <Button
                variant="outline"
                size="sm"
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                cursorLabel="Open"
              >
                <span className="hidden sm:inline">Open in New Tab</span>
                <span className="sm:hidden">New Tab</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>

              <Button
                variant="primary"
                size="sm"
                href={resumeUrl}
                download={resumeFilename}
                cursorLabel="Save"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Download PDF</span>
                <span className="sm:hidden">Download</span>
              </Button>

              <motion.button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close full-screen resume"
                data-cursor="interactive"
                whileHover={prefersReduced ? undefined : { rotate: 90, scale: 1.08 }}
                whileTap={prefersReduced ? undefined : { scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-surface-border bg-surface-ice text-ink-primary hover:bg-accent-electric hover:text-white hover:border-accent-electric transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>
          </header>

          {/* Edge-to-Edge Full-Screen PDF Viewport */}
          <div className="relative flex-1 w-full overflow-hidden bg-[#F1F5F9] dark:bg-[#06102B]">
            <iframe
              src={`${resumeUrl}#toolbar=0&navpanes=0&view=FitH`}
              title={`${portfolioData.brand.name} Full-Screen Resume`}
              className="h-full w-full border-0 bg-white"
            />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
