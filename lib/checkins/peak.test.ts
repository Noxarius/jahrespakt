import assert from "node:assert/strict";
import { test } from "node:test";

import type { Resolution } from "@/lib/resolutions/types";

import { overallAltitude } from "./altitude";
import { displayedAltitude, nextPeak } from "./peak";
import type { CheckinRow } from "./progress";

const habit: Resolution = {
  id: "h",
  title: "1× pro Woche joggen",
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
const weeks = ["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25", "2027-02-01", "2027-02-08"];
const checkins: CheckinRow[] = weeks.map((period_start) => ({ resolution_id: "h", period_start, count: 1, amount_chf: null }));

test("a new resolution does not lower the shown altitude", () => {
  const today = "2027-02-10";
  const before = overallAltitude([habit], checkins, today);
  const peak = nextPeak(before, 0) ?? 0;
  assert.equal(displayedAltitude(before, peak), before);

  const fresh: Resolution = { ...habit, id: "n", title: "Neu", start_date: today };
  const after = overallAltitude([habit, fresh], checkins, today);
  assert.ok(after < before, "the calculated altitude halves");
  assert.equal(displayedAltitude(after, peak), before);
  assert.equal(nextPeak(after, peak), null, "the peak is never lowered");
});

test("a lowered goal history does not lower the shown altitude either", () => {
  assert.equal(displayedAltitude(300, 450), 450);
  assert.equal(nextPeak(500, 450), 500);
  assert.equal(displayedAltitude(500, 500), 500);
});

test("never above the summit", () => {
  assert.equal(displayedAltitude(2100, 0), 2027);
  assert.equal(nextPeak(2500, 2000), 2027);
});
