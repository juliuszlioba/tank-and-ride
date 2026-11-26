import { Suspense } from "react";
import { RecordForm } from "@/components/record-form";
import { FormSkeleton } from "@/components/form-skeleton";
import { getLatest } from "@/lib/data";
import { createRecord } from "../actions";

export default function NewRecordPage({ searchParams }: PageProps<"/records/new">) {
  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight">Add fill-up</h1>
      <Suspense fallback={<FormSkeleton />}>
        <NewRecordForm searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function NewRecordForm({
  searchParams,
}: {
  searchParams: PageProps<"/records/new">["searchParams"];
}) {
  const [{ from }, latest] = await Promise.all([searchParams, getLatest()]);
  return (
    <RecordForm
      action={createRecord}
      prevKm={latest?.kilometrage}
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
