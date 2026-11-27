"use client";

import { useSweep } from "@/hooks/use-sweep";
import { formatKm } from "@/lib/records";

/**
 * A whole number that counts up from zero on mount, in step with the gauge sweep.
 * The final value reserves the width so the layout doesn't shift as digits are added.
 */
export function CountUp({ value }: { value: number }) {
  const shown = useSweep(value, 0);
  const final = formatKm(value);
  return (
    <span className="inline-grid">
      <span className="invisible col-start-1 row-start-1">{final}</span>
      <span className="col-start-1 row-start-1" aria-hidden="true">
        {formatKm(Math.round(shown))}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
