"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import { firstEditablePeriod, isValidPeriodStart, periodStart, todayZurich } from "@/lib/periods";
import type { Cadence } from "@/lib/resolutions/types";
import { awardStamps } from "@/lib/stamps/award";
import { createClient } from "@/lib/supabase/server";
import {
  adjustSchema,
  depositSchema,
  type CheckinResult,
  type DepositState,
} from "@/lib/validation/checkin";

type EditCheck = { ok: true; cadence: Cadence } | { ok: false; stale: boolean };

// A period may be changed from the resolution's first period up to the
// current one (never in the future). `expectCurrent` protects the one-tap
// card: if a new period began while the page was open, it reports "stale"
// instead of silently counting into the previous period.
async function checkEditable(
  resolutionId: string,
  start: string,
  kind: "habit" | "savings",
  expectCurrent: boolean,
): Promise<EditCheck> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("resolutions")
    .select("cadence, kind, start_date, status")
    .eq("id", resolutionId)
    .maybeSingle();
  if (!data || data.status !== "active" || data.kind !== kind) return { ok: false, stale: false };

  const cadence = (kind === "savings" ? "monthly" : data.cadence) as Cadence;
  const today = todayZurich();
  const current = periodStart(today, cadence);
  if (expectCurrent && start !== current) return { ok: false, stale: true };
  if (!isValidPeriodStart(start, cadence)) return { ok: false, stale: false };
  if (start > current || start < firstEditablePeriod(data.start_date, today, cadence)) {
    return { ok: false, stale: false };
  }
  return { ok: true, cadence };
}

// +1 or -1 check-in for one period. Progress can always be added or removed.
export async function adjustCheckin(
  resolutionId: string,
  start: string,
  delta: 1 | -1,
  expectCurrent = false,
): Promise<CheckinResult> {
  const user = await requireUser();
  const parsed = adjustSchema.safeParse({ resolutionId, periodStart: start, delta });
  if (!parsed.success) return { status: "error" };

  const check = await checkEditable(parsed.data.resolutionId, parsed.data.periodStart, "habit", expectCurrent);
  if (!check.ok) return { status: check.stale ? "stale" : "error" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("adjust_checkin", {
    p_resolution_id: parsed.data.resolutionId,
    p_period_start: parsed.data.periodStart,
    p_delta: parsed.data.delta,
  });
  if (error) {
    console.error("adjust checkin failed", error.code, error.message);
    return { status: "error" };
  }
  await awardStamps(user.id);
  revalidatePath("/2027");
  return { status: "ok", count: Number(data) };
}

// Sets (or clears with 0 / intent=clear) the deposit of one month.
export async function saveDeposit(
  _prevState: DepositState,
  formData: FormData,
): Promise<DepositState> {
  const user = await requireUser();
  const clear = formData.get("intent") === "clear";
  const parsed = depositSchema.safeParse({
    resolutionId: formData.get("resolutionId"),
    periodStart: formData.get("periodStart"),
    amount: clear ? "0" : formData.get("amount"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Bitte prüfe den Betrag." };
  }

  const check = await checkEditable(
    parsed.data.resolutionId,
    parsed.data.periodStart,
    "savings",
    formData.get("expectCurrent") === "1",
  );
  if (!check.ok) {
    return check.stale
      ? { status: "stale", message: "Ein neuer Monat hat begonnen – lade die Seite kurz neu." }
      : { status: "error", message: "Dieser Monat kann nicht geändert werden." };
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

  await awardStamps(user.id);
  revalidatePath("/2027");
  const amount = Number(data);
  return { status: "success", message: amount > 0 ? "Gespeichert!" : "Entfernt.", amount };
}
