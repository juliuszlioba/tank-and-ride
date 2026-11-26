"use server";

import { revalidatePath } from "next/cache";
import { getRecordsPage, getUser, PAGE_SIZE } from "@/lib/data";

const MAX_LIMIT = 500;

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
