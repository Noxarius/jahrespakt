import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

import { nextPeak } from "./peak";

// The stored peak of the signed-in user (own row, RLS).
export async function getPeakAltitude(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("peak_altitude").eq("id", userId).maybeSingle();
  if (error) {
    console.error("load peak altitude failed", error.code, error.message);
    return 0;
  }
  return Number(data?.peak_altitude ?? 0);
}

// Raises the peak when the calculated altitude is higher – never lowers it.
// Users have no write right on peak_altitude (it is shown to their rope),
// so the server writes it with the service role, guarded by "peak < new".
export async function raisePeak(userId: string, calculated: number, peak: number) {
  const value = nextPeak(calculated, peak);
  if (value === null) return peak;
  try {
    const { error } = await createAdminClient()
      .from("profiles")
      .update({ peak_altitude: value })
      .eq("id", userId)
      .lt("peak_altitude", value);
    if (error) throw new Error(error.message);
    return value;
  } catch (error) {
    console.error("raise peak altitude failed", error);
    return peak;
  }
}
