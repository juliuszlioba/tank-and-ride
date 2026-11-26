"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getLatest, getNeighbours, getRecord, getRecordsPage, getUser, PAGE_SIZE } from "@/lib/data";
import { ENVIRONMENTS, validateOdometer, type Environment } from "@/lib/records";

const MAX_LIMIT = 500;

export type FormValues = {
  kilometrage: string;
  tank_add: string;
  tank_mark: string;
  environment: string;
};
export type FormState = {
  errors?: Partial<Record<keyof FormValues | "form", string>>;
  values?: FormValues;
};

type Parsed = {
  kilometrage: number;
  tank_add: number;
  tank_mark: number;
  environment: Environment;
};

function readValues(formData: FormData): FormValues {
  const get = (k: string) => String(formData.get(k) ?? "").trim();
  return {
    kilometrage: get("kilometrage"),
    tank_add: get("tank_add"),
    tank_mark: get("tank_mark"),
    environment: get("environment"),
  };
}

/** Parses the form; odometer ordering is checked separately against neighbours. */
function parse(values: FormValues): { data?: Parsed; errors?: FormState["errors"] } {
  const errors: NonNullable<FormState["errors"]> = {};
  const kmDigits = values.kilometrage.replace(/\s/g, "");
  const kilometrage = /^\d+$/.test(kmDigits) ? Number(kmDigits) : Number.NaN;
  const kmError = validateOdometer({ km: kilometrage });
  if (kmError) errors.kilometrage = kmError;

  const tank_add = Number(values.tank_add.replace(",", "."));
  if (!values.tank_add || !Number.isFinite(tank_add) || tank_add <= 0 || tank_add > 100) {
    errors.tank_add = "Enter the litres added, e.g. 11.4.";
  }

  const tank_mark = Number(values.tank_mark);
  if (values.tank_mark === "" || !Number.isInteger(tank_mark) || tank_mark < 0 || tank_mark > 5) {
    errors.tank_mark = "Pick the gauge reading before filling.";
  }

  if (!ENVIRONMENTS.includes(values.environment as Environment)) {
    errors.environment = "Pick where you rode.";
  }

  if (Object.keys(errors).length) return { errors };
  return {
    data: { kilometrage, tank_add, tank_mark, environment: values.environment as Environment },
  };
}

function safeReturn(value: FormDataEntryValue | null): "/" | "/records" {
  return value === "/records" ? "/records" : "/";
}

export async function createRecord(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await getUser();
  const values = readValues(formData);
  const { data, errors } = parse(values);
  if (!data) return { errors, values };

  const latest = await getLatest();
  const kmError = validateOdometer({ km: data.kilometrage, prev: latest?.kilometrage });
  if (kmError) return { errors: { kilometrage: kmError }, values };

  const { error } = await supabase.from("records").insert(data);
  if (error) return { errors: { form: "Could not save. Try again." }, values };

  revalidatePath("/");
  revalidatePath("/records");
  redirect(safeReturn(formData.get("returnTo")));
}

export async function updateRecord(
  id: number,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase } = await getUser();
  const values = readValues(formData);
  const { data, errors } = parse(values);
  if (!data) return { errors, values };

  const original = await getRecord(id);
  if (!original) return { errors: { form: "This record no longer exists." }, values };

  // Neighbours of the record's current position: an edit may not reorder records.
  const { prev, next } = await getNeighbours(original.kilometrage, id);
  const kmError = validateOdometer({
    km: data.kilometrage,
    prev: prev?.kilometrage,
    next: next?.kilometrage,
  });
  if (kmError) return { errors: { kilometrage: kmError }, values };

  const { error } = await supabase.from("records").update(data).eq("id", id);
  if (error) return { errors: { form: "Could not save. Try again." }, values };

  revalidatePath("/");
  revalidatePath("/records");
  redirect("/records");
}

export async function loadRecords(offset: number, limit: number = PAGE_SIZE) {
  if (!Number.isInteger(offset) || offset < 0) throw new Error("Invalid offset");
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) throw new Error("Invalid limit");
  return getRecordsPage(offset, limit);
}

export async function deleteRecord(id: number): Promise<{ error?: string }> {
  if (!Number.isInteger(id)) return { error: "Invalid record." };
  const { supabase } = await getUser();
  const { error } = await supabase.from("records").delete().eq("id", id);
  if (error) return { error: "Could not delete the record." };
  revalidatePath("/");
  revalidatePath("/records");
  return {};
}
