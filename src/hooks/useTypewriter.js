import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Smooth typewriter hook cycling through an array of role strings.
 * Respects prefers-reduced-motion by keeping the initial role static.
 */
export function useTypewriter(
  words,
  { typingSpeed = 62, deletingSpeed = 34, pauseDuration = 1900 } = {}
) {
  const prefersReduced = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState(() => (words && words.length > 0 ? words[0] : ''));
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!words || words.length === 0) return;

    if (prefersReduced) {
      setText(words[0]);
      return;
    }

    const currentWord = words[wordIndex % words.length];

    let timeoutId;
    if (!isDeleting && text === currentWord) {
      timeoutId = setTimeout(() => setIsDeleting(true), pauseDuration);
    } else if (isDeleting && text === '') {
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % words.length);
    } else {
      const delta = isDeleting ? deletingSpeed : typingSpeed;
      timeoutId = setTimeout(() => {
        setText((prev) =>
          isDeleting
            ? currentWord.slice(0, Math.max(0, prev.length - 1))
            : currentWord.slice(0, prev.length + 1)
        );
      }, delta);
    }

    return () => clearTimeout(timeoutId);
  }, [words, wordIndex, text, isDeleting, typingSpeed, deletingSpeed, pauseDuration, prefersReduced]);

  return { text, isReduced: Boolean(prefersReduced) };
}
