"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/lib/auth";
import { awardStamps } from "@/lib/stamps/award";
import { createClient } from "@/lib/supabase/server";
import { restPeriodSchema, type RestFormState } from "@/lib/validation/rest";

function refresh() {
  revalidatePath("/heute");
  revalidatePath("/2027");
  revalidatePath("/konto");
  revalidatePath("/vorsaetze/[id]", "page");
}

// Rest days apply to all habits: such periods count neither as reached
// nor as a pause.
export async function addRestPeriod(_prev: RestFormState, formData: FormData): Promise<RestFormState> {
  const user = await requireUser();
  const parsed = restPeriodSchema.safeParse({
    starts_on: formData.get("starts_on"),
    ends_on: formData.get("ends_on"),
    reason: formData.get("reason"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Bitte prüfe deine Eingaben." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("rest_periods").insert(parsed.data);
  if (error) {
    console.error("add rest period failed", error.code, error.message);
    return { status: "error", message: "Das Speichern hat nicht geklappt. Versuch es bitte nochmals." };
  }

  await awardStamps(user.id);
  refresh();
  return { status: "success", message: "Rasttage eingetragen – erhol dich gut!" };
}

export async function deleteRestPeriod(formData: FormData) {
  await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;

  const supabase = await createClient();
  const { error } = await supabase.from("rest_periods").delete().eq("id", id.data);
  if (error) {
    console.error("delete rest period failed", error.code, error.message);
    throw new Error("Löschen fehlgeschlagen.");
  }
  refresh();
}
