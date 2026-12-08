import "server-only";

import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type JournalEntry = { id: string; period_start: string; text: string; created_at: string };

// Gipfelbuch lines of one resolution, oldest first. Private (RLS).
export async function getJournalEntries(resolutionId: string): Promise<JournalEntry[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("journal_entries")
    .select("id, period_start, text, created_at")
    .eq("resolution_id", resolutionId)
    .order("period_start");
  if (error) throw new Error(`Could not load journal: ${error.message}`);
  return (data ?? []) as JournalEntry[];
}
