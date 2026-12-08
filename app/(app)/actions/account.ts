"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type DeleteAccountState = { status: "idle" | "error"; message: string };

const confirmSchema = z.object({ confirm: z.literal("LÖSCHEN") });

// Deletes the account for good: waitlist entry (same e-mail) and the auth
// user. Profile, resolutions, check-ins, restarts, rest days, stamps, the Gipfelbuch, the letter, own ropes (with their members and invites) rope memberships and Zupfer are removed with it
// by the foreign keys (on delete cascade). Needs the service role, which
// only exists on the server.
export async function deleteAccount(
  _prev: DeleteAccountState,
  formData: FormData,
): Promise<DeleteAccountState> {
  const parsed = confirmSchema.safeParse({ confirm: String(formData.get("confirm") ?? "").trim() });
  if (!parsed.success) {
    return { status: "error", message: "Tippe LÖSCHEN in Grossbuchstaben ein, um zu bestätigen." };
  }

  // getUser() asks Supabase Auth directly: the session must really be valid.
  const supabase = await createClient();
  const { data, error: userError } = await supabase.auth.getUser();
  const user = data.user;
  if (userError || !user) redirect("/login");

  const admin = createAdminClient();
  const failed = { status: "error" as const, message: "Das Löschen hat nicht geklappt. Versuch es bitte nochmals." };

  if (user.email) {
    const { error } = await admin.from("waitlist").delete().eq("email", user.email.toLowerCase());
    if (error) {
      console.error("delete waitlist entry failed", error.code, error.message);
      return failed;
    }
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("delete auth user failed", error.status, error.message);
    return failed;
  }

  // Safety net: nothing of the user may remain.
  const leftovers = await Promise.all(
    ([
      "profiles", "resolutions", "checkins", "restarts", "letters", "rest_periods", "stamps", "journal_entries",
      "ropes", "rope_members", "rope_invites", "nudges",
    ] as const).map(async (table) => {
      const column =
        table === "profiles" ? "id"
        : table === "ropes" ? "owner_id"
        : table === "rope_invites" ? "created_by"
        : table === "nudges" ? "to_user"
        : "user_id";
      const { count } = await admin.from(table).select(column, { count: "exact", head: true }).eq(column, user.id);
      return count ?? 0;
    }),
  );
  if (leftovers.some((n) => n > 0)) {
    console.error("account deletion left rows behind", leftovers);
  }

  // Clears this device's session cookies (the user no longer exists).
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?geloescht=1");
}
