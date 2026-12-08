import "server-only";

import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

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
