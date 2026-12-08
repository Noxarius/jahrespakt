"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getSiteUrl, requireUser } from "@/lib/auth";
import { ropeErrorMessage } from "@/lib/ropes/types";
import { createClient } from "@/lib/supabase/server";
import { createRopeSchema, joinRopeSchema, ropeIdSchema, type RopeFormState } from "@/lib/validation/ropes";

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Bitte prüfe deine Eingabe.";
}

export async function createRope(_prev: RopeFormState, formData: FormData): Promise<RopeFormState> {
  await requireUser();
  const parsed = createRopeSchema.safeParse({ name: formData.get("name"), displayName: formData.get("displayName") });
  if (!parsed.success) return { status: "error", message: firstIssue(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_rope", {
    p_name: parsed.data.name,
    p_display_name: parsed.data.displayName,
  });
  if (error || !data) {
    console.error("create rope failed", error?.code, error?.message);
    return { status: "error", message: ropeErrorMessage(error?.message) };
  }
  revalidatePath("/seilschaft");
  redirect(`/seilschaft/${data}`);
}

export type InviteResult = { ok: true; url: string } | { ok: false; message: string };

// A fresh single-use link, valid for 7 days. Only the owner may create it.
export async function createInvite(ropeId: string): Promise<InviteResult> {
  await requireUser();
  const id = ropeIdSchema.safeParse(ropeId);
  if (!id.success) return { ok: false, message: ropeErrorMessage(undefined) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_rope_invite", { p_rope_id: id.data });
  if (error || typeof data !== "string") {
    console.error("create invite failed", error?.code, error?.message);
    return { ok: false, message: ropeErrorMessage(error?.message) };
  }
  return { ok: true, url: `${getSiteUrl()}/seilschaft/beitreten/${data}` };
}

export async function joinRope(_prev: RopeFormState, formData: FormData): Promise<RopeFormState> {
  await requireUser();
  const parsed = joinRopeSchema.safeParse({ token: formData.get("token"), displayName: formData.get("displayName") });
  if (!parsed.success) return { status: "error", message: firstIssue(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_rope", {
    p_token: parsed.data.token,
    p_display_name: parsed.data.displayName,
  });
  if (error || !data) {
    console.error("join rope failed", error?.code, error?.message);
    return { status: "error", message: ropeErrorMessage(error?.message) };
  }
  revalidatePath("/seilschaft");
  redirect(`/seilschaft/${data}`);
}

const memberSchema = z.object({ ropeId: ropeIdSchema, userId: z.uuid() });

// Leave a rope (members) – RLS only lets you delete your own member row.
export async function leaveRope(formData: FormData) {
  const user = await requireUser();
  const id = ropeIdSchema.safeParse(formData.get("ropeId"));
  if (!id.success) redirect("/seilschaft");
  const supabase = await createClient();
  const { error } = await supabase.from("rope_members").delete().eq("rope_id", id.data).eq("user_id", user.id);
  if (error) {
    console.error("leave rope failed", error.code, error.message);
    throw new Error("Verlassen fehlgeschlagen.");
  }
  revalidatePath("/seilschaft");
  redirect("/seilschaft?verlassen=1");
}

// Owner removes a member – RLS checks the ownership.
export async function removeMember(formData: FormData) {
  await requireUser();
  const parsed = memberSchema.safeParse({ ropeId: formData.get("ropeId"), userId: formData.get("userId") });
  if (!parsed.success) redirect("/seilschaft");
  const supabase = await createClient();
  const { error } = await supabase
    .from("rope_members")
    .delete()
    .eq("rope_id", parsed.data.ropeId)
    .eq("user_id", parsed.data.userId)
    .eq("role", "member");
  if (error) {
    console.error("remove member failed", error.code, error.message);
    throw new Error("Entfernen fehlgeschlagen.");
  }
  revalidatePath(`/seilschaft/${parsed.data.ropeId}`);
}

// Owner dissolves the rope: members and invites go with it (cascade).
export async function dissolveRope(formData: FormData) {
  const user = await requireUser();
  const id = ropeIdSchema.safeParse(formData.get("ropeId"));
  if (!id.success) redirect("/seilschaft");
  const supabase = await createClient();
  const { error } = await supabase.from("ropes").delete().eq("id", id.data).eq("owner_id", user.id);
  if (error) {
    console.error("dissolve rope failed", error.code, error.message);
    throw new Error("Auflösen fehlgeschlagen.");
  }
  revalidatePath("/seilschaft");
  redirect("/seilschaft?aufgeloest=1");
}

const shareSchema = z.object({ id: z.uuid(), shared: z.enum(["true", "false"]) });

// "Für meine Seilschaft sichtbar" – opt-in per resolution.
export async function setResolutionShared(id: string, shared: boolean) {
  await requireUser();
  const parsed = shareSchema.safeParse({ id, shared: String(shared) });
  if (!parsed.success) return { ok: false };
  const supabase = await createClient();
  const { error } = await supabase
    .from("resolutions")
    .update({ is_shared: parsed.data.shared === "true" })
    .eq("id", parsed.data.id);
  if (error) {
    console.error("share resolution failed", error.code, error.message);
    return { ok: false };
  }
  revalidatePath(`/vorsaetze/${parsed.data.id}`);
  return { ok: true };
}
