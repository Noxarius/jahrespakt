import "server-only";

import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";

import { getSupabaseEnv } from "@/lib/supabase/env";

// Shown only from this sum on – a handful of metres would rather discourage.
export const TOTAL_ALTITUDE_MIN = 5000;

// Gemeinsame Höhenmeter: the sum of everyone's peak, nothing per person.
// Cached for an hour; called without a session (anon may run the function).
export async function getTotalAltitude() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  try {
    const { url, publishableKey } = getSupabaseEnv();
    const supabase = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { data, error } = await supabase.rpc("total_altitude");
    if (error) throw new Error(error.message);
    return Number(data ?? 0);
  } catch (error) {
    console.error("load total altitude failed", error);
    return 0;
  }
}
