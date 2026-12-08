import assert from "node:assert/strict";
import { test } from "node:test";

import type { Resolution } from "@/lib/resolutions/types";

import { overallAltitude, SUMMIT_M } from "./altitude";
import { habitYearStats, periodCells, type CheckinRow } from "./progress";
import { isPaused } from "./restarts";
import { isRestPeriod, mergeRest } from "./rest";

const habit: Resolution = {
  id: "r1",
  title: "2× pro Woche joggen",
  category: "sport",
  kind: "habit",
  cadence: "weekly",
  target_per_period: 2,
  savings_target_chf: null,
  start_date: "2027-01-01",
  status: "active",
  why_text: null,
  plan_text: null,
  is_shared: false,
};
const monthly: Resolution = { ...habit, id: "r2", cadence: "monthly", target_per_period: 1 };

const checkin = (period_start: string, count: number, resolution_id = "r1"): CheckinRow => ({
  resolution_id,
  period_start,
  count,
  amount_chf: null,
});

// Holidays Sat 09.01. – Sun 24.01.2027: weeks 11.01. and 18.01. are fully covered.
const holidays = [{ starts_on: "2027-01-09", ends_on: "2027-01-24" }];

test("merges overlapping and touching ranges", () => {
  assert.deepEqual(
    mergeRest([
      { starts_on: "2027-03-08", ends_on: "2027-03-12" },
      { starts_on: "2027-03-01", ends_on: "2027-03-05" },
      { starts_on: "2027-03-06", ends_on: "2027-03-07" },
      { starts_on: "2027-05-01", ends_on: "2027-05-02" },
    ]),
    [
      { starts_on: "2027-03-01", ends_on: "2027-03-12" },
      { starts_on: "2027-05-01", ends_on: "2027-05-02" },
    ],
  );
});

test("only completely covered periods are a rest", () => {
  assert.equal(isRestPeriod("2027-01-11", "weekly", holidays), true);
  assert.equal(isRestPeriod("2027-01-18", "weekly", holidays), true);
  assert.equal(isRestPeriod("2027-01-04", "weekly", holidays), false);
  assert.equal(isRestPeriod("2027-01-25", "weekly", holidays), false);
  // Two touching entries together cover a week.
  const split = [
    { starts_on: "2027-02-01", ends_on: "2027-02-03" },
    { starts_on: "2027-02-04", ends_on: "2027-02-07" },
  ];
  assert.equal(isRestPeriod("2027-02-01", "weekly", split), true);
  assert.equal(isRestPeriod("2027-01-01", "monthly", holidays), false);
  assert.equal(isRestPeriod("2027-02-01", "monthly", [{ starts_on: "2027-01-30", ends_on: "2027-03-01" }]), true);
});

test("rest weeks are not counted for 'von X bisher'", () => {
  const checkins = [checkin("2027-01-04", 2), checkin("2027-01-25", 0)];
  const stats = habitYearStats(habit, checkins, "2027-02-03", [], holidays);
  // Weeks 28.12. (start week), 04.01., 11.01.*, 18.01.*, 25.01. -> 3 counted, 1 done.
  assert.equal(stats.counted, 3);
  assert.equal(stats.done, 1);
  const without = habitYearStats(habit, checkins, "2027-02-03");
  assert.equal(without.counted, 5);
});

test("a goal reached during a rest still counts", () => {
  const stats = habitYearStats(habit, [checkin("2027-01-11", 2)], "2027-02-03", [], holidays);
  assert.equal(stats.done, 1);
  assert.equal(stats.counted, 4);
});

test("elevation profile marks rest periods, also planned ones", () => {
  const cells = periodCells(habit, [], "2027-01-05", [], [
    ...holidays,
    { starts_on: "2027-07-05", ends_on: "2027-07-18" },
  ]);
  const state = (start: string) => cells.find((c) => c.start === start)?.state;
  assert.equal(state("2027-01-11"), "rest");
  assert.equal(state("2027-01-18"), "rest");
  assert.equal(state("2027-07-05"), "rest");
  assert.equal(state("2027-07-12"), "rest");
  assert.equal(state("2027-01-04"), "current");
  assert.equal(state("2027-07-19"), "future");
});

test("rest periods do not cost altitude", () => {
  const reached = [checkin("2027-01-04", 2)];
  const normal = overallAltitude([habit], reached, "2027-02-03");
  const rested = overallAltitude([habit], reached, "2027-02-03", [], holidays);
  // 1 of 53 weeks vs 1 of 51 weeks: resting never lowers the climb.
  assert.equal(normal, Math.round(SUMMIT_M / 53));
  assert.equal(rested, Math.round(SUMMIT_M / 51));
  assert.ok(rested >= normal);
});

test("no pause after a rest period", () => {
  const counts = new Map<string, number>();
  // Today is in the week of 25.01.: the last week (18.01.) was a rest.
  assert.equal(isPaused(habit, counts, [], "2027-01-26", holidays), false);
  assert.equal(isPaused(habit, counts, [], "2027-01-26"), true);
  // The week after the rest (25.01.) is missed again: a normal pause.
  assert.equal(isPaused(habit, counts, [], "2027-02-02", holidays), true);
  assert.equal(isPaused(monthly, counts, [], "2027-02-02", holidays), true);
});
