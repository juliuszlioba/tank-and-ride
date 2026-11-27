import { Suspense } from "react";
import Link from "next/link";
import { CountUp } from "@/components/count-up";
import { ConsumptionChart, type ChartPoint } from "@/components/consumption-chart";
import { AverageDial } from "@/components/average-dial";
import { FuelSegments } from "@/components/fuel-gauge";
import { RecordList, RecordListRow } from "@/components/record-list";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllRecords } from "@/lib/data";
import { formatDay, formatKm, recentAverage, summary, withStats } from "@/lib/records";

const RECENT_COUNT = 5;
/** The dial shows the average over this many latest fills, with all-time as the alternative. */
const DIAL_FILLS = 10;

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
      <div className="flex flex-col items-start gap-5 py-16">
        <h1 className="num text-3xl font-bold tracking-[0.02em] uppercase">No stats yet</h1>
        <p className="text-muted-foreground">
          Log at least two fill-ups and your average consumption shows up here.
        </p>
        <Link
          href="/records/new?from=/"
          className="num flex h-12 items-center rounded-2xl bg-primary px-6 font-semibold tracking-[0.14em] text-white uppercase transition hover:bg-red active:scale-[0.98]"
        >
          Add a fill-up
        </Link>
      </div>
    );
  }

  const rows = withStats(records);
  const last = rows.at(-1)!;
  const recent = rows.slice(-RECENT_COUNT).reverse();
  // Only offer the switch when the last 10 fills differ from the whole history.
  const dialFills = records.length - 1 > DIAL_FILLS ? DIAL_FILLS : 0;
  const recentAvg = recentAverage(records, DIAL_FILLS) ?? stats.avgConsumption;
  const litres = rows.slice(1).reduce((sum, r) => sum + r.tank_add, 0);
  const points: ChartPoint[] = rows
    .filter((r) => r.consumption !== null)
    .map((r) => ({
      km: r.kilometrage,
      consumption: r.consumption!,
      litres: r.tank_add,
      date: r.created_at,
    }));

  return (
    <div className="flex flex-col gap-9">
      <h1 className="sr-only">Overview</h1>
      <section className="md:grid md:grid-cols-[minmax(0,22rem)_1fr] md:items-center md:gap-12">
        <AverageDial
          recent={recentAvg}
          recentCount={dialFills}
          overall={stats.avgConsumption}
        />
        <div className="mt-0.5 grid grid-cols-3 divide-x divide-border text-center md:grid-cols-1 md:divide-x-0 md:divide-y md:text-left">
          <Readout value={stats.totalKm} label="km tracked" />
          <Readout value={records.length} label="fill-ups" />
          <Readout value={Math.round(litres)} label="litres" />
        </div>
      </section>

      <ConsumptionChart data={points} average={stats.avgConsumption} />

      {last.consumption !== null && last.distance !== null && (
        <section className="flex items-center justify-between gap-4 border-t border-border pt-5">
          <div>
            <h2 className="label">Last fill · {formatDay(last.created_at)}</h2>
            <div className="num mt-2 text-3xl leading-none font-semibold">
              {last.consumption.toFixed(1)}
              <small className="ml-0.5 text-[15px] font-medium text-muted-foreground">L/100</small>
              <span className="ml-1.5 text-[17px] font-medium text-muted-foreground">
                {last.tank_add} L · +{formatKm(last.distance)} km
              </span>
            </div>
          </div>
          <FuelSegments value={last.tank_mark} />
        </section>
      )}

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="label">Recent fill-ups</h2>
          <Link
            href="/records"
            className="num py-2 text-sm font-semibold tracking-[0.14em] uppercase underline decoration-dim underline-offset-[6px] transition-colors hover:decoration-red"
          >
            All records
          </Link>
        </div>
        <RecordList>
          {recent.map((row) => (
            <RecordListRow key={row.id} row={row} average={stats.avgConsumption} />
          ))}
        </RecordList>
      </section>
    </div>
  );
}

function Readout({ value, label }: { value: number; label: string }) {
  return (
    <div className="md:py-4">
      <strong className="num block text-[26px] leading-tight font-semibold md:text-4xl">
        <CountUp value={value} />
      </strong>
      <span className="text-xs text-muted-foreground md:text-sm">{label}</span>
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-9">
      <Skeleton className="mx-auto aspect-[32/25] w-full max-w-[22rem] rounded-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-44 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>
  );
}
