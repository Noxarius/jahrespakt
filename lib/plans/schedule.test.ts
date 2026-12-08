import assert from "node:assert/strict";
import { test } from "node:test";

import { readSchedule } from "./schedule";

test("reads listed weekdays and 'nach der Arbeit' as 18:00", () => {
  assert.deepEqual(readSchedule("Mo, Mi und Fr nach der Arbeit", "weekly", 3), {
    freq: "WEEKLY",
    days: ["MO", "WE", "FR"],
    hour: 18,
    minute: 0,
  });
});

test("reads day ranges", () => {
  const schedule = readSchedule("Mo bis Do nach dem Znacht", "weekly", 4);
  assert.equal(schedule.freq, "WEEKLY");
  assert.deepEqual(schedule.freq === "WEEKLY" && schedule.days, ["MO", "TU", "WE", "TH"]);
  assert.deepEqual(readSchedule("Sa–Mo", "weekly", 1).freq === "WEEKLY" && readSchedule("Sa–Mo", "weekly", 1), {
    freq: "WEEKLY",
    days: ["MO", "SA", "SU"],
    hour: 18,
    minute: 0,
  });
});

test("reads clock times and time-of-day words", () => {
  assert.equal(readSchedule("Ab 21 Uhr Handy weg", "weekly", 4).hour, 21);
  const clock = readSchedule("Di um 6.45 joggen", "weekly", 1);
  assert.deepEqual([clock.hour, clock.minute], [6, 45]);
  assert.equal(readSchedule("Sa morgens vor dem Zmorge", "weekly", 1).hour, 7);
  assert.equal(readSchedule("Di und Do in der Mittagspause", "weekly", 2).hour, 12);
});

test("does not mistake the German word 'so' for Sunday", () => {
  const schedule = readSchedule("so früh wie möglich", "weekly", 2);
  assert.deepEqual(schedule.freq === "WEEKLY" && schedule.days, ["MO", "TH"]);
});

test("day of month for savings plans", () => {
  assert.deepEqual(readSchedule("Am 25. direkt nach dem Lohn", "monthly", null), {
    freq: "MONTHLY",
    monthDay: 25,
    hour: 18,
    minute: 0,
  });
});

test("daily words, weekend and fallbacks", () => {
  assert.equal(readSchedule("Jeden Abend vor dem Schlafen", "weekly", 7).freq, "DAILY");
  const weekend = readSchedule("Am Wochenende offline", "weekly", 1);
  assert.deepEqual(weekend.freq === "WEEKLY" && weekend.days, ["SA", "SU"]);
  assert.equal(readSchedule("Im Zug", "monthly", 1).freq, "MONTHLY_FIRST");
  const spread = readSchedule("Im Zug", "weekly", 3);
  assert.deepEqual(spread.freq === "WEEKLY" && spread.days, ["MO", "WE", "FR"]);
});
