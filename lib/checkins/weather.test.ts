import assert from "node:assert/strict";
import { test } from "node:test";

import { mountainWeather, WEATHER_TEXT } from "./weather";

const rest = [{ starts_on: "2027-07-05", ends_on: "2027-07-18" }];

test("before New Year: evening glow at base camp", () => {
  assert.equal(mountainWeather({ today: "2026-12-30", rest, anyPaused: true }), "abendrot");
});

test("rest days come before fog", () => {
  assert.equal(mountainWeather({ today: "2027-07-10", rest, anyPaused: true }), "huettenruhe");
  assert.equal(mountainWeather({ today: "2027-07-19", rest, anyPaused: true }), "nebel");
});

test("sun when nothing is paused, and never a storm", () => {
  assert.equal(mountainWeather({ today: "2027-03-01", rest: [], anyPaused: false }), "sonne");
  assert.deepEqual(Object.keys(WEATHER_TEXT).sort(), ["abendrot", "huettenruhe", "nebel", "sonne"]);
});
