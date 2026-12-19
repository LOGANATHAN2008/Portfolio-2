import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Clock, Lock, Mail, MessageCircle, Wrench } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

/**
 * Full-Screen Branded Maintenance Mode Screen:
 * - Covers the live portfolio when `settings.maintenance.enabled` is true (unless Admin Studio is open)
 * - Displays custom title, message, ETA pill, direct WhatsApp/Email links, and Admin Studio unlock button
 */
export default function MaintenanceScreen({ isAdminOpen, onOpenAdmin }) {
  const prefersReduced = useReducedMotion();
  const { data, settings } = usePortfolio();

  const maintenance = settings.maintenance || {};
  const active = Boolean(maintenance.enabled && !isAdminOpen);

  if (typeof document === 'undefined') return null;

  const emailCard = data.contact.cards.find((c) => c.id === 'email');

  return createPortal(
    <AnimatePresence>
      {active ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Site Under Maintenance"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className="fixed inset-0 z-[105] flex min-h-[100dvh] w-screen flex-col items-center justify-center theme-screen-bg px-5 py-10 overflow-y-auto"
        >
          {/* Ambient Blobs */}
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
            <div className="absolute -top-20 left-1/4 h-96 w-96 rounded-full bg-[#2F6BFF]/20 blur-[120px]" />
            <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-[#38BDF8]/18 blur-[120px]" />
          </div>

          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-xl rounded-[32px] border border-surface-border glass-card-strong p-7 sm:p-10 text-center shadow-glass-hover"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-editorial-gradient text-white shadow-blue-glow">
              <motion.div
                animate={prefersReduced ? undefined : { rotate: [0, 14, -14, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Wrench className="h-7 w-7" aria-hidden="true" />
              </motion.div>
            </div>

            {maintenance.eta ? (
              <div className="mt-6 inline-flex items-center gap-2 rounded-full border theme-pill-eyebrow px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{maintenance.eta}</span>
              </div>
            ) : null}

            <h1 className="mt-5 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-ink-primary">
              {maintenance.title || 'Upgrading the Experience'}
            </h1>

            <p className="mt-3 text-sm sm:text-base leading-relaxed text-ink-body">
              {maintenance.message ||
                'Currently polishing new projects and AI builds. Check back soon!'}
            </p>

            {maintenance.showContactLinks !== false ? (
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={data.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-editorial-gradient px-5 py-2.5 font-display text-sm font-semibold text-white shadow-blue-glow hover:opacity-95 transition-opacity"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp Direct</span>
                </a>

                {emailCard?.href ? (
                  <a
                    href={emailCard.href}
                    className="inline-flex items-center gap-2 rounded-full border border-surface-border bg-surface-snow px-5 py-2.5 font-display text-sm font-semibold text-ink-primary hover:border-accent-electric transition-colors"
                  >
                    <Mail className="h-4 w-4 text-accent-electric" aria-hidden="true" />
                    <span>Email Me</span>
                  </a>
                ) : null}
              </div>
            ) : null}

            <div className="mt-8 pt-5 border-t border-surface-border/70 flex items-center justify-between text-xs text-ink-muted">
              <span className="font-display font-semibold">{data.brand.name} · {data.brand.shortBrand}</span>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface-snow px-3 py-1 font-mono text-[11px] font-semibold text-ink-primary hover:border-accent-electric transition-colors"
              >
                <Lock className="h-3 w-3 text-accent-electric" aria-hidden="true" />
                <span>Admin Access</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
