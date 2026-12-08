"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import { awardStamps } from "@/lib/stamps/award";
import { createClient } from "@/lib/supabase/server";
import { letterSchema, type LetterState } from "@/lib/validation/letter";

const UNIQUE_VIOLATION = "23505";

// Seals the letter to your December self. Written once, never changed.
// The database allows it only after the first resolution (RLS).
export async function sealLetter(_prev: LetterState, formData: FormData): Promise<LetterState> {
  const user = await requireUser();
  const parsed = letterSchema.safeParse({ body: formData.get("body") });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Bitte prüfe deinen Brief." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("letters").insert({ body: parsed.data.body });

  if (error && error.code !== UNIQUE_VIOLATION) {
    console.error("seal letter failed", error.code, error.message);
    return { status: "error", message: "Das Versiegeln hat nicht geklappt. Versuch es bitte nochmals." };
  }

  // Already sealed (e.g. a second tab): just show the sealed letter.
  await awardStamps(user.id);
  revalidatePath("/2027");
  return { status: "idle", message: "" };
}
