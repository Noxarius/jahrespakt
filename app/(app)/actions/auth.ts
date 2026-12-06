"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  // "local" ends only this device's session, not the user's other devices.
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) {
    console.error("sign out failed", error.code, error.message);
  }
  redirect("/login?abgemeldet=1");
}
