"use client";

import { useState } from "react";
import { ConsumptionGauge } from "@/components/consumption-gauge";
import { cn } from "@/lib/utils";

/**
 * The home dial: recent average by default, all-time on demand. The scale is set by the
 * all-time average so the ticks don't shift when switching.
 */
export function AverageDial({
  recent,
  recentCount,
  overall,
}: {
  recent: number;
  /** How many fills `recent` covers; the switch hides when that's the whole history. */
  recentCount: number;
  overall: number;
}) {
  const [mode, setMode] = useState<"recent" | "overall">("recent");
  const showRecent = mode === "recent";
  const options = [
    { value: "recent", label: `Last ${recentCount}` },
    { value: "overall", label: "All time" },
  ] as const;

  if (recentCount === 0) {
    return <ConsumptionGauge value={overall} scaleFrom={overall} caption="L / 100 km avg" />;
  }

  return (
    <div className="flex flex-col">
      <ConsumptionGauge
        value={showRecent ? recent : overall}
        scaleFrom={overall}
        caption={showRecent ? `L / 100 km · last ${recentCount}` : "L / 100 km · all time"}
      />
      <div role="group" aria-label="Average over" className="-mt-3 mb-4 flex justify-center gap-6">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={mode === o.value}
            onClick={() => setMode(o.value)}
            className={cn(
              "num relative h-11 text-[15px] font-bold tracking-[0.14em] text-dim uppercase transition-[color,transform] hover:text-muted-foreground active:scale-[0.96] aria-pressed:text-foreground",
              "after:absolute after:right-[0.14em] after:bottom-1.5 after:left-0 after:h-[3px] after:origin-left after:scale-x-0 after:rounded-full after:bg-red after:transition-transform aria-pressed:after:scale-x-100",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
