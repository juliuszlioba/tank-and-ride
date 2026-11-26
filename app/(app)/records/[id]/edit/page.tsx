import { Suspense } from "react";
import { notFound } from "next/navigation";
import { FormSkeleton } from "@/components/form-skeleton";
import { RecordForm } from "@/components/record-form";
import { getNeighbours, getRecord } from "@/lib/data";
import { updateRecord } from "../../actions";

export default function EditRecordPage({ params }: PageProps<"/records/[id]/edit">) {
  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight">Edit fill-up</h1>
      <Suspense fallback={<FormSkeleton />}>
        <EditRecordForm params={params} />
      </Suspense>
    </>
  );
}

async function EditRecordForm({
  params,
}: {
  params: PageProps<"/records/[id]/edit">["params"];
}) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id)) notFound();

  const record = await getRecord(id);
  if (!record) notFound();
  const { prev } = await getNeighbours(record.kilometrage, id);

  return (
    <RecordForm
      action={updateRecord.bind(null, id)}
      prevKm={prev?.kilometrage}
      returnTo="/records"
      initial={{
        kilometrage: String(record.kilometrage),
        tank_add: String(record.tank_add),
        tank_mark: String(record.tank_mark),
        environment: record.environment ?? "",
      }}
    />
  );
}
