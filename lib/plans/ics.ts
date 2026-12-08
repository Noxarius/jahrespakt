import { YEAR_END } from "@/lib/periods";

import { WEEKDAYS, type Schedule } from "./schedule";

// A recurring calendar event (RFC 5545) for an if-then plan, in
// Europe/Zurich, repeating until the end of 2027. No library needed.

const DAY_MS = 24 * 60 * 60 * 1000;

const ZURICH_TIMEZONE = [
  "BEGIN:VTIMEZONE",
  "TZID:Europe/Zurich",
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:+0100",
  "TZOFFSETTO:+0200",
  "TZNAME:CEST",
  "DTSTART:19700329T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:+0200",
  "TZOFFSETTO:+0100",
  "TZNAME:CET",
  "DTSTART:19701025T030000",
  "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

export function escapeText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

// Lines longer than 75 octets continue on the next line after a space.
export function foldLine(line: string) {
  const bytes = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  for (const char of line) {
    const limit = parts.length === 0 ? 75 : 74;
    if (bytes.encode(current + char).length > limit) {
      parts.push(current);
      current = char;
    } else {
      current += char;
    }
  }
  parts.push(current);
  return parts.join("\r\n ");
}

function weekdayOf(date: string) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return WEEKDAYS[day === 0 ? 6 : day - 1];
}

function addDays(date: string, days: number) {
  return new Date(new Date(`${date}T00:00:00Z`).getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

function matches(schedule: Schedule, date: string) {
  switch (schedule.freq) {
    case "DAILY":
      return true;
    case "WEEKLY":
      return schedule.days.includes(weekdayOf(date));
    case "MONTHLY":
      return Number(date.slice(8, 10)) === schedule.monthDay;
    case "MONTHLY_FIRST":
      return weekdayOf(date) === schedule.day && Number(date.slice(8, 10)) <= 7;
  }
}

// The first day on or after `from` that fits the schedule (DTSTART must be an occurrence).
export function firstOccurrence(schedule: Schedule, from: string) {
  for (let i = 0; i < 62; i += 1) {
    const date = addDays(from, i);
    if (matches(schedule, date)) return date;
  }
  return from;
}

export function recurrenceRule(schedule: Schedule) {
  const until = "UNTIL=20271231T225959Z";
  switch (schedule.freq) {
    case "DAILY":
      return `RRULE:FREQ=DAILY;${until}`;
    case "WEEKLY":
      return `RRULE:FREQ=WEEKLY;BYDAY=${schedule.days.join(",")};${until}`;
    case "MONTHLY":
      return `RRULE:FREQ=MONTHLY;BYMONTHDAY=${schedule.monthDay};${until}`;
    case "MONTHLY_FIRST":
      return `RRULE:FREQ=MONTHLY;BYDAY=1${schedule.day};${until}`;
  }
}

const pad = (n: number) => String(n).padStart(2, "0");

export function buildPlanIcs({
  uid,
  title,
  plan,
  schedule,
  from,
  now = new Date(),
  url,
}: {
  uid: string;
  title: string;
  plan: string;
  schedule: Schedule;
  from: string;
  now?: Date;
  url: string;
}) {
  const start = firstOccurrence(schedule, from > YEAR_END ? YEAR_END : from);
  const day = start.replace(/-/g, "");
  const time = `${pad(schedule.hour)}${pad(schedule.minute)}00`;
  const endMinutes = schedule.hour * 60 + schedule.minute + 30;
  const endTime = `${pad(Math.min(23, Math.floor(endMinutes / 60)))}${pad(endMinutes >= 24 * 60 ? 59 : endMinutes % 60)}00`;
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Jahrespakt//Wenn-Dann-Plan//DE",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...ZURICH_TIMEZONE,
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Europe/Zurich:${day}T${time}`,
    `DTEND;TZID=Europe/Zurich:${day}T${endTime}`,
    recurrenceRule(schedule),
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(`Dein Plan: ${plan}\nEinchecken: ${url}`)}`,
    `URL:${url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(title)}`,
    "TRIGGER:-PT10M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}
