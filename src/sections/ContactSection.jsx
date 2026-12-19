import { useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import FoldSend from '../components/FoldSend';
import GlassCard from '../components/GlassCard';
import MarqueeBand from '../components/MarqueeBand';
import { RippleLayer, useClickRipple } from '../components/RippleLayer';
import SectionTitle from '../components/SectionTitle';
import SlingButton from '../components/SlingButton';
import { usePortfolio } from '../context/PortfolioContext';

const INFO_ICONS = {
  MapPin,
  Mail,
  Phone,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CONFETTI_PARTICLES = Array.from({ length: 14 }, (_, idx) => {
  const angle = (idx / 14) * Math.PI * 2;
  return {
    id: idx,
    x: Math.cos(angle) * (65 + (idx % 3) * 24),
    y: Math.sin(angle) * (45 + (idx % 2) * 22) - 20,
    color: idx % 3 === 0 ? '#2F6BFF' : idx % 3 === 1 ? '#BFD9FF' : '#1D4ED8',
  };
});

/**
 * Contact (#contact) — 06 / 06
 * - Floating label glass form with validation, loading button, honeypot spam trap,
 *   confetti-style success burst, and animated toast
 * - Location, Email, Phone glass cards + WhatsApp Direct button
 * - Big scroll-reversing marquee band above footer
 */
export default function ContactSection() {
  const { data: portfolioData, settings } = usePortfolio();
  const prefersReduced = useReducedMotion();
  const foldSendRef = useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    honeypot: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [slingState, setSlingState] = useState({ dragging: false, armed: false, dist: 0 });

  const handleCopy = (e, card) => {
    e.preventDefault();
    e.stopPropagation();
    if (!navigator?.clipboard) return;
    navigator.clipboard.writeText(card.value).then(() => {
      setCopiedId(card.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === card.id ? null : prev));
      }, 2000);
    }).catch(() => {});
  };

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 6000);
  };

  const triggerConfetti = () => {
    if (prefersReduced) return;
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1100);
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      nextErrors.message = 'Please write a short message (at least 10 characters).';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const prepareSubmit = () => {
    if (formData.honeypot.trim() !== '') {
      return true;
    }
    if (!validate()) {
      showToast('error', 'Please review the highlighted fields before sending.');
      return false;
    }
    return true;
  };

  const deliverMessage = async () => {
    // Honeypot bot check — silently discard automated spam submissions
    if (formData.honeypot.trim() !== '') {
      showToast('success', 'Thank you! Your message has been received.');
      setFormData({ name: '', email: '', message: '', honeypot: '' });
      return;
    }

    setSubmitting(true);

    const formspreeEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT;
    const emailjsService = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const emailjsTemplate = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const emailjsKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    try {
      if (formspreeEndpoint) {
        const res = await fetch(formspreeEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim(),
            message: formData.message.trim(),
          }),
        });
        if (!res.ok) throw new Error('Formspree submission failed');
        showToast('success', 'Message sent successfully! Loganathan will get back to you soon.');
      } else if (emailjsService && emailjsTemplate && emailjsKey) {
        await emailjs.send(
          emailjsService,
          emailjsTemplate,
          {
            from_name: formData.name.trim(),
            from_email: formData.email.trim(),
            message: formData.message.trim(),
          },
          { publicKey: emailjsKey }
        );
        showToast('success', 'Message sent via EmailJS! Thank you for reaching out.');
      } else {
        await new Promise((resolve) => setTimeout(resolve, 450));
        showToast(
          'success',
          'Message validated in local demo mode! Add Formspree or EmailJS keys in .env for live email delivery.'
        );
      }

      triggerConfetti();
      setFormData({ name: '', email: '', message: '', honeypot: '' });
    } catch (err) {
      showToast(
        'error',
        'Could not send message right now. Please contact directly via Email or WhatsApp.'
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    foldSendRef.current?.trigger();
  };

  return (
    <section
      id="contact"
      aria-label="Contact"
      className="relative overflow-hidden bg-surface-primary pt-20 sm:pt-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <SectionTitle
          sectionId="contact"
          eyebrow={portfolioData.contact.eyebrow}
          prefix={portfolioData.contact.headingPrefix}
          accent={portfolioData.contact.headingAccent}
          description={portfolioData.contact.description}
        />

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          {/* LEFT: Glass Contact Form with Floating Labels */}
          {settings.features?.showContactForm !== false ? (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0.35, x: -32, scale: 0.96 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.16 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <GlassCard radius="lg" hoverLift={false} strong className="relative p-6 sm:p-8 overflow-visible">
              {/* Confetti Burst Particles on Success */}
              <AnimatePresence>
                {showConfetti ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-20 flex justify-center z-20"
                  >
                    {CONFETTI_PARTICLES.map((p) => (
                      <motion.span
                        key={p.id}
                        initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                        animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.4, rotate: 180 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.85, ease: 'easeOut' }}
                        style={{ backgroundColor: p.color }}
                        className="absolute h-2.5 w-2.5 rounded-full"
                      />
                    ))}
                  </div>
                ) : null}
              </AnimatePresence>

              <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
                {/* Honeypot Spam Field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-company">Leave this field empty</label>
                  <input
                    id="contact-company"
                    name="company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.honeypot}
                    onChange={(e) => handleChange('honeypot', e.target.value)}
                  />
                </div>

                {/* Floating Label: Name */}
                <div className="relative">
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder=" "
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    className={`peer w-full rounded-2xl border theme-input px-4 pt-6 pb-2.5 text-sm sm:text-base placeholder-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-accent-electric/40 ${errors.name
                      ? 'border-accent-royal'
                      : 'focus:border-accent-electric'
                      }`}
                  />
                  <label
                    htmlFor="contact-name"
                    className="pointer-events-none absolute left-4 top-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-electric transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:font-sans peer-placeholder-shown:text-sm peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:text-ink-muted peer-focus:top-2 peer-focus:font-mono peer-focus:text-[11px] peer-focus:uppercase peer-focus:tracking-wider peer-focus:text-accent-electric"
                  >
                    Name
                  </label>
                  {errors.name ? (
                    <p id="contact-name-error" className="mt-1.5 text-xs font-medium theme-accent-royal">
                      {errors.name}
                    </p>
                  ) : null}
                </div>

                {/* Floating Label: Email */}
                <div className="relative">
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder=" "
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className={`peer w-full rounded-2xl border theme-input px-4 pt-6 pb-2.5 text-sm sm:text-base placeholder-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-accent-electric/40 ${errors.email
                      ? 'border-accent-royal'
                      : 'focus:border-accent-electric'
                      }`}
                  />
                  <label
                    htmlFor="contact-email"
                    className="pointer-events-none absolute left-4 top-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-electric transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:font-sans peer-placeholder-shown:text-sm peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:text-ink-muted peer-focus:top-2 peer-focus:font-mono peer-focus:text-[11px] peer-focus:uppercase peer-focus:tracking-wider peer-focus:text-accent-electric"
                  >
                    Email
                  </label>
                  {errors.email ? (
                    <p id="contact-email-error" className="mt-1.5 text-xs font-medium theme-accent-royal">
                      {errors.email}
                    </p>
                  ) : null}
                </div>

                {/* Floating Label: Your Message */}
                <div className="relative">
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    placeholder=" "
                    value={formData.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    className={`peer w-full resize-y rounded-2xl border theme-input px-4 pt-7 pb-3 text-sm sm:text-base placeholder-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-accent-electric/40 ${errors.message
                      ? 'border-accent-royal'
                      : 'focus:border-accent-electric'
                      }`}
                  />
                  <label
                    htmlFor="contact-message"
                    className="pointer-events-none absolute left-4 top-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-electric transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:font-sans peer-placeholder-shown:text-sm peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:text-ink-muted peer-focus:top-2.5 peer-focus:font-mono peer-focus:text-[11px] peer-focus:uppercase peer-focus:tracking-wider peer-focus:text-accent-electric"
                  >
                    Your Message
                  </label>
                  {errors.message ? (
                    <p
                      id="contact-message-error"
                      className="mt-1.5 text-xs font-medium theme-accent-royal"
                    >
                      {errors.message}
                    </p>
                  ) : null}
                </div>

                <FoldSend
                  actionRef={foldSendRef}
                  onBeforeSend={prepareSubmit}
                  onSend={deliverMessage}
                  label="Send Message"
                  pendingLabel="Sending"
                  successLabel="Sent"
                  retryLabel="Try again"
                  background="linear-gradient(135deg, #0A1B4D 0%, #1D4ED8 48%, #2F6BFF 100%)"
                  color="#FAFAFA"
                  successColor="#8CD8B6"
                  errorColor="#F29B91"
                  height={52}
                  radius={16}
                  foldDuration={480}
                  flightDuration={570}
                  resetDelay={1700}
                  disabled={submitting}
                />

                <AnimatePresence>
                  {toast ? (
                    <motion.div
                      role="status"
                      aria-live="polite"
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      className="flex items-start gap-3 rounded-2xl border border-surface-border bg-surface-ice px-4 py-3.5 text-sm text-ink-primary"
                    >
                      {toast.type === 'success' ? (
                        <CheckCircle2
                          className="h-5 w-5 shrink-0 text-accent-electric mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <AlertCircle
                          className="h-5 w-5 shrink-0 theme-accent-royal mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <p className="font-medium leading-relaxed">{toast.text}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </form>
            </GlassCard>
          </motion.div>
          ) : null}

          {/* RIGHT: Info Cards + WhatsApp Direct */}
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: prefersReduced ? 0 : 0.1 }}
            className={`flex flex-col justify-between gap-4 sm:gap-5 ${
              settings.features?.showContactForm !== false ? 'lg:col-span-5' : 'lg:col-span-12'
            }`}
          >
            <div className="space-y-4">
              {portfolioData.contact.cards.map((card, idx) => {
                const Icon = INFO_ICONS[card.icon] || Mail;
                const canCopy = card.id === 'email' || card.id === 'phone';
                const isCopied = copiedId === card.id;

                const inner = (
                  <ContactInfoCardInner
                    card={card}
                    Icon={Icon}
                    canCopy={canCopy}
                    isCopied={isCopied}
                    prefersReduced={prefersReduced}
                    onCopy={handleCopy}
                  />
                );

                return (
                  <motion.div
                    key={card.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0.35, x: 32, scale: 0.96 }}
                    whileInView={{ opacity: 1, x: 0, scale: 1 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{
                      duration: 0.45,
                      delay: prefersReduced ? 0 : idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {card.href ? (
                      <a
                        href={card.href}
                        data-cursor="interactive"
                        data-cursor-label="Open"
                        className="block rounded-card"
                      >
                        {inner}
                      </a>
                    ) : (
                      inner
                    )}
                  </motion.div>
                );
              })}
            </div>

            {settings.features?.showWhatsappSling !== false ? (
              <GlassCard radius="lg" strong className="p-6 sm:p-7 overflow-visible">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent-electric">
                Direct Messaging
              </p>
              <h3 className="mt-2 font-display text-xl font-bold text-ink-primary">
                Quick WhatsApp Chat
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-body">
                Reach out directly on WhatsApp to discuss scope, freelance timelines, or collaboration ideas.
              </p>
              <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-surface-border bg-surface-snow p-3.5 sm:p-4">
                <div className="min-w-0">
                  <p className="font-display text-sm sm:text-base font-bold text-ink-primary">
                    {portfolioData.contact.whatsappLabel}
                  </p>
                  <p
                    className={`mt-0.5 font-accent text-xs font-medium transition-colors ${
                      slingState.armed
                        ? 'text-accent-electric font-semibold'
                        : 'text-ink-muted'
                    }`}
                  >
                    {slingState.armed
                      ? 'Armed — release to launch chat'
                      : slingState.dragging
                        ? 'Pull further to arm...'
                        : 'Pull sling or tap to launch'}
                  </p>
                </div>

                <SlingButton
                  icon={MessageCircle}
                  size={56}
                  strokeWidth={3}
                  armAt={48}
                  maxPull={160}
                  launchSpeed={2600}
                  recoil={0.2}
                  flight={120}
                  particles={14}
                  spread={60}
                  axis="any"
                  tapSends
                  ariaLabel="Pull or tap to open WhatsApp Direct"
                  onStatusChange={setSlingState}
                  onSend={() => {
                    window.open(portfolioData.contact.whatsappUrl, '_blank', 'noopener,noreferrer');
                  }}
                />
              </div>
            </GlassCard>
            ) : null}
          </motion.div>
        </div>
      </div>

      {/* Big Marquee Band Above Footer */}
      <div className="relative z-10 mt-20 sm:mt-24 bg-surface-primary py-7">
        <MarqueeBand baseVelocity={-2.4} pauseOnHover reverseOnScroll innerClassName="gap-8">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.3] py-1 text-ink-primary whitespace-nowrap flex items-center gap-6"
            >
              <span>{portfolioData.contact.marqueePhrase}</span>
              <span className="font-accent font-extrabold tracking-tight text-editorial-gradient inline-block py-1">
                Loga ML
              </span>
            </span>
          ))}
        </MarqueeBand>
      </div>
    </section>
  );
}

function ContactInfoCardInner({ card, Icon, canCopy, isCopied, prefersReduced, onCopy }) {
  const { ripples, triggerRipple, removeRipple } = useClickRipple();

  return (
    <GlassCard
      onPointerDown={triggerRipple}
      whileTap={prefersReduced ? undefined : { scale: 0.975 }}
      className="relative overflow-hidden p-5 flex items-center justify-between gap-3 cursor-pointer"
    >
      <RippleLayer
        ripples={ripples}
        onComplete={removeRipple}
        colorClass="bg-[#2563EB]/20"
        ringClass="border-2 border-[#38BDF8]/80"
      />
      <div className="relative z-10 flex items-center gap-4 min-w-0">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-surface-ice border border-surface-border text-accent-electric">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-electric">
            {card.label}
          </p>
          <p className="font-display text-base sm:text-lg font-bold text-ink-primary break-words mt-0.5">
            {card.value}
          </p>
        </div>
      </div>

      {canCopy ? (
        <motion.button
          type="button"
          onClick={(e) => onCopy(e, card)}
          whileHover={prefersReduced ? undefined : { scale: 1.07 }}
          whileTap={prefersReduced ? undefined : { scale: 0.88 }}
          aria-label={`Copy ${card.label}`}
          className={`relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-accent text-[11px] font-semibold transition-colors ${
            isCopied
              ? 'border-[#2563EB] bg-[#2563EB] text-white'
              : 'theme-pill-copy'
          }`}
        >
          <AnimatePresence mode="wait">
            {isCopied ? (
              <motion.span
                key="copied"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="inline-flex items-center gap-1"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied</span>
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="inline-flex items-center gap-1"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      ) : null}
    </GlassCard>
  );
}
