import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getRecordsPage } from "@/lib/data";
import { RecordsTable } from "./records-table";

export default function RecordsPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <RecordsData />
    </Suspense>
  );
}

async function RecordsData() {
  const { rows, hasMore } = await getRecordsPage(0);
  return <RecordsTable initialRows={rows} initialHasMore={hasMore} />;
}

function TableSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 10 }, (_, i) => (
        <Skeleton key={i} className="h-9 w-full" />
      ))}
    </div>
  );
}
