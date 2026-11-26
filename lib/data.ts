import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { withStats, type RecordRow, type RecordWithStats } from "@/lib/records";

const COLUMNS = "id, created_at, kilometrage, tank_add, tank_mark, environment";
export const PAGE_SIZE = 20;

/** The signed-in user, or a redirect to /login. RLS scopes every query below to this user. */
export async function getUser() {
  // Session checks compare token expiry with the clock, so this must run at request time.
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login");
  return { supabase, user: data.user };
}

export async function getAllRecords(): Promise<RecordRow[]> {
  const { supabase } = await getUser();
  const { data, error } = await supabase
    .from("records")
    .select(COLUMNS)
    .order("kilometrage", { ascending: true });
  if (error) throw error;
  return data as RecordRow[];
}

/**
 * A page of records, newest first. Fetches one extra (older) row so the last
 * visible row has a predecessor for its distance; that extra row is also the
 * first row of the next page, so it doubles as the "more exist" signal.
 */
export async function getRecordsPage(
  offset: number,
  limit = PAGE_SIZE,
): Promise<{ rows: RecordWithStats[]; hasMore: boolean }> {
  const { supabase } = await getUser();
  const { data, error } = await supabase
    .from("records")
    .select(COLUMNS)
    .order("kilometrage", { ascending: false })
    .range(offset, offset + limit);
  if (error) throw error;

  const fetched = data as RecordRow[];
  const hasMore = fetched.length > limit;
  const rows = withStats(fetched) // ascending; the extra row (if any) is first
    .slice(hasMore ? 1 : 0)
    .reverse();
  return { rows, hasMore };
}

export async function getRecord(id: number): Promise<RecordRow | null> {
  const { supabase } = await getUser();
  const { data, error } = await supabase
    .from("records")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as RecordRow | null;
}

export async function getLatest(): Promise<RecordRow | null> {
  const { supabase } = await getUser();
  const { data, error } = await supabase
    .from("records")
    .select(COLUMNS)
    .order("kilometrage", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as RecordRow | null;
}

/** Nearest records below and above `km`, ignoring `excludeId` (the record being edited). */
export async function getNeighbours(
  km: number,
  excludeId?: number,
): Promise<{ prev?: RecordRow; next?: RecordRow }> {
  const { supabase } = await getUser();
  let prevQuery = supabase
    .from("records")
    .select(COLUMNS)
    .lt("kilometrage", km)
    .order("kilometrage", { ascending: false })
    .limit(1);
  let nextQuery = supabase
    .from("records")
    .select(COLUMNS)
    .gt("kilometrage", km)
    .order("kilometrage", { ascending: true })
    .limit(1);
  if (excludeId !== undefined) {
    prevQuery = prevQuery.neq("id", excludeId);
    nextQuery = nextQuery.neq("id", excludeId);
  }
  const [prev, next] = await Promise.all([prevQuery, nextQuery]);
  if (prev.error) throw prev.error;
  if (next.error) throw next.error;
  return {
    prev: (prev.data as RecordRow[])[0],
    next: (next.data as RecordRow[])[0],
  };
}
