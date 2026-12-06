import "server-only";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string | null;
};

// Verifies the session JWT on the server. Use in every page and server
// action of app/(app): the proxy check alone is not enough.
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (error || !sub) return null;

  const email = data.claims.email;
  return { id: sub, email: typeof email === "string" ? email : null };
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

// Absolute site URL for links in e-mails (no trailing slash).
// Vercel previews use their stable branch URL so the login link
// returns to the same preview instead of production.
export function getSiteUrl() {
  const branchUrl = process.env.VERCEL_BRANCH_URL;
  if (process.env.VERCEL_ENV === "preview" && branchUrl) {
    return `https://${branchUrl}`;
  }

  // SITE_URL is server-only. NEXT_PUBLIC_SITE_URL is the old name, kept as
  // a fallback until it is removed from all environments.
  const siteUrl = process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) {
    throw new Error("Missing SITE_URL (see .env.example).");
  }
  return siteUrl.replace(/\/+$/, "");
}
