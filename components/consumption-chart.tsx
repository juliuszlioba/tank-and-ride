"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { formatDay, formatKm } from "@/lib/records";

export type ChartPoint = {
  km: number;
  consumption: number;
  litres: number;
  date: string;
};

const MOBILE_POINTS = 20;
const HEIGHT = 168;

/**
 * L/100 km per fill-up against the odometer, with the overall average dashed across.
 * Phones show the last 20 fills, wider screens the whole history. Drag or hover to read a fill.
 */
export function ConsumptionChart({ data, average }: { data: ChartPoint[]; average: number }) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const points = isDesktop ? data : data.slice(-MOBILE_POINTS);
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (points.length < 2) return null;

  const padX = 8;
  const values = points.map((p) => p.consumption);
  const lo = Math.min(...values, average) - 0.3;
  const hi = Math.max(...values, average) + 0.3;
  const kmLo = points[0].km;
  const kmHi = points.at(-1)!.km;
  const x = (km: number) => padX + ((km - kmLo) / (kmHi - kmLo)) * Math.max(0, width - padX * 2);
  const y = (v: number) => 10 + (1 - (v - lo) / (hi - lo)) * (HEIGHT - 20);
  const coords = points.map((p) => [x(p.km), y(p.consumption)] as const);
  const line = coords.map(([px, py], i) => `${i ? "L" : "M"}${px} ${py}`).join("");
  const shown = active ?? points.length - 1;
  const current = points[shown];
  const dense = points.length > 40;

  function pick(clientX: number) {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    const rel = clientX - box.left;
    let best = 0;
    coords.forEach(([px], i) => {
      if (Math.abs(px - rel) < Math.abs(coords[best][0] - rel)) best = i;
    });
    setActive(best);
  }

  return (
    <section className="flex flex-col">
      <div className="mb-3 flex min-h-[18px] items-baseline justify-between gap-4">
        <span className="label">{isDesktop ? "All fills" : `Last ${points.length} fills`}</span>
        <span className="num text-sm font-semibold tracking-[0.04em]" aria-live="polite">
          {formatDay(current.date)} · {current.litres} L ·{" "}
          <em className="text-red not-italic">{current.consumption.toFixed(1)}</em>
        </span>
      </div>
      <div
        ref={ref}
        className="-mx-1 h-[168px] cursor-crosshair touch-pan-y select-none"
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={() => setActive(null)}
        role="img"
        aria-label={`L/100 km for ${points.length} fill-ups; average ${average.toFixed(1)}`}
      >
        {width > 0 && (
          <svg width={width} height={HEIGHT} className="block overflow-visible">
            <defs>
              <linearGradient id="chart-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--red)" stopOpacity={0.22} />
                <stop offset="1" stopColor="var(--red)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <path d={`${line}L${coords.at(-1)![0]} ${HEIGHT}L${coords[0][0]} ${HEIGHT}Z`} fill="url(#chart-area)" />
            <line x1={0} x2={width} y1={y(average)} y2={y(average)} stroke="var(--amber)" strokeOpacity={0.8} strokeWidth={1.5} strokeDasharray="5 5" />
            {active !== null && (
              <line x1={coords[active][0]} x2={coords[active][0]} y1={0} y2={HEIGHT} stroke="#3a3a40" />
            )}
            <path d={line} fill="none" stroke="var(--red)" strokeWidth={dense ? 1.75 : 2.5} strokeLinejoin="round" />
            {!dense &&
              coords.map(([px, py], i) => (
                <circle key={points[i].km} cx={px} cy={py} r={2.2} fill="var(--background)" stroke="var(--red)" strokeWidth={1.5} />
              ))}
            <circle cx={coords[shown][0]} cy={coords[shown][1]} r={5.5} fill="#fff" stroke="var(--background)" strokeWidth={3} />
          </svg>
        )}
      </div>
      <div className="num mt-2 flex justify-between text-xs font-medium tracking-[0.06em] text-dim">
        <span>{formatKm(kmLo)}</span>
        <span className="text-amber">- - avg {average.toFixed(1)}</span>
        <span>{formatKm(kmHi)} km</span>
      </div>
    </section>
  );
}
