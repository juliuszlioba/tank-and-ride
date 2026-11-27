/** The bike's six-step fuel gauge (0 = reserve, 5 = full), read-only. */
export function FuelSegments({ value }: { value: number }) {
  return (
    <div
      className="flex items-end gap-[3px]"
      role="img"
      aria-label={`Gauge ${value} of 5 before filling`}
    >
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <i
          key={i}
          className={i <= value ? "w-[9px] rounded-[2px] bg-amber" : "w-[9px] rounded-[2px] bg-muted"}
          style={{ height: 14 + i * 5 }}
        />
      ))}
    </div>
  );
}
