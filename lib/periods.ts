import type { Cadence } from "@/lib/resolutions/types";

// Dates are plain "YYYY-MM-DD" strings in Europe/Zurich. Weeks start on Monday.
// Date math runs in UTC on date-only values, so DST never shifts a day.

const DAY_MS = 24 * 60 * 60 * 1000;

export const YEAR_START = "2027-01-01";
export const YEAR_END = "2027-12-31";

export function todayZurich(now = new Date()) {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Zurich",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function toUtc(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

function toDateString(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function periodStart(date: string, cadence: Cadence) {
  const d = toUtc(date);
  if (cadence === "monthly") return `${date.slice(0, 7)}-01`;
  const isoWeekday = d.getUTCDay() === 0 ? 7 : d.getUTCDay();
  return toDateString(new Date(d.getTime() - (isoWeekday - 1) * DAY_MS));
}

export function nextPeriodStart(start: string, cadence: Cadence) {
  const d = toUtc(start);
  if (cadence === "weekly") return toDateString(new Date(d.getTime() + 7 * DAY_MS));
  d.setUTCMonth(d.getUTCMonth() + 1);
  return toDateString(d);
}

// Period starts from the period containing `from` up to the one containing `to`.
export function periodStartsBetween(from: string, to: string, cadence: Cadence) {
  const result: string[] = [];
  const last = periodStart(to, cadence);
  for (let p = periodStart(from, cadence); p <= last; p = nextPeriodStart(p, cadence)) {
    result.push(p);
  }
  return result;
}

export function isValidPeriodStart(date: string, cadence: Cadence) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && periodStart(date, cadence) === date;
}

export function periodLabel(cadence: Cadence) {
  return cadence === "weekly" ? "diese Woche" : "diesen Monat";
}

export function formatDateCh(date: string) {
  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
}
