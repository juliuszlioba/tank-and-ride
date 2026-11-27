import { describe, expect, it } from "vitest";
import { seedRecords } from "./__fixtures__/seed-records";
import {
  previewLine,
  compareToAverage,
  consumptionBand,
  formatDay,
  recentAverage,
  summary,
  validateOdometer,
  withStats,
  type RecordRow,
} from "./records";

let nextId = 1;
function row(kilometrage: number, tank_add: number): RecordRow {
  return {
    id: nextId++,
    created_at: "2026-01-01T00:00:00Z",
    kilometrage,
    tank_add,
    tank_mark: 1,
    environment: null,
  };
}

const small = [row(1300, 5), row(1000, 0), row(1200, 12)]; // deliberately unsorted

describe("withStats", () => {
  it("sorts by kilometrage and computes distance and consumption", () => {
    const result = withStats(small);
    expect(result.map((r) => r.kilometrage)).toEqual([1000, 1200, 1300]);
    expect(result.map((r) => r.distance)).toEqual([null, 200, 100]);
    expect(result.map((r) => r.consumption)).toEqual([null, 6, 5]);
  });

  it("returns an empty array for no records", () => {
    expect(withStats([])).toEqual([]);
  });

  it("matches known seed values", () => {
    const result = withStats(seedRecords.map((r) => row(r.kilometrage, r.tank_add)));
    expect(result).toHaveLength(110);
    expect(result[1].consumption).toBeCloseTo(5.254, 2); // 30 L over 571 km
    expect(result.at(-1)!.consumption).toBeCloseTo(6.6, 2); // 11.88 L over 180 km
  });
});

describe("summary", () => {
  it("computes total km and litres-weighted average", () => {
    const s = summary(small)!;
    expect(s.totalKm).toBe(300);
    expect(s.avgConsumption).toBeCloseTo((17 / 300) * 100, 6);
  });

  it("uses total litres / total km, not the mean of per-fill values", () => {
    // fills: 10 L / 100 km = 10, 10 L / 400 km = 2.5 → mean 6.25, true avg 4
    const s = summary([row(0, 0), row(100, 10), row(500, 10)])!;
    expect(s.avgConsumption).toBeCloseTo(4, 6);
  });

  it("returns null with fewer than two records", () => {
    expect(summary([])).toBeNull();
    expect(summary([row(1000, 0)])).toBeNull();
  });

  it("matches the seed data", () => {
    const s = summary(seedRecords.map((r) => row(r.kilometrage, r.tank_add)))!;
    expect(s.totalKm).toBe(19250);
    expect(s.avgConsumption).toBeCloseTo(6.02, 2);
  });
});

describe("validateOdometer", () => {
  it("accepts a value between neighbours", () => {
    expect(validateOdometer({ km: 150, prev: 100, next: 200 })).toBeNull();
    expect(validateOdometer({ km: 150 })).toBeNull();
  });

  it("rejects values not above the previous record", () => {
    expect(validateOdometer({ km: 100, prev: 100 })).toMatch(/greater than 100/);
    expect(validateOdometer({ km: 50, prev: 100 })).not.toBeNull();
  });

  it("rejects values not below the next record", () => {
    expect(validateOdometer({ km: 200, prev: 100, next: 200 })).toMatch(/less than 200/);
  });

  it("rejects non-positive or non-integer values", () => {
    expect(validateOdometer({ km: Number.NaN })).not.toBeNull();
    expect(validateOdometer({ km: -1 })).not.toBeNull();
    expect(validateOdometer({ km: 10.5 })).not.toBeNull();
  });
});

describe("previewLine", () => {
  it("describes distance and consumption", () => {
    expect(previewLine(33958, 11.4, 33782)).toBe("+176 km since last fill · 6.5 L/100 km");
  });

  it("returns null when inputs are incomplete or invalid", () => {
    expect(previewLine(Number.NaN, 11, 100)).toBeNull();
    expect(previewLine(200, Number.NaN, 100)).toBeNull();
    expect(previewLine(200, 11, undefined)).toBeNull();
    expect(previewLine(100, 11, 100)).toBeNull();
    expect(previewLine(200, 0, 100)).toBeNull();
  });
});

describe("compareToAverage", () => {
  it("compares the shown one-decimal values", () => {
    expect(compareToAverage(6.33, 6.02)).toBe("0.3 above average");
    expect(compareToAverage(5.8, 6.02)).toBe("0.2 below average");
    expect(compareToAverage(6.04, 6.02)).toBe("right on average");
  });
});

describe("consumptionBand", () => {
  it("bands a fill against the average", () => {
    expect(consumptionBand(6.6, 6.02)).toBe("high");
    expect(consumptionBand(5.8, 6.02)).toBe("low");
    expect(consumptionBand(6.3, 6.02)).toBe("even");
  });
});

describe("formatDay", () => {
  it("drops the year only for the current year", () => {
    expect(formatDay("2026-10-30T08:08:12Z", 2026)).toBe("30 Oct");
    expect(formatDay("2025-06-10T08:00:00Z", 2026)).toBe("10 Jun 2025");
  });
});

describe("recentAverage", () => {
  it("averages litres over km for the last N fills only", () => {
    // last 2 fills: 10 L / 400 km + 20 L / 100 km → 30 L / 500 km = 6
    const rows = [row(0, 0), row(100, 50), row(500, 10), row(600, 20)];
    expect(recentAverage(rows, 2)).toBeCloseTo(6, 6);
  });

  it("falls back to the whole history when there are fewer fills", () => {
    const rows = [row(0, 0), row(100, 10), row(500, 10)];
    expect(recentAverage(rows, 10)).toBeCloseTo(summary(rows)!.avgConsumption, 6);
  });

  it("matches the seed data's last 10 fills", () => {
    // 114.43 L over 31,958 → 33,782 km
    expect(recentAverage(seedRecords.map((r) => row(r.kilometrage, r.tank_add)), 10)).toBeCloseTo(
      (114.43 / 1824) * 100,
      6,
    );
  });

  it("returns null with fewer than two records", () => {
    expect(recentAverage([row(1000, 0)], 10)).toBeNull();
  });
});
