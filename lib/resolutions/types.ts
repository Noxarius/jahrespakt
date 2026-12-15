import type { StartChoice } from "./start-date";

export const CATEGORIES = [
  "sport",
  "gesundheit",
  "geld",
  "lernen",
  "digital",
  "sozial",
  "andere",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const KINDS = ["habit", "savings"] as const;
export type Kind = (typeof KINDS)[number];

export const CADENCES = ["weekly", "monthly"] as const;
export type Cadence = (typeof CADENCES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  sport: "Sport",
  gesundheit: "Gesundheit",
  geld: "Geld",
  lernen: "Lernen",
  digital: "Digital",
  sozial: "Sozial",
  andere: "Anderes",
};

export const MAX_TARGET: Record<Cadence, number> = { weekly: 7, monthly: 31 };
export const MAX_SAVINGS_CHF = 1_000_000;
export const MAX_TITLE_LENGTH = 80;
export const MAX_WHY_LENGTH = 140;
export const MAX_PLAN_LENGTH = 80;

export type Resolution = {
  id: string;
  title: string;
  category: Category;
  kind: Kind;
  cadence: Cadence;
  target_per_period: number | null;
  savings_target_chf: number | null;
  start_date: string;
  status: "active" | "archived";
  // "Ich will das, weil …" – private, shown on a pause and in the detail.
  why_text: string | null;
  // If-then plan, e.g. "Mo und Do nach der Arbeit" – shown small on the card.
  plan_text: string | null;
  // Opt-in: visible to the user's rope (title and current status only).
  is_shared: boolean;
};

// Editable values shared by the onboarding wizard and the edit form.
export type ResolutionDraft = {
  title: string;
  category: Category;
  kind: Kind;
  cadence: Cadence;
  target: number;
  savingsTarget: string;
  why: string;
  plan: string;
  // When it starts (see lib/resolutions/start-date.ts); custom = "YYYY-MM-DD".
  startChoice: StartChoice;
  startCustom: string;
};
