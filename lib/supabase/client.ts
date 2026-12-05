import { createBrowserClient } from "@supabase/ssr";

import { getSupabaseEnv } from "./env";

// Supabase client for Client Components. Uses only the public key;
// all data access is protected by Row Level Security.
export function createClient() {
  const { url, publishableKey } = getSupabaseEnv();
  return createBrowserClient(url, publishableKey);
}
