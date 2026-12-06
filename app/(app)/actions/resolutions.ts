"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  readResolutionForm,
  resolutionIdSchema,
  toFormError,
  toRow,
  type ResolutionFormState,
} from "@/lib/validation/resolution";

const SAVE_FAILED: ResolutionFormState = {
  status: "error",
  message: "Hoppla, das Speichern hat nicht geklappt. Versuch es bitte gleich nochmals.",
};

export async function createResolution(
  _prevState: ResolutionFormState,
  formData: FormData,
): Promise<ResolutionFormState> {
  const user = await requireUser();
  const parsed = readResolutionForm(formData);
  if (!parsed.success) return toFormError(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase
    .from("resolutions")
    .insert({ ...toRow(parsed.data), kind: parsed.data.kind, user_id: user.id });

  if (error) {
    console.error("create resolution failed", error.code, error.message);
    return SAVE_FAILED;
  }

  revalidatePath("/heute");
  return { status: "success", message: parsed.data.title };
}

export async function updateResolution(
  _prevState: ResolutionFormState,
  formData: FormData,
): Promise<ResolutionFormState> {
  await requireUser();
  const id = resolutionIdSchema.safeParse(formData.get("id"));
  const parsed = readResolutionForm(formData);
  if (!id.success) return SAVE_FAILED;
  if (!parsed.success) return toFormError(parsed.error);

  const supabase = await createClient();
  // The kind filter keeps habit/savings fixed after creation.
  const { data, error } = await supabase
    .from("resolutions")
    .update(toRow(parsed.data))
    .eq("id", id.data)
    .eq("kind", parsed.data.kind)
    .select("id");

  if (error || !data?.length) {
    console.error("update resolution failed", error?.code, error?.message);
    return SAVE_FAILED;
  }

  revalidatePath("/heute");
  redirect(`/vorsaetze/${id.data}`);
}

export async function archiveResolution(formData: FormData) {
  await requireUser();
  const id = resolutionIdSchema.safeParse(formData.get("id"));
  if (!id.success) redirect("/heute");

  const supabase = await createClient();
  const { error } = await supabase
    .from("resolutions")
    .update({ status: "archived" })
    .eq("id", id.data);

  if (error) {
    console.error("archive resolution failed", error.code, error.message);
    throw new Error("Archivieren fehlgeschlagen.");
  }

  revalidatePath("/heute");
  redirect("/heute");
}

export async function restoreResolution(formData: FormData) {
  await requireUser();
  const id = resolutionIdSchema.safeParse(formData.get("id"));
  if (!id.success) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("resolutions")
    .update({ status: "active" })
    .eq("id", id.data)
    .eq("status", "archived");

  if (error) {
    console.error("restore resolution failed", error.code, error.message);
    throw new Error("Wiederherstellen fehlgeschlagen.");
  }

  revalidatePath("/heute");
  revalidatePath("/2027");
}
