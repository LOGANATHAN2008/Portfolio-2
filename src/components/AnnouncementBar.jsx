import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Megaphone, X } from 'lucide-react';
import { FESTIVAL_PRESETS, usePortfolio } from '../context/PortfolioContext';

const VARIANT_CLASSES = {
  aurora:
    'bg-gradient-to-r from-[#0A1B4D] via-[#1D4ED8] to-[#2F6BFF] text-white border-b border-white/15',
  emerald:
    'bg-gradient-to-r from-[#064E3B] via-[#047857] to-[#10B981] text-white border-b border-white/15',
  amber:
    'bg-gradient-to-r from-[#78350F] via-[#D97706] to-[#F59E0B] text-white border-b border-white/20',
  midnight:
    'bg-gradient-to-r from-[#050D26] via-[#0F172A] to-[#1E293B] text-white border-b border-white/15',
};

/**
 * Real-time Announcement & Festival Greeting Banner docked cleanly at the top of the viewport.
 * Features a smooth GPU-accelerated continuous marquee ticker that pauses on hover so links stay easy to click.
 */
export default function AnnouncementBar({ onNavigate, onVisibilityChange }) {
  const prefersReduced = useReducedMotion();
  const { settings } = usePortfolio();
  const [dismissedKey, setDismissedKey] = useState(null);

  const announcement = settings.announcement || {};
  const festival = settings.festival || {};

  const showAnnouncement = Boolean(announcement.enabled && announcement.text?.trim());
  const showFestivalBanner = Boolean(
    !showAnnouncement && festival.enabled && festival.showBanner && festival.bannerText?.trim()
  );

  const basePreset = FESTIVAL_PRESETS.find((f) => f.id === festival.preset) || FESTIVAL_PRESETS[0];
  const activePreset =
    festival.preset === 'custom'
      ? {
          ...basePreset,
          label: festival.customLabel || basePreset.label,
          emoji: festival.customEmoji || basePreset.emoji,
          electric: festival.customColor || basePreset.electric,
          royal: festival.customColor || basePreset.royal,
        }
      : basePreset;

  const signature = showAnnouncement
    ? `ann-${announcement.badge}-${announcement.text}-${announcement.variant}-${announcement.scrolling}`
    : showFestivalBanner
      ? `fest-${festival.preset}-${activePreset.label}-${activePreset.emoji}-${festival.bannerText}`
      : '';

  const isVisible = Boolean((showAnnouncement || showFestivalBanner) && dismissedKey !== signature);

  useEffect(() => {
    onVisibilityChange?.(isVisible);
  }, [isVisible, onVisibilityChange]);

  const handleCtaClick = (e) => {
    const href = announcement.ctaHref || '#contact';
    if (href.startsWith('#')) {
      e.preventDefault();
      onNavigate?.(href.slice(1), e.currentTarget);
    }
  };

  const shouldScroll = !prefersReduced && (showFestivalBanner || announcement.scrolling !== false);

  const renderBannerUnit = (keyPrefix, isDuplicate = false) => (
    <div
      key={keyPrefix}
      aria-hidden={isDuplicate ? 'true' : undefined}
      className="flex shrink-0 items-center gap-3 pr-10 sm:pr-14"
    >
      {showAnnouncement ? (
        <>
          {announcement.badge ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
              <Megaphone className="h-3 w-3" aria-hidden="true" />
              <span>{announcement.badge}</span>
            </span>
          ) : null}
          <p className="whitespace-nowrap font-sans text-xs sm:text-[13px] font-medium text-white/95">
            {announcement.text}
          </p>
          {announcement.ctaLabel ? (
            <a
              href={announcement.ctaHref || '#contact'}
              target={announcement.ctaHref?.startsWith('#') ? undefined : '_blank'}
              rel={announcement.ctaHref?.startsWith('#') ? undefined : 'noopener noreferrer'}
              tabIndex={isDuplicate ? -1 : undefined}
              onClick={handleCtaClick}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-0.5 font-display text-[11px] font-bold text-[#0A1B4D] hover:bg-white/90 transition-colors shadow-sm"
            >
              <span>{announcement.ctaLabel}</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </a>
          ) : null}
          <span className="text-white/35 text-xs select-none" aria-hidden="true">
            ✦
          </span>
        </>
      ) : (
        <>
          <span className="shrink-0 text-sm" aria-hidden="true">
            {activePreset.emoji}
          </span>
          <span className="inline-flex shrink-0 rounded-full bg-white/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
            {activePreset.label}
          </span>
          <p className="whitespace-nowrap font-sans text-xs sm:text-[13px] font-medium text-white/95">
            {festival.bannerText}
          </p>
          <span className="text-white/35 text-xs select-none" aria-hidden="true">
            ✦
          </span>
        </>
      )}
    </div>
  );

  return (
    <AnimatePresence>
      {isVisible ? (
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { y: -44, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { y: -44, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          role="region"
          aria-label="Site Announcement"
          style={
            showFestivalBanner
              ? {
                  background: `linear-gradient(90deg, ${activePreset.navy} 0%, ${activePreset.royal} 52%, ${activePreset.electric} 100%)`,
                }
              : undefined
          }
          className={`fixed top-0 left-0 right-0 z-[84] h-10 flex items-center shadow-sm ${
            showAnnouncement
              ? VARIANT_CLASSES[announcement.variant] || VARIANT_CLASSES.aurora
              : 'text-white border-b border-white/15'
          }`}
        >
          {shouldScroll ? (
            <div className="announcement-marquee-wrap relative w-full overflow-hidden pr-10 pl-2 [mask-image:linear-gradient(to_right,transparent,black_4%,black_93%,transparent)]">
              <div className="animate-announcement-marquee">
                <div className="flex items-center">
                  {[0, 1, 2].map((i) => renderBannerUnit(`track-a-${i}`, i > 0))}
                </div>
                <div className="flex items-center" aria-hidden="true">
                  {[0, 1, 2].map((i) => renderBannerUnit(`track-b-${i}`, true))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-6xl items-center justify-center gap-2.5 sm:gap-3 px-4 pr-10 truncate">
              {renderBannerUnit('static', false)}
            </div>
          )}

          {!showAnnouncement || announcement.dismissible !== false ? (
            <button
              type="button"
              onClick={() => setDismissedKey(signature)}
              aria-label="Dismiss announcement"
              className="absolute right-2.5 sm:right-4 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/15 text-white/90 hover:bg-white/25 hover:text-white transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
