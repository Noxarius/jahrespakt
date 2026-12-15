import assert from "node:assert/strict";
import { test } from "node:test";

import { choiceForStartDate, defaultStartChoice, resolveStartDate, startChoices } from "./start-date";

const DEC = "2026-12-13";

test("before New Year the default is 01.01.2027", () => {
  assert.equal(defaultStartChoice(DEC), "2027");
  assert.deepEqual(resolveStartDate("2027", "", DEC), { ok: true, date: "2027-01-01" });
});

test("once 2027 has begun, the 2027 option is gone and today is the default", () => {
  assert.deepEqual(startChoices("2027-03-02"), ["today", "custom"]);
  assert.equal(defaultStartChoice("2027-03-02"), "today");
  assert.equal(resolveStartDate("2027", "", "2027-03-02").ok, false);
});

test("today starts today", () => {
  assert.deepEqual(resolveStartDate("today", "", DEC), { ok: true, date: DEC });
});

test("a custom date must lie between today and 31.12.2027", () => {
  assert.deepEqual(resolveStartDate("custom", "2026-12-20", DEC), { ok: true, date: "2026-12-20" });
  assert.deepEqual(resolveStartDate("custom", DEC, DEC), { ok: true, date: DEC });
  assert.deepEqual(resolveStartDate("custom", "2027-12-31", DEC), { ok: true, date: "2027-12-31" });
  assert.equal(resolveStartDate("custom", "2026-12-12", DEC).ok, false);
  assert.equal(resolveStartDate("custom", "2028-01-01", DEC).ok, false);
  assert.equal(resolveStartDate("custom", "", DEC).ok, false);
  assert.equal(resolveStartDate("custom", "13.12.2026", DEC).ok, false);
});

test("an existing start date maps back to its choice", () => {
  assert.deepEqual(choiceForStartDate("2027-01-01", DEC), { choice: "2027", custom: "" });
  assert.deepEqual(choiceForStartDate("2027-02-01", DEC), { choice: "custom", custom: "2027-02-01" });
});
