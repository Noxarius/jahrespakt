"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/lib/auth";
import { awardStamps } from "@/lib/stamps/award";
import { createClient } from "@/lib/supabase/server";

// Awards what the user's data earns (also catches up for existing users)
// and returns the stamps not celebrated yet.
export async function syncStamps(): Promise<string[]> {
  const user = await requireUser();
  const fresh = await awardStamps(user.id);
  if (fresh.length > 0) revalidatePath("/tourenbuch");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stamps")
    .select("code")
    .is("celebrated_at", null)
    .order("earned_at");
  if (error) {
    console.error("load uncelebrated stamps failed", error.code, error.message);
    return [];
  }
  return (data ?? []).map((s) => s.code as string);
}

const codesSchema = z.array(z.string().regex(/^[a-z0-9-]{2,40}$/)).max(30);

export async function markStampsCelebrated(codes: string[]) {
  await requireUser();
  const parsed = codesSchema.safeParse(codes);
  if (!parsed.success || parsed.data.length === 0) return;
  const supabase = await createClient();
  const { error } = await supabase
    .from("stamps")
    .update({ celebrated_at: new Date().toISOString() })
    .in("code", parsed.data)
    .is("celebrated_at", null);
  if (error) console.error("mark stamps celebrated failed", error.code, error.message);
}
