import "server-only";

import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// Free plan: at most 3 active resolutions. Archived ones do not count.
// The database enforces the same rule (trigger resolutions_free_limit).
export const FREE_ACTIVE_LIMIT = 3;

export type LimitState = { active: number; premium: boolean; atLimit: boolean };

export async function getLimitState(): Promise<LimitState> {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ count, error }, { data: profile }] = await Promise.all([
    supabase.from("resolutions").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("profiles").select("is_premium, premium_until").eq("id", user.id).maybeSingle(),
  ]);
  if (error) throw new Error(`Could not count resolutions: ${error.message}`);

  // premium_until is compared on the server per request, never on the client.
  const premium =
    !!profile?.is_premium &&
    (!profile.premium_until || new Date(profile.premium_until).getTime() > Date.now());
  const active = count ?? 0;
  return { active, premium, atLimit: !premium && active >= FREE_ACTIVE_LIMIT };
}

// The trigger's error, in case a parallel request won the race.
export function isLimitError(error: { message?: string } | null) {
  return error?.message?.includes("free_limit_reached") ?? false;
}
