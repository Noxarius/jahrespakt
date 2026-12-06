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

// ISO 8601 week number (weeks start on Monday, week 1 contains 4 January).
export function isoWeek(date: string) {
  const d = toUtc(date);
  const weekday = d.getUTCDay() === 0 ? 7 : d.getUTCDay();
  d.setUTCDate(d.getUTCDate() + 4 - weekday);
  const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1);
  return Math.ceil(((d.getTime() - yearStart) / DAY_MS + 1) / 7);
}

const MONTHS = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];

// "KW 2 · 11.01.–17.01." or "Januar 2027".
export function periodTitle(start: string, cadence: Cadence) {
  if (cadence === "monthly") {
    return `${MONTHS[Number(start.slice(5, 7)) - 1]} ${start.slice(0, 4)}`;
  }
  const end = toDateString(new Date(toUtc(start).getTime() + 6 * DAY_MS));
  const short = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}.`;
  return `KW ${isoWeek(start)} · ${short(start)}–${short(end)}`;
}

export function monthName(start: string) {
  return MONTHS[Number(start.slice(5, 7)) - 1];
}

// Days left in the current period, today included.
export function daysLeftInPeriod(today: string, cadence: Cadence) {
  const end = new Date(toUtc(nextPeriodStart(periodStart(today, cadence), cadence)).getTime() - DAY_MS);
  return Math.round((end.getTime() - toUtc(today).getTime()) / DAY_MS) + 1;
}

export function daysUntil(today: string, target: string) {
  return Math.round((toUtc(target).getTime() - toUtc(today).getTime()) / DAY_MS);
}

// Hour of day (0-23) in Europe/Zurich.
export function zurichHour(now = new Date()) {
  return Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zurich", hour: "2-digit", hourCycle: "h23" }).format(now),
  );
}

// "Sonntag, 6. Dezember"
export function formatLongDate(date: string) {
  return new Intl.DateTimeFormat("de-CH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(toUtc(date));
}

// First period a user may edit: the resolution's start period, or the
// current one during the warm-up before the start date.
export function firstEditablePeriod(startDate: string, today: string, cadence: Cadence) {
  return periodStart(startDate < today ? startDate : today, cadence);
}
