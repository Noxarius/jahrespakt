import assert from "node:assert/strict";
import { test } from "node:test";

import { buildPlanIcs, escapeText, firstOccurrence, foldLine } from "./ics";

const weekly = { freq: "WEEKLY" as const, days: ["MO" as const, "TH" as const], hour: 18, minute: 0 };

test("the first occurrence fits the schedule", () => {
  // 2027-01-01 is a Friday: the next Monday is 2027-01-04.
  assert.equal(firstOccurrence(weekly, "2027-01-01"), "2027-01-04");
  assert.equal(firstOccurrence({ freq: "MONTHLY", monthDay: 25, hour: 9, minute: 0 }, "2027-01-26"), "2027-02-25");
  assert.equal(firstOccurrence({ freq: "MONTHLY_FIRST", day: "SA", hour: 9, minute: 0 }, "2027-01-01"), "2027-01-02");
});

test("escapes text and folds long lines", () => {
  assert.equal(escapeText("Mo, Mi; a\\b\nc"), "Mo\\, Mi\; a\\\\b\\nc");
  const folded = foldLine(`SUMMARY:${"ä".repeat(60)}`);
  for (const line of folded.split("\r\n")) assert.ok(new TextEncoder().encode(line).length <= 75);
  assert.equal(folded.replace(/\r\n /g, ""), `SUMMARY:${"ä".repeat(60)}`);
});

test("builds a recurring event in Europe/Zurich until the end of 2027", () => {
  const ics = buildPlanIcs({
    uid: "abc@jahrespakt.ch",
    title: "2× pro Woche Sport",
    plan: "Mo und Do nach der Arbeit",
    schedule: weekly,
    from: "2027-01-01",
    now: new Date("2026-12-27T10:00:00Z"),
    url: "https://jahrespakt.ch/heute",
  });
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /DTSTART;TZID=Europe\/Zurich:20270104T180000\r\n/);
  assert.match(ics, /DTEND;TZID=Europe\/Zurich:20270104T183000\r\n/);
  assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=MO,TH;UNTIL=20271231T225959Z\r\n/);
  assert.match(ics, /DTSTAMP:20261227T100000Z\r\n/);
  assert.match(ics, /DESCRIPTION:Dein Plan: Mo und Do nach der Arbeit\\nEinchecken/);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
});
