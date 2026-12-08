import assert from "node:assert/strict";
import { test } from "node:test";

import { SUMMIT_M } from "@/lib/checkins/altitude";
import type { Resolution } from "@/lib/resolutions/types";

import { HUT_STAMPS, SPECIAL_STAMPS } from "./catalog";
import { earnedStampCodes, type StampCheckin, type StampFacts } from "./rules";

const habit: Resolution = {
  id: "h",
  title: "2× pro Woche joggen",
  category: "sport",
  kind: "habit",
  cadence: "weekly",
  target_per_period: 1,
  savings_target_chf: null,
  start_date: "2027-01-01",
  status: "active",
  why_text: null,
  plan_text: null,
  is_shared: false,
};
const savings: Resolution = { ...habit, id: "s", kind: "savings", cadence: "monthly", target_per_period: null, savings_target_chf: 1000 };

const row = (resolution_id: string, period_start: string, count: number, created_at: string, amount: number | null = null): StampCheckin => ({
  resolution_id,
  period_start,
  count,
  amount_chf: amount,
  created_at,
});

const empty: StampFacts = {
  resolutions: [],
  checkins: [],
  restarts: [],
  rest: [],
  hasLetter: false,
  journalCount: 0,
  peakAltitude: 0,
};
const earned = (facts: Partial<StampFacts>, today = "2027-02-15") => earnedStampCodes({ ...empty, ...facts }, today).sort();

test("catalog: 12 huts every 169 m up to the summit, 10 special stamps", () => {
  assert.equal(HUT_STAMPS.length, 12);
  assert.deepEqual(HUT_STAMPS.slice(0, 3).map((h) => h.altitude), [169, 338, 507]);
  assert.equal(HUT_STAMPS[10].altitude, 1859);
  assert.equal(HUT_STAMPS[11].altitude, SUMMIT_M);
  assert.equal(new Set([...HUT_STAMPS, ...SPECIAL_STAMPS].map((s) => s.code)).size, 22);
});

test("nothing earned without data", () => {
  assert.deepEqual(earned({}), []);
});

test("behaviour stamps", () => {
  assert.deepEqual(earned({ resolutions: [habit] }), ["pact"]);
  const codes = earned({
    resolutions: [habit, savings],
    restarts: [{ resolution_id: "h", restarted_at: "2027-02-01T08:00:00Z", previous_target: 2, new_target: 1 }],
    rest: [{ starts_on: "2027-07-01", ends_on: "2027-07-05" }],
    hasLetter: true,
    journalCount: 5,
    checkins: [row("s", "2027-02-01", 0, "2027-02-03T10:00:00Z", 200)],
  });
  assert.deepEqual(codes.filter((c) => !c.startsWith("hut-")), ["journal-5", "letter", "pact", "piggy", "rest", "restart"]);
  // 20 % saved on one of two resolutions = 203 m: the first hut.
  assert.deepEqual(codes.filter((c) => c.startsWith("hut-")), ["hut-169"]);
  assert.ok(!earned({ resolutions: [habit], journalCount: 4 }).includes("journal-5"));
});

test("first step only counts from 2027 on", () => {
  const warmUp = row("h", "2026-12-14", 1, "2026-12-15T10:00:00Z");
  assert.ok(!earned({ resolutions: [habit], checkins: [warmUp] }, "2026-12-20").includes("first-step"));
  assert.ok(!earned({ resolutions: [habit], checkins: [warmUp] }).includes("first-step"));
  const january = row("h", "2027-01-11", 1, "2027-01-12T10:00:00Z");
  assert.ok(earned({ resolutions: [habit], checkins: [january] }).includes("first-step"));
});

test("backfill: a row first written after its period ended", () => {
  const onTime = row("h", "2027-01-11", 1, "2027-01-17T21:00:00Z");
  const late = row("h", "2027-01-11", 1, "2027-01-18T09:00:00Z");
  assert.ok(!earned({ resolutions: [habit], checkins: [onTime] }).includes("backfill"));
  assert.ok(earned({ resolutions: [habit], checkins: [late] }).includes("backfill"));
});

test("Quitter's Day and through January (rest weeks count as done)", () => {
  const weeks = ["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25"];
  const all = weeks.map((w) => row("h", w, 1, `${w}T12:00:00Z`));
  const codes = earned({ resolutions: [habit], checkins: all });
  assert.ok(codes.includes("quitters-day"));
  assert.ok(codes.includes("january"));

  const gap = all.filter((c) => c.period_start !== "2027-01-18");
  assert.ok(!earned({ resolutions: [habit], checkins: gap }).includes("january"));
  const rested = earned({ resolutions: [habit], checkins: gap, rest: [{ starts_on: "2027-01-16", ends_on: "2027-01-24" }] });
  assert.ok(rested.includes("january"));
  assert.ok(!earned({ resolutions: [habit], checkins: all.slice(1) }).includes("quitters-day"));
});

test("hut stamps follow the expedition altitude", () => {
  // Savings goal 50 % = 1'014 m: the first six huts.
  const codes = earned({ resolutions: [savings], checkins: [row("s", "2027-01-01", 0, "2027-01-05T10:00:00Z", 500)] });
  assert.deepEqual(codes.filter((c) => c.startsWith("hut-")).sort(), ["hut-1014", "hut-169", "hut-338", "hut-507", "hut-676", "hut-845"]);
  // Archived resolutions do not count for the altitude.
  const archived = earned({ resolutions: [{ ...savings, status: "archived" }], checkins: [row("s", "2027-01-01", 0, "2027-01-05T10:00:00Z", 500)] });
  assert.ok(!archived.some((c) => c.startsWith("hut-")));
  // The stored peak counts too.
  assert.ok(earned({ resolutions: [habit], peakAltitude: 400 }).includes("hut-338"));
});
