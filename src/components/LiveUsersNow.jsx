import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const MIN_USERS = 85000;
const MAX_USERS = 100000;
const INITIAL_USERS = 92468;
const UPDATE_INTERVAL_MS = 1800;

const DIGIT_VARIANTS = {
  enter: (direction) => ({
    opacity: 0,
    rotateX: direction > 0 ? -88 : 88,
    y: direction > 0 ? '88%' : '-88%',
    filter: 'blur(2px)',
  }),
  center: {
    opacity: 1,
    rotateX: 0,
    y: '0%',
    filter: 'blur(0px)',
  },
  exit: (direction) => ({
    opacity: 0,
    rotateX: direction > 0 ? 88 : -88,
    y: direction > 0 ? '-88%' : '88%',
    filter: 'blur(2px)',
  }),
};

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function formatUsers(value) {
  return new Intl.NumberFormat('en-IN').format(value);
}

/**
 * Animated rolling 3D flip odometer showing live simulated active visitors,
 * tuned cleanly for Light & Dark modes and compact card docks.
 */
export default function LiveUsersNow({
  initialUsers = INITIAL_USERS,
  compact = false,
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const [users, setUsers] = useState(initialUsers);
  const previousUsers = useRef(initialUsers);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    if (prefersReduced) return;
    const interval = window.setInterval(() => {
      setUsers((current) => {
        const upBias =
          current >= MAX_USERS - 1200 ? 0.25 : current <= MIN_USERS + 1200 ? 0.78 : 0.52;
        const nextDirection = Math.random() < upBias ? 1 : -1;
        const magnitude = Math.floor(Math.random() * 140) + 18;
        const next = clamp(current + nextDirection * magnitude, MIN_USERS, MAX_USERS);
        if (next !== previousUsers.current) {
          setDirection(next > previousUsers.current ? 1 : -1);
          previousUsers.current = next;
        }
        return next;
      });
    }, UPDATE_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, [prefersReduced]);

  const formattedUsers = useMemo(() => formatUsers(users), [users]);
  const characters = useMemo(() => Array.from(formattedUsers), [formattedUsers]);

  return (
    <div
      className={`flex flex-wrap items-center gap-x-1.5 gap-y-0.5 ${
        compact ? 'justify-start' : 'justify-center'
      } ${className}`}
    >
      <span
        className={`relative flex shrink-0 ${compact ? 'h-2 w-2' : 'h-2.5 w-2.5'}`}
        aria-hidden="true"
      >
        {!prefersReduced ? (
          <span className="absolute inset-0 rounded-full bg-emerald-500 opacity-40 animate-ping" />
        ) : null}
        <span className="relative h-full w-full rounded-full bg-emerald-500" />
      </span>

      <span
        className={`font-semibold tracking-tight text-ink-primary whitespace-nowrap ${
          compact ? 'text-[11px]' : 'text-[clamp(0.95rem,1.2vw,1.15rem)]'
        }`}
      >
        Live users now:
      </span>

      <span
        className={`inline-flex font-accent items-center font-bold theme-accent-royal ${
          compact ? 'text-[11px]' : 'text-[clamp(0.95rem,1.2vw,1.15rem)]'
        }`}
        aria-label={`Live users ${formattedUsers}`}
      >
        <span aria-hidden="true" className="flex items-center tabular-nums">
          {prefersReduced
            ? formattedUsers
            : characters.map((character, index) => (
                <DigitColumn
                  key={`${index}-${character === ',' ? 'comma' : 'digit'}`}
                  character={character}
                  index={index}
                  direction={direction}
                />
              ))}
        </span>
      </span>
    </div>
  );
}

function DigitColumn({ character, direction, index }) {
  const isComma = character === ',';

  return (
    <motion.span
      initial={{
        opacity: 0,
        rotateX: -56,
        y: '52%',
      }}
      animate={{
        opacity: 1,
        rotateX: 0,
        y: '0%',
      }}
      transition={{
        delay: 0.06 + index * 0.03,
        duration: 0.3,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative inline-flex h-[1.15em] overflow-hidden align-baseline"
      style={{
        perspective: 360,
        width: isComma ? '0.32em' : '0.64em',
      }}
    >
      <AnimatePresence initial={false} mode="popLayout" custom={direction}>
        <motion.span
          key={character}
          custom={direction}
          variants={DIGIT_VARIANTS}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            duration: 0.28,
            delay: index * 0.014,
            ease: 'easeInOut',
          }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {character}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}
