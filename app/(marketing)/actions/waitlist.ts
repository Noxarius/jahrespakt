"use server";

import { createClient } from "@/lib/supabase/server";
import { waitlistSchema, type WaitlistState } from "@/lib/validation/waitlist";

const UNIQUE_VIOLATION = "23505";

export async function joinWaitlist(
  _prevState: WaitlistState,
  formData: FormData,
): Promise<WaitlistState> {
  // Honeypot: real users never fill this hidden field.
  if (formData.get("company")) {
    return { status: "success", message: "Danke! Du bist auf der Liste." };
  }

  const parsed = waitlistSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Bitte prüfe deine Eingabe.",
    };
  }

  const supabase = await createClient();
  // No .select(): the public role has insert-only access.
  const { error } = await supabase
    .from("waitlist")
    .insert({ email: parsed.data.email, source: "landing" });

  if (error?.code === UNIQUE_VIOLATION) {
    return {
      status: "success",
      message: "Du bist schon auf der Liste – wir melden uns zum Start!",
    };
  }

  if (error) {
    console.error("waitlist insert failed", error.code, error.message);
    return {
      status: "error",
      message: "Hoppla, da ging etwas schief. Versuch es bitte gleich nochmals.",
    };
  }

  return {
    status: "success",
    message: "Danke! Du bist auf der Liste. Wir melden uns zum Start am 27.12.2026.",
  };
}
