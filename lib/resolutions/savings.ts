import { formatChf } from "@/lib/format";

const GOAL_YEAR = 2027;

// Current year and month (1-12) in Europe/Zurich.
function zurichYearMonth(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Zurich",
    year: "numeric",
    month: "numeric",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month") };
}

// Months left in 2027 including the current one; 12 before 2027, at least 1.
export function remainingMonths2027(now = new Date()) {
  const { year, month } = zurichYearMonth(now);
  if (year < GOAL_YEAR) return 12;
  if (year > GOAL_YEAR) return 1;
  return 12 - month + 1;
}

// Monthly amount, rounded up to the next Rappen so the goal is reached.
// `months` comes from remainingMonths2027(), computed on the server per request.
export function monthlySavingsAmount(targetChf: number, months: number) {
  return Math.ceil((targetChf / Math.max(1, months)) * 100) / 100;
}

export function describeMonthlySavings(targetChf: number, months: number) {
  return `${formatChf(monthlySavingsAmount(targetChf, months))} pro Monat (${months} ${
    months === 1 ? "Monat" : "Monate"
  } bis Ende 2027)`;
}
