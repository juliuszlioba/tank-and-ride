import { Suspense } from "react";
import { notFound } from "next/navigation";
import { FormSkeleton } from "@/components/form-skeleton";
import { RecordForm } from "@/components/record-form";
import { getAllRecords, getNeighbours, getRecord } from "@/lib/data";
import { summary } from "@/lib/records";
import { updateRecord } from "../../actions";

export default function EditRecordPage({ params }: PageProps<"/records/[id]/edit">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <EditRecordForm params={params} />
    </Suspense>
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
  const [{ prev }, records] = await Promise.all([
    getNeighbours(record.kilometrage, id),
    getAllRecords(),
  ]);

  return (
    <RecordForm
      title="Edit fill-up"
      submitLabel="Save changes"
      action={updateRecord.bind(null, id)}
      average={summary(records)?.avgConsumption ?? null}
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
