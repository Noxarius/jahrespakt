import "server-only";

import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { resolutionIdSchema } from "@/lib/validation/resolution";

import type { Resolution } from "./types";

export const RESOLUTION_COLUMNS =
  "id, title, category, kind, cadence, target_per_period, savings_target_chf, start_date, status, why_text, plan_text, is_shared";

// All reads go through RLS: users only ever get their own rows.
export async function getActiveResolutions(): Promise<Resolution[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("resolutions")
    .select(RESOLUTION_COLUMNS)
    .eq("status", "active")
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Could not load resolutions: ${error.message}`);
  return (data ?? []) as Resolution[];
}

export async function getResolution(id: string): Promise<Resolution | null> {
  if (!resolutionIdSchema.safeParse(id).success) return null;
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("resolutions")
    .select(RESOLUTION_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Could not load resolution: ${error.message}`);
  return data as Resolution | null;
}

export async function getArchivedResolutions(): Promise<Resolution[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("resolutions")
    .select(RESOLUTION_COLUMNS)
    .eq("status", "archived")
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Could not load archived resolutions: ${error.message}`);
  return (data ?? []) as Resolution[];
}
