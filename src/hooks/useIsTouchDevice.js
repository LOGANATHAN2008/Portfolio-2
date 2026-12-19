import { useEffect, useState } from 'react';

/**
 * Detects whether the primary pointer supports fine hover (desktop mouse/trackpad)
 * vs coarse/touch input so custom cursor and tilt micro-interactions disable cleanly on touch devices.
 */
export function useIsTouchDevice() {
  const [isTouch, setIsTouch] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => {
      setIsTouch(!mq.matches);
    };
    update();

    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  return isTouch;
}
