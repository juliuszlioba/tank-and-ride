"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatKm, type RecordWithStats } from "@/lib/records";
import { deleteRecord, loadRecords } from "./actions";

const ENV_LABEL = { city: "City", nature: "Nature", mix: "Mix" } as const;

type PendingDelete = { row: RecordWithStats; index: number };

export function RecordsTable({
  initialRows,
  initialHasMore,
}: {
  initialRows: RecordWithStats[];
  initialHasMore: boolean;
}) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [hasMore, setHasMore] = useState(initialHasMore);
  // Next keeps visited pages alive; when the server sends fresh rows (after an
  // add/edit elsewhere), drop the locally loaded list and start from them.
  const [source, setSource] = useState(initialRows);
  if (source !== initialRows) {
    setSource(initialRows);
    setRows(initialRows);
    setHasMore(initialHasMore);
  }
  const [loading, startLoading] = useTransition();
  const [deleting, startDeleting] = useTransition();
  const [toDelete, setToDelete] = useState<PendingDelete | null>(null);
  const [error, setError] = useState<string | null>(null);

  function loadMore() {
    startLoading(async () => {
      const page = await loadRecords(rows.length);
      setRows((prev) => [...prev, ...page.rows]);
      setHasMore(page.hasMore);
    });
  }

  function confirmDelete() {
    if (!toDelete) return;
    const { row } = toDelete;
    startDeleting(async () => {
      const result = await deleteRecord(row.id);
      if (result.error) {
        setError(result.error);
      } else {
        // Reload what's on screen so the neighbouring distance updates.
        const page = await loadRecords(0, Math.max(rows.length - 1, 1));
        setRows(page.rows);
        setHasMore(page.hasMore);
        setError(null);
      }
      setToDelete(null);
    });
  }

  if (rows.length === 0) {
    return <p className="py-16 text-muted-foreground">No fill-ups yet.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Table>
        <TableHeader>
          <TableRow>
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
            <TableHead className="w-8">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={row.id}>
              <TableCell className="text-right tabular-nums">
                {formatKm(row.kilometrage)}
              </TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">
                {row.distance === null ? "—" : `+${formatKm(row.distance)}`}
              </TableCell>
              <TableCell className="text-right tabular-nums">{row.tank_add} L</TableCell>
              <TableCell>{row.environment ? ENV_LABEL[row.environment] : "—"}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={<Button variant="ghost" size="icon-sm" aria-label="Record actions" />}
                  >
                    <MoreHorizontal />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => router.push(`/records/${row.id}/edit`)}>
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => setToDelete({ row, index })}
                    >
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {hasMore && (
        <Button variant="outline" onClick={loadMore} disabled={loading} className="self-center">
          {loading ? "Loading…" : "Load 20 more"}
        </Button>
      )}

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete the {toDelete ? formatKm(toDelete.row.kilometrage) : ""} km record?
            </AlertDialogTitle>
            <AlertDialogDescription>{toDelete && deleteWarning(toDelete)}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function deleteWarning({ row, index }: PendingDelete): string {
  if (row.distance === null) {
    return "This is your first record. Total km tracked will start from the next record.";
  }
  if (index > 0) {
    return "The next fill-up will cover the combined distance, so its L/100 km will be off.";
  }
  return "This can't be undone.";
}
