// Pure fuel-consumption math. No Supabase imports here.
// Every fill-up is a full tank, so a record's consumption is
// litres added / km since the previous record × 100.

export const ENVIRONMENTS = ["city", "nature", "mix"] as const;
export type Environment = (typeof ENVIRONMENTS)[number];

export type RecordRow = {
  id: number;
  created_at: string;
  kilometrage: number;
  tank_add: number;
  tank_mark: number;
  environment: Environment | null;
};

export type RecordWithStats = RecordRow & {
  /** km since the previous record; null for the baseline (first) record */
  distance: number | null;
  /** L/100 km for this fill; null for the baseline record */
  consumption: number | null;
};

/** Sorted ascending by kilometrage, with distance and consumption per record. */
export function withStats<T extends Pick<RecordRow, "kilometrage" | "tank_add">>(
  rows: T[],
): (T & { distance: number | null; consumption: number | null })[] {
  const sorted = [...rows].sort((a, b) => a.kilometrage - b.kilometrage);
  return sorted.map((r, i) => {
    if (i === 0) return { ...r, distance: null, consumption: null };
    const distance = r.kilometrage - sorted[i - 1].kilometrage;
    const consumption = distance > 0 ? (r.tank_add / distance) * 100 : null;
    return { ...r, distance, consumption };
  });
}

/** Totals over the full history. Null when there is nothing to compute (< 2 records). */
export function summary(
  rows: Pick<RecordRow, "kilometrage" | "tank_add">[],
): { totalKm: number; avgConsumption: number } | null {
  if (rows.length < 2) return null;
  const sorted = [...rows].sort((a, b) => a.kilometrage - b.kilometrage);
  const totalKm = sorted.at(-1)!.kilometrage - sorted[0].kilometrage;
  if (totalKm <= 0) return null;
  const litres = sorted.slice(1).reduce((sum, r) => sum + r.tank_add, 0);
  return { totalKm, avgConsumption: (litres / totalKm) * 100 };
}

/**
 * Average L/100 km over the last `count` fills (litres ÷ km over that stretch, like
 * `summary`). Uses every fill there is when there are fewer. Null with < 2 records.
 */
export function recentAverage(
  rows: Pick<RecordRow, "kilometrage" | "tank_add">[],
  count: number,
): number | null {
  if (rows.length < 2 || count < 1) return null;
  const sorted = [...rows].sort((a, b) => a.kilometrage - b.kilometrage);
  const stretch = sorted.slice(-(count + 1)); // the fill before the window is its start
  const km = stretch.at(-1)!.kilometrage - stretch[0].kilometrage;
  if (km <= 0) return null;
  const litres = stretch.slice(1).reduce((sum, r) => sum + r.tank_add, 0);
  return (litres / km) * 100;
}

/** Error message for an odometer reading, or null when it is valid. */
export function validateOdometer({
  km,
  prev,
  next,
}: {
  km: number;
  prev?: number;
  next?: number;
}): string | null {
  if (!Number.isInteger(km) || km < 0) return "Enter the odometer in whole km.";
  if (prev !== undefined && km <= prev) {
    return `Must be greater than ${formatKm(prev)} (the previous record).`;
  }
  if (next !== undefined && km >= next) {
    return `Must be less than ${formatKm(next)} (the next record).`;
  }
  return null;
}

/** Distance and consumption for a fill being typed, or null when inputs don't add up. */
export function previewStats(
  km: number,
  litres: number,
  prevKm: number | undefined,
): { distance: number; consumption: number } | null {
  if (prevKm === undefined || !Number.isFinite(km) || !Number.isFinite(litres)) return null;
  const distance = km - prevKm;
  if (distance <= 0 || litres <= 0) return null;
  return { distance, consumption: (litres / distance) * 100 };
}

/** "+176 km since last fill · 6.5 L/100 km", or null when inputs don't add up. */
export function previewLine(
  km: number,
  litres: number,
  prevKm: number | undefined,
): string | null {
  const p = previewStats(km, litres, prevKm);
  if (!p) return null;
  return `+${formatKm(p.distance)} km since last fill · ${p.consumption.toFixed(1)} L/100 km`;
}

/** "0.3 above average", "right on average"; compares one-decimal values as shown. */
export function compareToAverage(consumption: number, average: number): string {
  const diff = Number(consumption.toFixed(1)) - Number(average.toFixed(1));
  if (Math.abs(diff) < 0.05) return "right on average";
  return `${Math.abs(diff).toFixed(1)} ${diff > 0 ? "above" : "below"} average`;
}

/** Colour band for a fill vs the overall average: "high" (≥0.4 above), "low" (below), else "even". */
export function consumptionBand(consumption: number, average: number): "high" | "low" | "even" {
  const diff = consumption - average;
  if (diff >= 0.4) return "high";
  if (diff < -0.05) return "low";
  return "even";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "30 Oct", or "30 Oct 2025" outside `currentYear`. UTC, so server and client agree. */
export function formatDay(iso: string, currentYear = new Date().getUTCFullYear()): string {
  const d = new Date(iso);
  const day = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return d.getUTCFullYear() === currentYear ? day : `${day} ${d.getUTCFullYear()}`;
}

export function formatKm(km: number): string {
  return km.toLocaleString("en-US");
}
