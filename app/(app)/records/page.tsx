import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllRecords, getRecordsPage } from "@/lib/data";
import { summary } from "@/lib/records";
import { RecordsTable } from "./records-table";

export default function RecordsPage() {
  return (
    <>
      <div className="flex items-end justify-between gap-4 pt-2 pb-6">
        <h1 className="num text-[34px] leading-none font-bold tracking-[0.02em] uppercase">
          Records
        </h1>
        <Suspense>
          <RecordCount />
        </Suspense>
      </div>
      <Suspense fallback={<TableSkeleton />}>
        <RecordsData />
      </Suspense>
    </>
  );
}

async function RecordCount() {
  const records = await getAllRecords();
  return (
    <p className="text-[13px] text-muted-foreground">
      {records.length} fill-ups · newest first
    </p>
  );
}

async function RecordsData() {
  const [{ rows, hasMore }, all] = await Promise.all([getRecordsPage(0), getAllRecords()]);
  return (
    <RecordsTable
      initialRows={rows}
      initialHasMore={hasMore}
      average={summary(all)?.avgConsumption ?? null}
    />
  );
}

function TableSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 10 }, (_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}
