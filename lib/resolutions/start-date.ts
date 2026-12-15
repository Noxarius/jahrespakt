import { formatDateCh, YEAR_END, YEAR_START } from "@/lib/periods";

// When a resolution starts: on 01.01.2027 (default), today, or a chosen day
// between today and the end of 2027. Dates are "YYYY-MM-DD" (Europe/Zurich).
export const START_CHOICES = ["2027", "today", "custom"] as const;
export type StartChoice = (typeof START_CHOICES)[number];

// "Ab 01.01.2027" only exists while New Year is still ahead.
export function startChoices(today: string): StartChoice[] {
  return today < YEAR_START ? ["2027", "today", "custom"] : ["today", "custom"];
}

export function defaultStartChoice(today: string): StartChoice {
  return today < YEAR_START ? "2027" : "today";
}

export function startDateBounds(today: string) {
  return { min: today, max: YEAR_END };
}

// The start date for a choice, or an error text for the form.
export function resolveStartDate(
  choice: StartChoice,
  custom: string,
  today: string,
): { ok: true; date: string } | { ok: false; error: string } {
  if (choice === "2027") {
    return today < YEAR_START ? { ok: true, date: YEAR_START } : { ok: false, error: "2027 hat schon begonnen." };
  }
  if (choice === "today") return { ok: true, date: today };
  const { min, max } = startDateBounds(today);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(custom) || Number.isNaN(Date.parse(`${custom}T00:00:00Z`))) {
    return { ok: false, error: "Wähle ein Datum." };
  }
  if (custom < min) return { ok: false, error: "Das Datum darf nicht in der Vergangenheit liegen." };
  if (custom > max) return { ok: false, error: `Spätestens am ${formatDateCh(max)}.` };
  return { ok: true, date: custom };
}

// Choice and date field for an existing start date (edit form).
export function choiceForStartDate(startDate: string, today: string): { choice: StartChoice; custom: string } {
  if (startDate === YEAR_START && today < YEAR_START) return { choice: "2027", custom: "" };
  if (startDate === today) return { choice: "today", custom: "" };
  return { choice: "custom", custom: startDate };
}

// "ab heute", "am 01.01.2027" – for confirmations.
export function describeStart(startDate: string, today: string) {
  return startDate === today ? "ab heute" : `am ${formatDateCh(startDate)}`;
}
