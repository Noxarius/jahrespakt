"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/lib/auth";
import { firstEditablePeriod, isValidPeriodStart, periodStart, todayZurich } from "@/lib/periods";
import type { Cadence } from "@/lib/resolutions/types";
import { awardStamps } from "@/lib/stamps/award";
import { createClient } from "@/lib/supabase/server";
import { journalSchema, type JournalResult } from "@/lib/validation/journal";

const FAILED = { status: "error", message: "Das hat nicht geklappt. Versuch es bitte nochmals." } as const;

// One Gipfelbuch line per resolution and period (written or changed).
export async function saveJournalEntry(resolutionId: string, start: string, text: string): Promise<JournalResult> {
  const user = await requireUser();
  const parsed = journalSchema.safeParse({ resolutionId, periodStart: start, text });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? FAILED.message };

  const supabase = await createClient();
  const { data: resolution } = await supabase
    .from("resolutions")
    .select("cadence, kind, start_date")
    .eq("id", parsed.data.resolutionId)
    .maybeSingle();
  if (!resolution || resolution.kind !== "habit") return FAILED;

  // Only periods that already began (never the future).
  const cadence = resolution.cadence as Cadence;
  const today = todayZurich();
  const p = parsed.data.periodStart;
  if (!isValidPeriodStart(p, cadence) || p > periodStart(today, cadence)) return FAILED;
  if (p < firstEditablePeriod(resolution.start_date, today, cadence)) return FAILED;

  const { error } = await supabase
    .from("journal_entries")
    .upsert(
      { resolution_id: parsed.data.resolutionId, period_start: p, text: parsed.data.text },
      { onConflict: "resolution_id,period_start" },
    );
  if (error) {
    console.error("save journal entry failed", error.code, error.message);
    return FAILED;
  }

  await awardStamps(user.id);
  revalidatePath(`/vorsaetze/${parsed.data.resolutionId}`);
  return { status: "ok" };
}

export async function deleteJournalEntry(id: string): Promise<JournalResult> {
  await requireUser();
  if (!z.uuid().safeParse(id).success) return FAILED;
  const supabase = await createClient();
  const { data, error } = await supabase.from("journal_entries").delete().eq("id", id).select("resolution_id");
  if (error) {
    console.error("delete journal entry failed", error.code, error.message);
    return FAILED;
  }
  const resolutionId = data?.[0]?.resolution_id;
  if (resolutionId) revalidatePath(`/vorsaetze/${resolutionId}`);
  return { status: "ok" };
}
