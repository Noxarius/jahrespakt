import { formatChfShort } from "@/lib/format";

import type { Cadence, Category, Kind } from "./types";

export type ResolutionTemplate = {
  id: string;
  category: Category;
  kind: Kind;
  cadence: Cadence;
  // Habit: times per period. Savings: goal in CHF.
  target: number;
  // Builds the title from the chosen target and cadence, so that
  // "3× pro Woche Sport" becomes "2× pro Woche Sport" when the user changes it.
  makeTitle: (target: number, cadence: Cadence) => string;
};

const per = (cadence: Cadence) => (cadence === "weekly" ? "pro Woche" : "pro Monat");

export const TEMPLATES: readonly ResolutionTemplate[] = [
  {
    id: "sport",
    category: "sport",
    kind: "habit",
    cadence: "weekly",
    target: 3,
    makeTitle: (n, c) => `${n}× ${per(c)} Sport`,
  },
  {
    id: "spazieren",
    category: "sport",
    kind: "habit",
    cadence: "weekly",
    target: 5,
    makeTitle: (n, c) => `${n}× ${per(c)} 30 Minuten spazieren`,
  },
  {
    id: "sparen",
    category: "geld",
    kind: "savings",
    cadence: "monthly",
    target: 5000,
    makeTitle: (n) => `${formatChfShort(n)} sparen`,
  },
  {
    id: "notgroschen",
    category: "geld",
    kind: "savings",
    cadence: "monthly",
    target: 3000,
    makeTitle: (n) => `Notgroschen von ${formatChfShort(n)} aufbauen`,
  },
  {
    id: "buch",
    category: "lernen",
    kind: "habit",
    cadence: "monthly",
    target: 1,
    makeTitle: (n, c) => `${n} ${n === 1 ? "Buch" : "Bücher"} ${per(c)} lesen`,
  },
  {
    id: "sprache",
    category: "lernen",
    kind: "habit",
    cadence: "weekly",
    target: 3,
    makeTitle: (n, c) => `${n}× ${per(c)} 15 Minuten Sprache lernen`,
  },
  {
    id: "handyfrei",
    category: "digital",
    kind: "habit",
    cadence: "weekly",
    target: 4,
    makeTitle: (n, c) =>
      `${n} ${n === 1 ? "handyfreier Abend" : "handyfreie Abende"} ${per(c)}`,
  },
  {
    id: "kochen",
    category: "gesundheit",
    kind: "habit",
    cadence: "weekly",
    target: 4,
    makeTitle: (n, c) => `${n}× ${per(c)} selbst kochen`,
  },
  {
    id: "alkoholfrei",
    category: "gesundheit",
    kind: "habit",
    cadence: "weekly",
    target: 5,
    makeTitle: (n, c) => `${n} ${n === 1 ? "alkoholfreier Tag" : "alkoholfreie Tage"} ${per(c)}`,
  },
  {
    id: "freunde",
    category: "sozial",
    kind: "habit",
    cadence: "weekly",
    target: 1,
    makeTitle: (n, c) => `${n}× ${per(c)} Freunde oder Familie treffen`,
  },
];

export function templateTitle(template: ResolutionTemplate) {
  return template.makeTitle(template.target, template.cadence);
}
