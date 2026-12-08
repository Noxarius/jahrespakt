"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import type { RestRow } from "@/lib/checkins/rest";
import { isPaused, previousPeriodStart, restartMarks, type RestartRow } from "@/lib/checkins/restarts";
import { periodStart, todayZurich } from "@/lib/periods";
import { RESOLUTION_COLUMNS } from "@/lib/resolutions/queries";
import { MAX_TARGET, type Resolution } from "@/lib/resolutions/types";
import { awardStamps } from "@/lib/stamps/award";
import { createClient } from "@/lib/supabase/server";
import { restartSchema, type RestartResult } from "@/lib/validation/checkin";

// Fresh start for a paused habit, optionally with a new goal. Progress is
// never touched: the restart is only logged and the goal changed from now on.
export async function restartResolution(resolutionId: string, target: number): Promise<RestartResult> {
  const user = await requireUser();
  const parsed = restartSchema.safeParse({ resolutionId, target });
  if (!parsed.success) return { status: "error" };

  const supabase = await createClient();
  const { data: resolution } = await supabase
    .from("resolutions")
    .select(RESOLUTION_COLUMNS)
    .eq("id", parsed.data.resolutionId)
    .eq("status", "active")
    .maybeSingle<Resolution>();
  if (!resolution || resolution.kind !== "habit") return { status: "error" };
  if (parsed.data.target > MAX_TARGET[resolution.cadence]) return { status: "error" };

  // Only a paused resolution can be restarted (once per period).
  const today = todayZurich();
  const last = previousPeriodStart(today, resolution.cadence);
  const [{ data: checkins }, { data: restarts }, { data: rest }] = await Promise.all([
    supabase
      .from("checkins")
      .select("period_start, count")
      .eq("resolution_id", resolution.id)
      .in("period_start", [last, periodStart(today, resolution.cadence)]),
    supabase
      .from("restarts")
      .select("resolution_id, restarted_at, previous_target, new_target")
      .eq("resolution_id", resolution.id),
    supabase.from("rest_periods").select("starts_on, ends_on"),
  ]);
  const counts = new Map((checkins ?? []).map((c) => [c.period_start as string, c.count as number]));
  const marks = restartMarks(resolution, (restarts ?? []) as RestartRow[]);
  if (!isPaused(resolution, counts, marks, today, (rest ?? []) as RestRow[])) return { status: "error" };

  const { error } = await supabase.rpc("restart_resolution", {
    p_resolution_id: resolution.id,
    p_new_target: parsed.data.target,
  });
  if (error) {
    console.error("restart failed", error.code, error.message);
    return { status: "error" };
  }

  await awardStamps(user.id);
  revalidatePath("/heute");
  revalidatePath("/2027");
  revalidatePath(`/vorsaetze/${resolution.id}`);
  return { status: "ok", target: parsed.data.target };
}
