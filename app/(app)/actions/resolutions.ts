"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { todayZurich } from "@/lib/periods";
import { FREE_ACTIVE_LIMIT, getLimitState, isLimitError } from "@/lib/resolutions/limits";
import { awardStamps } from "@/lib/stamps/award";
import { createClient } from "@/lib/supabase/server";
import {
  readResolutionForm,
  readStartDate,
  resolutionIdSchema,
  toFormError,
  toRow,
  type ResolutionFormState,
} from "@/lib/validation/resolution";

const LIMIT_REACHED: ResolutionFormState = {
  status: "limit",
  message: "Mit Gratis kannst du bis zu 3 Vorsätze gleichzeitig verfolgen.",
};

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
  const start = readStartDate(formData, todayZurich());
  if (!parsed.success) return withStartError(toFormError(parsed.error), start);
  if (!start.ok) return withStartError({ status: "error", message: "Bitte prüfe deine Eingaben." }, start);

  // Free limit, checked on the server (and again by a database trigger).
  const limit = await getLimitState();
  if (limit.atLimit) return LIMIT_REACHED;

  const supabase = await createClient();
  const { error } = await supabase
    .from("resolutions")
    .insert({ ...toRow(parsed.data), kind: parsed.data.kind, start_date: start.date, user_id: user.id });

  if (isLimitError(error)) return LIMIT_REACHED;
  if (error) {
    console.error("create resolution failed", error.code, error.message);
    return SAVE_FAILED;
  }

  await awardStamps(user.id);
  revalidatePath("/heute");
  return {
    status: "success",
    message: parsed.data.title,
    atLimit: !limit.premium && limit.active + 1 >= FREE_ACTIVE_LIMIT,
    startDate: start.date,
  };
}

export async function updateResolution(
  _prevState: ResolutionFormState,
  formData: FormData,
): Promise<ResolutionFormState> {
  await requireUser();
  const id = resolutionIdSchema.safeParse(formData.get("id"));
  const parsed = readResolutionForm(formData);
  if (!id.success) return SAVE_FAILED;

  const supabase = await createClient();
  const today = todayZurich();
  const { data: current } = await supabase.from("resolutions").select("start_date").eq("id", id.data).maybeSingle();
  if (!current) return SAVE_FAILED;
  // The start date can only move while the resolution has not started yet,
  // so check-ins and restarts never end up before the start.
  const startEditable = today < current.start_date;
  const start = startEditable ? readStartDate(formData, today) : null;
  if (!parsed.success) return withStartError(toFormError(parsed.error), start);
  if (start && !start.ok) return withStartError({ status: "error", message: "Bitte prüfe deine Eingaben." }, start);

  // The kind filter keeps habit/savings fixed after creation.
  const { data, error } = await supabase
    .from("resolutions")
    .update(start?.ok ? { ...toRow(parsed.data), start_date: start.date } : toRow(parsed.data))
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

function withStartError(
  state: ResolutionFormState,
  start: { ok: true } | { ok: false; error: string } | null,
): ResolutionFormState {
  if (!start || start.ok) return state;
  return { ...state, fieldErrors: { ...state.fieldErrors, start_date: start.error } };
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
  // Restoring makes it active again: same free limit as creating.
  if ((await getLimitState()).atLimit) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("resolutions")
    .update({ status: "active" })
    .eq("id", id.data)
    .eq("status", "archived");

  if (isLimitError(error)) return;
  if (error) {
    console.error("restore resolution failed", error.code, error.message);
    throw new Error("Wiederherstellen fehlgeschlagen.");
  }

  revalidatePath("/heute");
  revalidatePath("/2027");
}
