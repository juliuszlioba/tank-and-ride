"use client";

import { useEffect, useRef, useState } from "react";

const SWEEP_MS = 1100;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * Eases from `from` to `target` on mount, then from wherever it is to each new target.
 * Jumps straight there when the user prefers reduced motion.
 */
function useSweep(target: number, from: number) {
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

/**
 * An average on a 240° dial, like the bike's own instrument cluster. Four L/100 km span,
 * centred on `scaleFrom` so the scale stays put when the shown value changes.
 */
export function ConsumptionGauge({
  value,
  scaleFrom,
  caption,
}: {
  value: number;
  scaleFrom: number;
  caption: string;
}) {
  const min = Math.max(0, Math.floor(scaleFrom) - 2);
  const max = min + 4;
  // Needle, fill and readout sweep up from the bottom of the scale as the page loads.
  const average = useSweep(value, min);
  const cx = 160, cy = 150, r = 118, start = -210, sweep = 240;
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const angle = (v: number) => ((start + ((clamp(v) - min) / (max - min)) * sweep) * Math.PI) / 180;
  const point = (v: number, radius: number) =>
    [cx + radius * Math.cos(angle(v)), cy + radius * Math.sin(angle(v))] as const;
  const arc = (from: number, to: number, radius: number) => {
    const [x1, y1] = point(from, radius);
    const [x2, y2] = point(to, radius);
    const large = ((to - from) / (max - min)) * sweep > 180 ? 1 : 0;
    return `M${x1} ${y1}A${radius} ${radius} 0 ${large} 1 ${x2} ${y2}`;
  };
  const ticks = Array.from({ length: (max - min) * 4 + 1 }, (_, i) => min + i / 4);
  const [nx, ny] = point(average, r);

  return (
    <div className="relative -mx-1.5">
      <svg viewBox="0 0 320 250" className="block h-auto w-full" aria-hidden="true">
        <defs>
          <linearGradient id="gauge-fill" x1="0" x2="1">
            <stop offset="0" stopColor="#7a1a1d" />
            <stop offset="1" stopColor="var(--red)" />
          </linearGradient>
        </defs>
        <path d={arc(min, max, r)} stroke="#18181b" strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d={arc(min, average, r)} stroke="url(#gauge-fill)" strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d={arc(max - 1, max, r + 15)} stroke="var(--red)" strokeOpacity={0.5} strokeWidth={3} fill="none" />
        {ticks.map((v) => {
          const major = Number.isInteger(v);
          const [x1, y1] = point(v, r - 20);
          const [x2, y2] = point(v, r - (major ? 34 : 26));
          const [tx, ty] = point(v, r - 48);
          return (
            <g key={v}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={major ? "#8c8c94" : "#34343a"} strokeWidth={major ? 2 : 1.5} />
              {major && (
                <text x={tx} y={ty + 5} fill="#6c6c74" fontSize={15} fontWeight={600} textAnchor="middle" className="font-num">
                  {v}
                </text>
              )}
            </g>
          );
        })}
        <circle cx={nx} cy={ny} r={7} fill="#fff" stroke="var(--background)" strokeWidth={3} />
      </svg>
      <div className="absolute inset-x-0 top-1/2 text-center">
        <strong className="num block tabular-nums text-[80px] leading-[0.9] font-bold">{average.toFixed(1)}</strong>
        <span className="label">{caption}</span>
      </div>
    </div>
  );
}
