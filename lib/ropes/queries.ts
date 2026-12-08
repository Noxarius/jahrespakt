import "server-only";

import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

import { NUDGE_MESSAGES, type IncomingNudge, type NudgeCode } from "./nudges";
import type { InviteStatus, RopeMember, RopeSummary } from "./types";

// Ropes the user belongs to (RLS: membership).
export async function getMyRopes(): Promise<RopeSummary[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("ropes").select("id, name, owner_id, created_at").order("created_at");
  if (error) throw new Error(`Could not load ropes: ${error.message}`);
  return (data ?? []).map((r) => ({ id: r.id, name: r.name, isOwner: r.owner_id === user.id }));
}

// Members, altitudes and shared resolutions. Empty for non-members.
export async function getRopeOverview(ropeId: string): Promise<{ name: string; isOwner: boolean; members: RopeMember[] } | null> {
  const user = await requireUser();
  const supabase = await createClient();
  const [rope, overview] = await Promise.all([
    supabase.from("ropes").select("name, owner_id").eq("id", ropeId).maybeSingle(),
    supabase.rpc("rope_overview", { p_rope_id: ropeId }),
  ]);
  if (rope.error || overview.error) {
    console.error("load rope failed", rope.error?.message ?? overview.error?.message);
    return null;
  }
  if (!rope.data || !overview.data?.length) return null;
  return {
    name: rope.data.name,
    isOwner: rope.data.owner_id === user.id,
    members: overview.data as RopeMember[],
  };
}

export async function getInvitePreview(token: string) {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rope_invite_preview", { p_token: token });
  if (error) {
    console.error("invite preview failed", error.code, error.message);
    return { status: "invalid" as InviteStatus, ropeId: null, ropeName: null, inviter: null };
  }
  const row = (data ?? [])[0];
  return {
    status: (row?.status ?? "invalid") as InviteStatus,
    ropeId: (row?.rope_id ?? null) as string | null,
    ropeName: (row?.rope_name ?? null) as string | null,
    inviter: (row?.inviter ?? null) as string | null,
  };
}

export async function getDisplayName() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle();
  return (data?.display_name as string | null) ?? "";
}

export type RopePanorama = { id: string; name: string; members: RopeMember[] };

// Every rope of the user with its overview (for the shared panorama on /heute).
export async function getRopePanoramas(): Promise<RopePanorama[]> {
  const ropes = await getMyRopes();
  const overviews = await Promise.all(ropes.map((rope) => getRopeOverview(rope.id)));
  return ropes.flatMap((rope, i) => {
    const overview = overviews[i];
    return overview ? [{ id: rope.id, name: rope.name, members: overview.members }] : [];
  });
}

// People the user already nudged today (one nudge per day and person).
export async function getNudgedToday(today: string): Promise<Set<string>> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("nudges").select("to_user").eq("from_user", user.id).eq("sent_on", today);
  if (error) {
    console.error("load sent nudges failed", error.code, error.message);
    return new Set();
  }
  return new Set((data ?? []).map((n) => n.to_user as string));
}

// Unseen nudges with the sender's display name (from my_nudges()).
export async function getIncomingNudges(): Promise<IncomingNudge[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_nudges");
  if (error) {
    console.error("load nudges failed", error.code, error.message);
    return [];
  }
  return ((data ?? []) as { id: string; message_code: string; from_name: string | null }[])
    .filter((n) => n.message_code in NUDGE_MESSAGES)
    .map((n) => ({ id: n.id, code: n.message_code as NudgeCode, fromName: n.from_name ?? "Deine Seilschaft" }));
}
