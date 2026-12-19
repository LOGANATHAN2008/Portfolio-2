import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Github, Globe, Instagram, Linkedin, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import MagneticWrap from '../components/MagneticWrap';
import { usePortfolio } from '../context/PortfolioContext';

const SOCIAL_ICONS = {
  Github,
  Linkedin,
  Instagram,
  MessageCircle,
  Globe,
  Mail,
};

/**
 * Sapphire -> Royal-Blue Footer with seamless wave divider on top,
 * scroll-reactive giant faded "LOGA ML" watermark, quick section links, contact info, and copyright.
 */
export default function FooterSection({ isDark = false, onNavigate, onOpenCommand }) {
  const { data: portfolioData } = usePortfolio();
  const footerRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [watermarkHovered, setWatermarkHovered] = useState(false);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });
  const watermarkScale = useTransform(scrollYProgress, [0, 1], [0.82, 1.02]);
  const watermarkY = useTransform(scrollYProgress, [0, 1], [38, 0]);

  const handleLinkClick = (e, id) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(id, e.currentTarget);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer ref={footerRef} className="relative text-white overflow-hidden">
      {/* Seamless Dual-Layer Wave Divider transitioning cleanly from Contact marquee into Sapphire Blue (#102A6B) */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden leading-none select-none bg-surface-primary"
      >
        <svg
          viewBox="0 0 1440 84"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block w-full h-12 sm:h-16 md:h-20"
        >
          <g className="animate-wave-slow">
            <path
              d="M-60 40C220 8 490 76 760 40C1030 4 1280 72 1520 34V86H-60V40Z"
              fill="#3B82F6"
              fillOpacity="0.28"
            />
          </g>
          <path
            d="M0 28C240 78 480 78 720 44C960 10 1200 12 1440 52V86H0V28Z"
            fill="#102A6B"
          />
        </svg>
      </div>

      {/* Main Sapphire -> Royal Blue Footer Body */}
      <div
        style={{
          background: 'linear-gradient(180deg, #102A6B 0%, #1D4ED8 58%, #2563EB 100%)',
        }}
        className="relative -mt-px"
      >
        {/* Subtle Ambient Sky-Blue Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 h-64 w-[520px] rounded-full bg-[#60A5FA]/20 blur-[120px]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 pt-10 pb-10 sm:pt-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/20">
            {/* Brand Column */}
            <div className="md:col-span-5">
              <a
                href="#home"
                onClick={(e) => handleLinkClick(e, 'home')}
                data-cursor="interactive"
                className="inline-flex items-center gap-4 group"
              >
                <img
                  src={isDark ? portfolioData.brand.logoDark : portfolioData.brand.logoLight}
                  alt={portfolioData.brand.logoAlt}
                  loading="lazy"
                  className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl theme-elevated-logo p-1 border object-cover shadow-[0_14px_34px_-8px_rgba(0,0,0,0.28)] transition-transform duration-300 group-hover:scale-105"
                />
                <div>
                  <p className="font-display text-xl font-extrabold tracking-tight text-white">
                    {portfolioData.footer.brand}
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-[#BFDBFE]">
                    {portfolioData.footer.owner}
                  </p>
                  <p className="font-mono text-[10px] text-white/75 mt-1">
                    loganathanm.in
                  </p>
                </div>
              </a>

              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#DBEAFE]">
                {portfolioData.footer.tagline}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {portfolioData.footer.socials.map((social) => {
                  const Icon = SOCIAL_ICONS[social.icon] || Github;
                  return (
                    <MagneticWrap key={social.name} strength={0.22}>
                      <motion.a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${social.name} profile`}
                        title={social.name}
                        whileHover={prefersReduced ? undefined : { y: -3, scale: 1.08 }}
                        whileTap={prefersReduced ? undefined : { scale: 0.9 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                        data-cursor="interactive"
                        data-cursor-label="Open"
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-[#DBEAFE] hover:bg-white hover:text-[#1D4ED8] hover:border-white transition-colors"
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </motion.a>
                    </MagneticWrap>
                  );
                })}
              </div>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#BFDBFE] mb-4">
                Quick Links
              </h2>
              <ul className="grid grid-cols-2 md:grid-cols-1 gap-2.5" role="list">
                {portfolioData.footer.quickLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(e) => handleLinkClick(e, link.id)}
                      data-cursor="interactive"
                      className="text-sm text-white/85 hover:text-white transition-colors inline-flex items-center gap-2"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#93C5FD]" aria-hidden="true" />
                      <span>{link.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div className="md:col-span-4">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#BFDBFE] mb-4">
                Contact Info
              </h2>
              <ul className="space-y-3.5 text-sm text-white/90" role="list">
                <li className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 shrink-0 text-[#BFDBFE]" aria-hidden="true" />
                  <span>{portfolioData.footer.contactInfo.locations}</span>
                </li>
                <li>
                  <a
                    href={portfolioData.footer.contactInfo.phoneHref}
                    data-cursor="interactive"
                    className="inline-flex items-center gap-3 text-white/90 hover:text-white transition-colors"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[#BFDBFE]" aria-hidden="true" />
                    <span>{portfolioData.footer.contactInfo.phone}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={portfolioData.footer.contactInfo.emailHref}
                    data-cursor="interactive"
                    className="inline-flex items-center gap-3 text-white/90 hover:text-white transition-colors break-all"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#BFDBFE]" aria-hidden="true" />
                    <span>{portfolioData.footer.contactInfo.email}</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Giant Faded "LOGA ML" with Scroll Reveal + Hover Glow */}
          <motion.div
            style={prefersReduced ? undefined : { scale: watermarkScale, y: watermarkY }}
            onMouseEnter={() => setWatermarkHovered(true)}
            onMouseLeave={() => setWatermarkHovered(false)}
            className="my-6 sm:my-8 flex justify-center overflow-hidden select-none cursor-default will-change-transform"
          >
            <p
              className={`font-display text-[17vw] sm:text-[13vw] lg:text-[9.5rem] font-extrabold tracking-tighter leading-none transition-all duration-500 ${watermarkHovered
                ? 'text-white/35 drop-shadow-[0_0_32px_rgba(191,219,254,0.65)] scale-[1.01]'
                : 'text-white/[0.12]'
                }`}
            >
              {portfolioData.footer.watermark}
            </p>
          </motion.div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-12 sm:pb-0 text-xs sm:text-sm text-[#DBEAFE]/90">
            <p>{portfolioData.footer.copyright}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {onOpenCommand ? (
                <motion.button
                  type="button"
                  onClick={onOpenCommand}
                  whileHover={prefersReduced ? undefined : { y: -2, scale: 1.04 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                  aria-label="Open Quick Jump command palette"
                  data-cursor="interactive"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 hover:border-white/45 px-3.5 py-1.5 font-accent text-xs font-semibold text-white shadow-[0_6px_18px_-6px_rgba(0,0,0,0.28)] backdrop-blur-md transition-colors cursor-pointer"
                >
                  <span>Quick Jump</span>
                  <kbd className="rounded-md border border-white/25 bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    Ctrl K
                  </kbd>
                </motion.button>
              ) : null}
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#BFDBFE]">
                Crafted by Loga ML · Bangalore, IN
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
