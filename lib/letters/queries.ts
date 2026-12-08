import "server-only";

import { requireUser } from "@/lib/auth";
import { todayZurich } from "@/lib/periods";
import { createClient } from "@/lib/supabase/server";

export type Letter = {
  createdAt: string;
  unlockAt: string;
  // Only loaded once the letter is open (from unlock_at on, Europe/Zurich).
  body: string | null;
};

export async function getLetter(): Promise<Letter | null> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("letters").select("id, unlock_at, created_at").maybeSingle();
  if (error) throw new Error(`Could not load letter: ${error.message}`);
  if (!data) return null;

  const letter: Letter = { createdAt: data.created_at, unlockAt: data.unlock_at, body: null };
  if (todayZurich() < data.unlock_at) return letter;

  const { data: opened, error: bodyError } = await supabase
    .from("letters")
    .select("body")
    .eq("id", data.id)
    .single();
  if (bodyError) throw new Error(`Could not open letter: ${bodyError.message}`);
  return { ...letter, body: opened.body };
}
