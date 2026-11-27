"use client";

import { useEffect, useRef, useState } from "react";

export const SWEEP_MS = 1100;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * Eases from `from` to `target` on mount, then from wherever it is to each new target.
 * Jumps straight there when the user prefers reduced motion.
 */
export function useSweep(target: number, from: number) {
  const [shown, setShown] = useState(from);
  const current = useRef(from);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const begin = current.current;
    if (reduce || begin === target) {
      current.current = target;
      setShown(target);
      return;
    }
    let frame = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / SWEEP_MS);
      current.current = begin + (target - begin) * easeOutCubic(t);
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return shown;
}
