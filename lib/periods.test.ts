import assert from "node:assert/strict";
import { test } from "node:test";

import { periodStart, periodStartsBetween } from "@/lib/periods";

test("weeks start on Monday", () => {
  assert.equal(periodStart("2027-01-03", "weekly"), "2026-12-28");
  assert.equal(periodStart("2027-01-04", "weekly"), "2027-01-04");
});

test("2027 has 53 week starts touching the year and 12 months", () => {
  assert.equal(periodStartsBetween("2027-01-01", "2027-12-31", "monthly").length, 12);
  assert.equal(periodStartsBetween("2027-01-01", "2027-12-31", "weekly").length, 53);
});
