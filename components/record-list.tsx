import { cn } from "@/lib/utils";
import { consumptionBand, formatDay, formatKm, type RecordWithStats } from "@/lib/records";

const ENV_LABEL = { city: "City", nature: "Nature", mix: "Mix" } as const;
const BAND_DOT = { high: "bg-amber", low: "bg-green", even: "bg-dim" } as const;

const grid = (withActions: boolean) =>
  cn(
    "grid items-center gap-2 px-5 md:px-8",
    withActions
      ? "grid-cols-[1.35fr_0.75fr_0.8fr_0.9fr_2.25rem]"
      : "grid-cols-[1.35fr_0.75fr_0.8fr_0.9fr]",
  );

/** Hairline-separated fill-ups, newest first. Bleeds to the screen edges inside <main>. */
export function RecordList({
  withActions = false,
  children,
}: {
  withActions?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="-mx-5 md:-mx-8" role="table" aria-label="Fill-ups">
      <div role="row" className={cn(grid(withActions), "label pb-1.5 text-[11px] text-dim")}>
        <span role="columnheader">Odometer</span>
        <span role="columnheader" className="text-right">
          +km
        </span>
        <span role="columnheader" className="text-right">
          Litres
        </span>
        <span role="columnheader" className="text-right">
          L/100
        </span>
        {withActions && (
          <span role="columnheader" className="sr-only">
            Actions
          </span>
        )}
      </div>
      <div role="rowgroup" className="divide-y divide-border">
        {children}
      </div>
    </div>
  );
}

export function RecordListRow({
  row,
  average,
  actions,
}: {
  row: RecordWithStats;
  average: number | null;
  actions?: React.ReactNode;
}) {
  const band =
    row.consumption !== null && average !== null ? consumptionBand(row.consumption, average) : null;
  return (
    <div
      role="row"
      className={cn(grid(actions !== undefined), "py-3 transition-colors hover:bg-muted")}
    >
      <div role="cell">
        <div className="num text-xl leading-tight font-semibold">{formatKm(row.kilometrage)}</div>
        <div className="text-xs text-muted-foreground">
          {formatDay(row.created_at)} · {row.environment ? ENV_LABEL[row.environment] : "—"}
        </div>
      </div>
      <span role="cell" className="num text-right text-[17px] font-medium text-[#b9b9bf]">
        {row.distance === null ? "—" : `+${formatKm(row.distance)}`}
      </span>
      <span role="cell" className="num text-right text-[17px] font-medium text-[#b9b9bf]">
        {row.tank_add.toFixed(2)}
      </span>
      <span role="cell" className="num flex items-center justify-end gap-2 text-xl font-semibold">
        {band && <i className={cn("size-1.5 rounded-full", BAND_DOT[band])} aria-hidden="true" />}
        {row.consumption === null ? (
          <span className="text-dim">—</span>
        ) : (
          row.consumption.toFixed(1)
        )}
      </span>
      {actions !== undefined && (
        <span role="cell" className="flex justify-end">
          {actions}
        </span>
      )}
    </div>
  );
}
