import { Suspense } from "react";
import Link from "next/link";
import { ConsumptionChart, type ChartPoint } from "@/components/consumption-chart";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllRecords } from "@/lib/data";
import { formatKm, summary, withStats } from "@/lib/records";

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeData />
    </Suspense>
  );
}

async function HomeData() {
  const records = await getAllRecords();
  const stats = summary(records);

  if (!stats) {
    return (
      <div className="flex flex-col items-start gap-4 py-16">
        <p className="text-muted-foreground">Add your first fill-ups to see stats.</p>
        <Link href="/records/new?from=/" className={buttonVariants()}>
          Add fill-up
        </Link>
      </div>
    );
  }

  const points: ChartPoint[] = withStats(records)
    .filter((r) => r.consumption !== null)
    .map((r) => ({
      km: r.kilometrage,
      consumption: r.consumption!,
      litres: r.tank_add,
      date: r.created_at,
    }));

  return (
    <>
      <div className="flex flex-wrap gap-x-12 gap-y-6">
        <Stat value={formatKm(stats.totalKm)} unit="km" label="tracked" />
        <Stat value={stats.avgConsumption.toFixed(1)} unit="L/100 km" label="average" />
      </div>
      <ConsumptionChart data={points} average={stats.avgConsumption} />
    </>
  );
}

function Stat({ value, unit, label }: { value: string; unit: string; label: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="text-4xl font-semibold tracking-tight tabular-nums">
        {value} <span className="text-lg font-normal text-muted-foreground">{unit}</span>
      </div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

function HomeSkeleton() {
  return (
    <>
      <div className="flex flex-wrap gap-x-12 gap-y-6">
        <Skeleton className="h-16 w-44" />
        <Skeleton className="h-16 w-44" />
      </div>
      <Skeleton className="h-64 w-full" />
    </>
  );
}
