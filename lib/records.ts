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

/** "+176 km since last fill · 6.5 L/100 km", or null when inputs don't add up. */
export function previewLine(
  km: number,
  litres: number,
  prevKm: number | undefined,
): string | null {
  if (prevKm === undefined || !Number.isFinite(km) || !Number.isFinite(litres)) return null;
  const distance = km - prevKm;
  if (distance <= 0 || litres <= 0) return null;
  const consumption = (litres / distance) * 100;
  return `+${formatKm(distance)} km since last fill · ${consumption.toFixed(1)} L/100 km`;
}

export function formatKm(km: number): string {
  return km.toLocaleString("en-US");
}
