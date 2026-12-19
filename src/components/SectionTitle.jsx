import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import SplitText from './SplitText';

/**
 * Editorial section header with frosted sky-blue eyebrow pill,
 * Plus Jakarta Sans display heading, Sora blue-gradient accent, and arrival spotlight response.
 */
export default function SectionTitle({
  sectionId,
  eyebrow,
  prefix = '',
  accent = '',
  suffix = '',
  description = '',
  accentFirst = false,
  align = 'left',
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const isCentered = align === 'center';
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    if (!sectionId || prefersReduced) return;
    let timer;
    const onArrive = (e) => {
      if (e.detail?.id !== sectionId) return;
      clearTimeout(timer);
      setArrived(true);
      timer = setTimeout(() => setArrived(false), 950);
    };
    window.addEventListener('loga:section-arrive', onArrive);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('loga:section-arrive', onArrive);
    };
  }, [sectionId, prefersReduced]);

  return (
    <div
      data-section-beam={sectionId}
      className={`${isCentered ? 'mx-auto text-center max-w-3xl' : 'max-w-3xl'} ${className}`}
    >
      {/* Frosted Sky-Blue Eyebrow Pill */}
      {eyebrow ? (
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          animate={arrived && !prefersReduced ? { scale: [1, 1.07, 1] } : undefined}
          transition={{ duration: 0.45 }}
          className={`flex items-center mb-5 ${isCentered ? 'justify-center' : ''}`}
        >
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-accent text-[11px] font-bold uppercase tracking-[0.16em] transition-all duration-300 ${
              arrived
                ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-[0_0_24px_rgba(37,99,235,0.45)]'
                : 'theme-pill-eyebrow'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                arrived ? 'bg-white' : 'theme-accent-dot'
              }`}
              aria-hidden="true"
            />
            {eyebrow}
          </span>
        </motion.div>
      ) : null}

      {/* Editorial Heading */}
      <motion.h2
        animate={arrived && !prefersReduced ? { scale: [1, 1.015, 1] } : undefined}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-bold tracking-tight leading-[1.12] text-ink-primary origin-left"
      >
        {accentFirst ? (
          <>
            {accent ? (
              <SplitText
                text={accent}
                mode="words"
                isSerifAccent
                gradient
                className="font-extrabold pr-2"
              />
            ) : null}
            {suffix ? <SplitText text={suffix} mode="words" delay={0.08} /> : null}
          </>
        ) : (
          <>
            {prefix ? <SplitText text={prefix} mode="words" className="mr-2.5" /> : null}
            {accent ? (
              <SplitText
                text={accent}
                mode="words"
                isSerifAccent
                gradient
                delay={0.08}
                className="font-extrabold pr-1"
              />
            ) : null}
            {suffix ? <SplitText text={suffix} mode="words" delay={0.14} className="ml-2" /> : null}
          </>
        )}
      </motion.h2>

      {description ? (
        <motion.p
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-4 text-sm sm:text-base lg:text-lg leading-relaxed text-ink-body"
        >
          {description}
        </motion.p>
      ) : null}
    </div>
  );
}
