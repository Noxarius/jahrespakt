import { overallAltitude } from "@/lib/checkins/altitude";
import { displayedAltitude } from "@/lib/checkins/peak";
import type { CheckinRow } from "@/lib/checkins/progress";
import { isRestPeriod, periodEnd, type RestRow } from "@/lib/checkins/rest";
import type { RestartRow } from "@/lib/checkins/restarts";
import { todayZurich, YEAR_START } from "@/lib/periods";
import type { Resolution } from "@/lib/resolutions/types";

import { HUT_STAMPS } from "./catalog";

export type StampCheckin = CheckinRow & { created_at: string };

export type StampFacts = {
  // All resolutions, archived ones included (behaviour stamps).
  resolutions: Resolution[];
  checkins: StampCheckin[];
  restarts: RestartRow[];
  rest: RestRow[];
  hasLetter: boolean;
  journalCount: number;
  // Highest altitude reached so far (profiles.peak_altitude).
  peakAltitude: number;
};

export const JANUARY_WEEKS = ["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25"];
export const QUITTERS_WEEK = "2027-01-04";
const QUITTERS_END = "2027-01-10";

function active(row: StampCheckin) {
  return row.count > 0 || Number(row.amount_chf ?? 0) > 0;
}

// All stamp codes the facts earn today. Pure: the caller stores new ones,
// and nothing ever takes a stamp away again.
export function earnedStampCodes(facts: StampFacts, today: string): string[] {
  const codes = new Set<string>();
  const byId = new Map(facts.resolutions.map((r) => [r.id, r]));
  const habitRows = facts.checkins.filter((c) => byId.get(c.resolution_id)?.kind === "habit" && c.count > 0);
  const cadenceOf = (c: StampCheckin) => byId.get(c.resolution_id)?.cadence ?? "weekly";

  if (facts.resolutions.length > 0) codes.add("pact");
  if (facts.restarts.length > 0) codes.add("restart");
  if (facts.rest.length > 0) codes.add("rest");
  if (facts.hasLetter) codes.add("letter");
  if (facts.journalCount >= 5) codes.add("journal-5");

  // First check-in of 2027: any habit check-in in a period that reaches into 2027.
  if (today >= YEAR_START && habitRows.some((c) => periodEnd(c.period_start, cadenceOf(c)) >= YEAR_START)) {
    codes.add("first-step");
  }

  if (facts.checkins.some((c) => byId.get(c.resolution_id)?.kind === "savings" && Number(c.amount_chf ?? 0) > 0)) {
    codes.add("piggy");
  }

  // Backfilled: the row was first written after its period had ended.
  if (
    facts.checkins.some((c) => {
      const resolution = byId.get(c.resolution_id);
      if (!resolution || !active(c)) return false;
      const cadence = resolution.kind === "savings" ? "monthly" : resolution.cadence;
      return todayZurich(new Date(c.created_at)) > periodEnd(c.period_start, cadence);
    })
  ) {
    codes.add("backfill");
  }

  // Quitter's Day (second Friday of January): a check-in in the week 4.–10.1.2027.
  if (
    habitRows.some((c) => {
      if (cadenceOf(c) === "weekly") return c.period_start === QUITTERS_WEEK;
      const day = todayZurich(new Date(c.created_at));
      return day >= QUITTERS_WEEK && day <= QUITTERS_END;
    })
  ) {
    codes.add("quitters-day");
  }

  // Through January: every January week has a weekly check-in or is a rest.
  const weeklyStarts = new Set(habitRows.filter((c) => cadenceOf(c) === "weekly").map((c) => c.period_start));
  if (
    JANUARY_WEEKS.every((w) => weeklyStarts.has(w) || isRestPeriod(w, "weekly", facts.rest)) &&
    JANUARY_WEEKS.some((w) => weeklyStarts.has(w))
  ) {
    codes.add("january");
  }

  // Huts: the shown expedition altitude (never below the peak).
  const activeResolutions = facts.resolutions.filter((r) => r.status === "active");
  const altitude = displayedAltitude(
    overallAltitude(activeResolutions, facts.checkins, today, facts.restarts, facts.rest),
    facts.peakAltitude,
  );
  for (const hut of HUT_STAMPS) if (altitude >= hut.altitude) codes.add(hut.code);

  return [...codes];
}
