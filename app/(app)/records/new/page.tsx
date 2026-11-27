import { Suspense } from "react";
import { RecordForm } from "@/components/record-form";
import { FormSkeleton } from "@/components/form-skeleton";
import { getAllRecords } from "@/lib/data";
import { summary } from "@/lib/records";
import { createRecord } from "../actions";

export default function NewRecordPage({ searchParams }: PageProps<"/records/new">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <NewRecordForm searchParams={searchParams} />
    </Suspense>
  );
}

async function NewRecordForm({
  searchParams,
}: {
  searchParams: PageProps<"/records/new">["searchParams"];
}) {
  const [{ from }, records] = await Promise.all([searchParams, getAllRecords()]);
  const latest = records.at(-1); // sorted by odometer, ascending
  return (
    <RecordForm
      title="New fill-up"
      action={createRecord}
      prevKm={latest?.kilometrage}
      average={summary(records)?.avgConsumption ?? null}
      returnTo={from === "/records" ? "/records" : "/"}
      initial={{
        kilometrage: "",
        tank_add: "",
        tank_mark: "",
        environment: latest?.environment ?? "city",
      }}
    />
  );
}
