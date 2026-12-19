import { motion, useReducedMotion } from 'framer-motion';

/**
 * Reusable SplitText reveal supporting word-by-word or character-by-character entrance.
 * Applies gradient-blue text styling directly on leaf text spans so background-clip: text
 * renders cleanly across all browsers.
 */
export default function SplitText({
  text,
  mode = 'words',
  className = '',
  delay = 0,
  stagger = 0.045,
  inView = true,
  isSerifAccent = false,
  gradient = false,
}) {
  const prefersReduced = useReducedMotion();

  if (!text) return null;

  const leafTextClass = `${gradient ? 'text-editorial-gradient' : ''}`;

  if (prefersReduced) {
    return (
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className={`${isSerifAccent ? 'font-accent font-extrabold' : ''} ${leafTextClass} ${className}`}
      >
        {text}
      </motion.span>
    );
  }

  const tokens = mode === 'chars' ? Array.from(text) : text.split(' ');

  return (
    <span
      className={`inline-flex flex-wrap ${
        isSerifAccent ? 'font-accent font-extrabold' : ''
      } ${className}`}
    >
      {tokens.map((token, idx) => {
        const displayToken =
          mode === 'chars' ? (token === ' ' ? '\u00A0' : token) : token;
        const suffix = mode === 'words' && idx < tokens.length - 1 ? '\u00A0' : '';

        return (
          <span
            key={`${token}-${idx}`}
            className="inline-block overflow-hidden align-bottom pb-[0.22em] -mb-[0.22em]"
          >
            <motion.span
              initial={{ y: '108%', opacity: 0 }}
              {...(inView
                ? {
                    whileInView: { y: '0%', opacity: 1 },
                    viewport: { once: true, amount: 0.25 },
                  }
                : {
                    animate: { y: '0%', opacity: 1 },
                  })}
              transition={{
                duration: 0.55,
                delay: delay + idx * stagger,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`inline-block ${leafTextClass}`}
            >
              {displayToken}
              {suffix}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
