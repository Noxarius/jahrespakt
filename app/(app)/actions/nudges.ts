"use server";

import { z } from "zod";

import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { nudgeSchema } from "@/lib/validation/ropes";

export type NudgeResult = { ok: true } | { ok: false; message: string };

// "Zupf am Seil": RLS checks that both are in the same rope, the
// database allows one nudge per day and person.
export async function sendNudge(input: { ropeId: string; toUser: string; code: string }): Promise<NudgeResult> {
  await requireUser();
  const parsed = nudgeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Bitte wähl einen Satz." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("nudges")
    .insert({ rope_id: parsed.data.ropeId, to_user: parsed.data.toUser, message_code: parsed.data.code });
  if (error?.code === "23505") return { ok: false, message: "Heute hast du schon gezupft – morgen wieder." };
  if (error) {
    console.error("send nudge failed", error.code, error.message);
    return { ok: false, message: "Das hat nicht geklappt. Versuch es bitte nochmals." };
  }
  return { ok: true };
}

// Called after the nudge card was shown. RLS: only the recipient.
export async function markNudgesSeen(ids: string[]) {
  await requireUser();
  const parsed = z.array(z.uuid()).max(20).safeParse(ids);
  if (!parsed.success || parsed.data.length === 0) return;
  const supabase = await createClient();
  const { error } = await supabase
    .from("nudges")
    .update({ seen_at: new Date().toISOString() })
    .in("id", parsed.data)
    .is("seen_at", null);
  if (error) console.error("mark nudges seen failed", error.code, error.message);
}
