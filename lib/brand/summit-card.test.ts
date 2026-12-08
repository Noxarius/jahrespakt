import assert from "node:assert/strict";
import { test } from "node:test";

import { shareableTitle } from "./summit-card";

test("savings goals never show their title (amounts)", () => {
  assert.equal(shareableTitle({ title: "CHF 5'000 sparen", kind: "savings" }), "Ein Sparziel");
});

test("amounts are removed from habit titles", () => {
  assert.equal(shareableTitle({ title: "2× pro Woche joggen", kind: "habit" }), "2× pro Woche joggen");
  assert.equal(shareableTitle({ title: "Jede Woche CHF 50 weniger ausgeben", kind: "habit" }), "Jede Woche weniger ausgeben");
  assert.equal(shareableTitle({ title: "Kaffee unter 4.50 Franken", kind: "habit" }), "Kaffee unter");
  assert.equal(shareableTitle({ title: "CHF 20", kind: "habit" }), "Ein Vorsatz");
});
