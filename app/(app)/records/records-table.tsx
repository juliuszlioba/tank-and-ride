"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MoreVertical } from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RecordList, RecordListRow } from "@/components/record-list";
import { formatKm, type RecordWithStats } from "@/lib/records";
import { deleteRecord, loadRecords } from "./actions";

type PendingDelete = { row: RecordWithStats; index: number };

export function RecordsTable({
  initialRows,
  initialHasMore,
  average,
}: {
  initialRows: RecordWithStats[];
  initialHasMore: boolean;
  average: number | null;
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
    <div className="flex flex-col gap-2">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <RecordList withActions>
        {rows.map((row, index) => (
          <RecordListRow
            key={row.id}
            row={row}
            average={average}
            actions={
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label={`Actions for the ${formatKm(row.kilometrage)} km record`}
                      className="grid size-10 place-items-center rounded-full text-dim transition-colors hover:bg-accent hover:text-foreground aria-expanded:bg-accent aria-expanded:text-foreground"
                    />
                  }
                >
                  <MoreVertical className="size-[18px]" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => router.push(`/records/${row.id}/edit`)}>
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => setToDelete({ row, index })}>
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            }
          />
        ))}
      </RecordList>

      {hasMore && (
        <button
          type="button"
          onClick={loadMore}
          disabled={loading}
          className="num self-center px-5 py-3.5 text-sm font-semibold tracking-[0.14em] uppercase underline decoration-dim underline-offset-[6px] transition hover:decoration-red active:scale-[0.97] disabled:opacity-50"
        >
          {loading ? "Loading…" : "Load 20 more"}
        </button>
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
