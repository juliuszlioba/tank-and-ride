import { TableCell, TableHead } from "@/components/ui/table";
import { formatKm, type RecordWithStats } from "@/lib/records";

const ENV_LABEL = { city: "City", nature: "Nature", mix: "Mix" } as const;

/** Column headers shared by the home and records tables (short labels on phones). */
export function RecordHeadCells() {
  return (
    <>
      <TableHead className="text-right">
        <span className="sm:hidden">Km</span>
        <span className="hidden sm:inline">Odometer</span>
      </TableHead>
      <TableHead className="text-right">
        <span className="sm:hidden">Diff</span>
        <span className="hidden sm:inline">Difference</span>
      </TableHead>
      <TableHead className="text-right">
        <span className="sm:hidden">Fuel</span>
        <span className="hidden sm:inline">Fuel added</span>
      </TableHead>
      <TableHead>
        <span className="sm:hidden">Env</span>
        <span className="hidden sm:inline">Environment</span>
      </TableHead>
    </>
  );
}

export function RecordCells({ row }: { row: RecordWithStats }) {
  return (
    <>
      <TableCell className="text-right tabular-nums">{formatKm(row.kilometrage)}</TableCell>
      <TableCell className="text-right tabular-nums text-muted-foreground">
        {row.distance === null ? "—" : `+${formatKm(row.distance)}`}
      </TableCell>
      <TableCell className="text-right tabular-nums">{row.tank_add} L</TableCell>
      <TableCell>{row.environment ? ENV_LABEL[row.environment] : "—"}</TableCell>
    </>
  );
}
