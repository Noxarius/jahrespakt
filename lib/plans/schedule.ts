import type { Cadence } from "@/lib/resolutions/types";

// Reads a recurring slot out of a free-text if-then plan, e.g.
// "Mo, Mi und Fr nach der Arbeit" -> weekly on MO, WE, FR at 18:00.
// Anything we cannot read falls back to sensible defaults.

export const WEEKDAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export type Schedule =
  | { freq: "DAILY"; hour: number; minute: number }
  | { freq: "WEEKLY"; days: Weekday[]; hour: number; minute: number }
  | { freq: "MONTHLY"; monthDay: number; hour: number; minute: number }
  | { freq: "MONTHLY_FIRST"; day: Weekday; hour: number; minute: number };

const DAY_WORDS: [RegExp, Weekday][] = [
  [/^(mo|montags?)$/i, "MO"],
  [/^(di|dienstags?)$/i, "TU"],
  [/^(mi|mittwochs?)$/i, "WE"],
  [/^(do|donnerstags?)$/i, "TH"],
  [/^(fr|freitags?)$/i, "FR"],
  [/^(sa|samstags?)$/i, "SA"],
  [/^(so|sonntags?)$/i, "SU"],
];

// Spread over the week when the plan names no day: 1x Mo, 2x Mo+Do, …
const DEFAULT_DAYS: Weekday[][] = [
  ["MO"],
  ["MO"],
  ["MO", "TH"],
  ["MO", "WE", "FR"],
  ["MO", "TU", "TH", "FR"],
  ["MO", "TU", "WE", "TH", "FR"],
  ["MO", "TU", "WE", "TH", "FR", "SA"],
  [...WEEKDAYS],
];

function dayOf(word: string): Weekday | null {
  return DAY_WORDS.find(([pattern]) => pattern.test(word))?.[1] ?? null;
}

// Day names are matched capitalised only ("so" is also a German word).
function readDays(text: string): Weekday[] {
  const days = new Set<Weekday>();
  const name = "(Mo|Di|Mi|Do|Fr|Sa|So|Montags?|Dienstags?|Mittwochs?|Donnerstags?|Freitags?|Samstags?|Sonntags?)";
  const range = new RegExp(String.raw`\b${name}\s*(?:bis|-|–)\s*${name}\b`, "g");
  let rest = text;
  for (const match of text.matchAll(range)) {
    const from = WEEKDAYS.indexOf(dayOf(match[1])!);
    const to = WEEKDAYS.indexOf(dayOf(match[2])!);
    for (let i = from; i !== (to + 1) % 7; i = (i + 1) % 7) days.add(WEEKDAYS[i]);
    rest = rest.replace(match[0], " ");
  }
  for (const match of rest.matchAll(new RegExp(String.raw`\b${name}\b`, "g"))) {
    const day = dayOf(match[1]);
    if (day) days.add(day);
  }
  if (/\bWochenende\b/i.test(text)) {
    days.add("SA");
    days.add("SU");
  }
  return WEEKDAYS.filter((d) => days.has(d));
}

function readTime(text: string): { hour: number; minute: number } {
  const clock = text.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/);
  if (clock) return { hour: Number(clock[1]), minute: Number(clock[2]) };
  const uhr = text.match(/\b([01]?\d|2[0-3])\s*Uhr\b/i);
  if (uhr) return { hour: Number(uhr[1]), minute: 0 };
  if (/morgen|zmorge|frühstück|vor der arbeit/i.test(text)) return { hour: 7, minute: 0 };
  if (/mittag|zmittag/i.test(text)) return { hour: 12, minute: 15 };
  if (/schlafen|nacht/i.test(text)) return { hour: 21, minute: 30 };
  return { hour: 18, minute: 0 };
}

export function readSchedule(plan: string, cadence: Cadence, target: number | null): Schedule {
  const time = readTime(plan);
  const monthDay = plan.match(/\bam\s+(\d{1,2})\.(?!\d)/i);
  if (monthDay && Number(monthDay[1]) >= 1 && Number(monthDay[1]) <= 28) {
    return { freq: "MONTHLY", monthDay: Number(monthDay[1]), ...time };
  }
  const days = readDays(plan);
  if (days.length === 7 || /\b(täglich|jeden tag|jeden abend|jeden morgen)\b/i.test(plan)) {
    return { freq: "DAILY", ...time };
  }
  if (days.length > 0) return { freq: "WEEKLY", days, ...time };
  if (cadence === "monthly") return { freq: "MONTHLY_FIRST", day: "SA", ...time };
  return { freq: "WEEKLY", days: DEFAULT_DAYS[Math.min(7, Math.max(1, target ?? 1))], ...time };
}
