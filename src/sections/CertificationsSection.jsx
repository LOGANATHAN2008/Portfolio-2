import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Award,
  BadgeCheck,
  BarChart3,
  Cpu,
  Layout,
  Lock,
  ShieldCheck,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import Button from '../components/Button';
import FilterTabs from '../components/FilterTabs';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import { RippleLayer, useClickRipple } from '../components/RippleLayer';
import SectionTitle from '../components/SectionTitle';
import Tag from '../components/Tag';
import TiltCard from '../components/TiltCard';
import { usePortfolio } from '../context/PortfolioContext';

const CERT_ICONS = {
  Layout,
  Cpu,
  ShieldCheck,
  Sparkles,
  Lock,
  BarChart3,
};

/**
 * Certifications (#certifications)
 * - Filter tabs (All · Infosys · Google / EC-Council · Hackathon)
 * - 3D Tilt + Glare certificate cards
 * - Lightbox modal with interactive zoom toggle
 */
export default function CertificationsSection() {
  const { data: portfolioData } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState('All');
  const [inspectedCert, setInspectedCert] = useState(null);
  const [zoomed, setZoomed] = useState(false);

  const items = portfolioData.certifications.items;
  const filters = portfolioData.certifications.filters;

  const counts = useMemo(() => {
    const map = { All: items.length };
    filters.forEach((group) => {
      if (group !== 'All') {
        map[group] = items.filter((item) => item.filterGroup === group).length;
      }
    });
    return map;
  }, [items, filters]);

  const filteredCerts = useMemo(() => {
    if (activeFilter === 'All') return items;
    return items.filter((item) => item.filterGroup === activeFilter);
  }, [activeFilter, items]);

  const openLightbox = (cert) => {
    setZoomed(false);
    setInspectedCert(cert);
  };

  return (
    <section
      id="certifications"
      aria-label="Certifications and Achievements"
      className="relative overflow-hidden bg-surface-primary py-20 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <SectionTitle
            sectionId="certifications"
            eyebrow={portfolioData.certifications.eyebrow}
            accent={portfolioData.certifications.headingAccent}
            suffix={portfolioData.certifications.headingSuffix}
            accentFirst
          />

          <FilterTabs
            tabs={filters}
            activeTab={activeFilter}
            onChange={setActiveFilter}
            counts={counts}
            layoutId="certFilterPill"
            ariaLabel="Filter certifications by issuer"
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeFilter}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          >
            {filteredCerts.map((cert, idx) => {
              const Icon = CERT_ICONS[cert.icon] || Award;

              return (
                <CertGridCard
                  key={cert.id}
                  cert={cert}
                  Icon={Icon}
                  idx={idx}
                  prefersReduced={prefersReduced}
                  onInspect={() => openLightbox(cert)}
                />
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Lightbox Modal with Zoom */}
      <Modal
        isOpen={Boolean(inspectedCert)}
        onClose={() => setInspectedCert(null)}
        title={inspectedCert?.title}
        maxWidth="max-w-4xl"
      >
        {inspectedCert ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pr-12">
              <div>
                <Tag variant="ice">{inspectedCert.category}</Tag>
                <h3 className="mt-2 font-display text-xl sm:text-2xl font-bold text-ink-primary">
                  {inspectedCert.title}
                </h3>
                <p className="text-sm font-medium text-accent-electric">
                  {inspectedCert.issuer}
                </p>
              </div>

              <motion.button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                whileHover={prefersReduced ? undefined : { scale: 1.04 }}
                whileTap={prefersReduced ? undefined : { scale: 0.93 }}
                transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                data-cursor="interactive"
                className="inline-flex items-center gap-2 rounded-full border border-surface-border bg-surface-ice px-4 py-2 font-accent text-xs font-semibold text-ink-primary hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="h-4 w-4" aria-hidden="true" />
                    <span>Reset Zoom (1x)</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                    <span>Zoom In (1.45x)</span>
                  </>
                )}
              </motion.button>
            </div>

            <div className="overflow-auto rounded-card border border-surface-border bg-surface-ice max-h-[60vh]">
              <motion.img
                src={inspectedCert.image}
                alt={`${inspectedCert.title} certificate preview`}
                animate={{ scale: zoomed ? 1.45 : 1 }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 260, damping: 24 }
                }
                className="w-full h-auto origin-top-left cursor-zoom-in"
                onClick={() => setZoomed((z) => !z)}
              />
            </div>

            <p className="text-sm text-ink-body">{inspectedCert.summary}</p>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}

function CertGridCard({ cert, Icon, idx, prefersReduced, onInspect }) {
  const { ripples, triggerRipple, removeRipple } = useClickRipple();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: 'spring',
        stiffness: 340,
        damping: 26,
        delay: prefersReduced ? 0 : Math.min(idx * 0.05, 0.25),
      }}
    >
      <TiltCard maxTilt={6}>
        <GlassCard
          as="article"
          hoverLift={false}
          onPointerDown={triggerRipple}
          className="group relative overflow-hidden h-full p-5 sm:p-6 flex flex-col justify-between"
        >
          <RippleLayer
            ripples={ripples}
            onComplete={removeRipple}
            colorClass="bg-[#2563EB]/20"
            ringClass="border-2 border-[#38BDF8]/80"
          />

          <div className="relative z-10">
            {/* Official Brand Logo Thumbnail Frame + Laser Scan Sweep + VERIFIED Pill */}
            <div
              role="button"
              tabIndex={0}
              onClick={onInspect}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onInspect();
                }
              }}
              aria-label={`Preview ${cert.title} certificate`}
              data-cursor-label="Inspect"
              className="cert-logo-card relative w-full h-48 sm:h-52 rounded-2xl overflow-hidden border border-surface-border bg-white shadow-sm cursor-pointer flex items-center justify-center p-6 sm:p-7"
            >
              {/* Soft subtle ambient corner tint */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(239,246,255,0.45),transparent_72%)]"
              />

              {/* Laser Scan Beam Sweeping Down on Hover */}
              <div
                aria-hidden="true"
                className="cert-scan-beam pointer-events-none absolute inset-x-0 top-0 z-10 border-b-2 border-[#38BDF8]"
              />

              {/* Top-Right VERIFIED Credential Pill */}
              <div className="pointer-events-none absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#0A1B4D]/[0.92] px-2.5 py-1 border border-[#60A5FA]/50 shadow-[0_6px_16px_-4px_rgba(10,27,77,0.45)] backdrop-blur-sm">
                <BadgeCheck className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                <span className="font-mono text-[10px] font-bold tracking-wider text-white">
                  VERIFIED
                </span>
              </div>

              <img
                src={cert.thumbnail || cert.image}
                alt={`${cert.issuer} official logo`}
                loading="lazy"
                className="relative z-[5] max-h-full max-w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]"
              />

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0A1B4D]/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex items-end justify-end p-2.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0A1B4D] px-2.5 py-1 font-display text-[10.5px] font-bold text-white shadow-md">
                  <ZoomIn className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
                  <span>View Cert</span>
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface-ice border border-surface-border text-accent-electric">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="truncate text-xs sm:text-sm font-semibold text-accent-royal">
                  {cert.issuer}
                </p>
              </div>
              <Tag variant="ice" className="shrink-0">{cert.category}</Tag>
            </div>

            <h3 className="mt-3 font-display text-lg sm:text-xl font-bold text-ink-primary leading-snug">
              {cert.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-body line-clamp-2">
              {cert.summary}
            </p>
          </div>

          <div className="relative z-10 mt-5 pt-4 border-t border-surface-border">
            <Button
              variant="cardAction"
              size="sm"
              align="between"
              magnetic={false}
              cursorLabel="View"
              onClick={onInspect}
              className="w-full rounded-xl py-2.5"
            >
              <span>Inspect Certificate</span>
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </GlassCard>
      </TiltCard>
    </motion.div>
  );
}
