"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import { periodStart, todayZurich } from "@/lib/periods";
import { createClient } from "@/lib/supabase/server";
import {
  checkinSchema,
  depositSchema,
  type CheckinResult,
  type DepositState,
} from "@/lib/validation/checkin";

function currentPeriodStarts(today = todayZurich()) {
  return [periodStart(today, "weekly"), periodStart(today, "monthly")];
}

// Current and previous periods: undo still works right after midnight.
function undoablePeriodStarts(today = todayZurich()) {
  const current = currentPeriodStarts(today);
  const previous = (["weekly", "monthly"] as const).map((cadence) => {
    const prevDay = new Date(`${periodStart(today, cadence)}T00:00:00Z`);
    prevDay.setUTCDate(prevDay.getUTCDate() - 1);
    return periodStart(prevDay.toISOString().slice(0, 10), cadence);
  });
  return [...current, ...previous];
}

async function adjust(resolutionId: string, start: string, delta: 1 | -1): Promise<CheckinResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("adjust_checkin", {
    p_resolution_id: resolutionId,
    p_period_start: start,
    p_delta: delta,
  });
  if (error) {
    console.error("adjust checkin failed", error.code, error.message);
    return { status: "error" };
  }
  revalidatePath("/2027");
  return { status: "ok", count: Number(data) };
}

// +1 for the current period. The period comes from the rendered page and
// must still be current; otherwise the page is stale (e.g. a new week began).
export async function checkIn(resolutionId: string, start: string): Promise<CheckinResult> {
  await requireUser();
  const parsed = checkinSchema.safeParse({ resolutionId, periodStart: start });
  if (!parsed.success) return { status: "error" };
  if (!currentPeriodStarts().includes(parsed.data.periodStart)) return { status: "stale" };
  return adjust(parsed.data.resolutionId, parsed.data.periodStart, 1);
}

export async function undoCheckIn(resolutionId: string, start: string): Promise<CheckinResult> {
  await requireUser();
  const parsed = checkinSchema.safeParse({ resolutionId, periodStart: start });
  if (!parsed.success || !undoablePeriodStarts().includes(parsed.data.periodStart)) {
    return { status: "error" };
  }
  return adjust(parsed.data.resolutionId, parsed.data.periodStart, -1);
}

export async function saveDeposit(
  _prevState: DepositState,
  formData: FormData,
): Promise<DepositState> {
  await requireUser();
  const parsed = depositSchema.safeParse({
    resolutionId: formData.get("resolutionId"),
    periodStart: formData.get("periodStart"),
    amount: formData.get("amount"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Bitte prüfe den Betrag." };
  }
  if (parsed.data.periodStart !== periodStart(todayZurich(), "monthly")) {
    return { status: "stale", message: "Ein neuer Monat hat begonnen – lade die Seite kurz neu." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("set_savings_deposit", {
    p_resolution_id: parsed.data.resolutionId,
    p_period_start: parsed.data.periodStart,
    p_amount_chf: parsed.data.amount,
  });
  if (error) {
    console.error("save deposit failed", error.code, error.message);
    return { status: "error", message: "Hoppla, das hat nicht geklappt. Versuch es bitte nochmals." };
  }

  revalidatePath("/2027");
  return { status: "success", message: "Gespeichert!", amount: Number(data) };
}
