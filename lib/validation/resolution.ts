import { z } from "zod";

import {
  CADENCES,
  CATEGORIES,
  MAX_SAVINGS_CHF,
  MAX_TARGET,
  MAX_TITLE_LENGTH,
  MAX_PLAN_LENGTH,
  MAX_WHY_LENGTH,
} from "@/lib/resolutions/types";
import { resolveStartDate, START_CHOICES } from "@/lib/resolutions/start-date";

// Accepts "5000", "5'000", "5 000" or "5000.50" / "5000,50".
const chfAmount = z.preprocess(
  (value) =>
    typeof value === "string" ? value.replace(/['’\s]/g, "").replace(",", ".") : value,
  z.coerce
    .number({ error: "Gib einen Betrag in CHF ein." })
    .positive({ error: "Der Betrag muss grösser als 0 sein." })
    .max(MAX_SAVINGS_CHF, { error: "Maximal CHF 1'000'000." })
    .refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, {
      error: "Höchstens zwei Nachkommastellen.",
    }),
);

const base = {
  title: z
    .string({ error: "Gib deinem Vorsatz einen Titel." })
    .trim()
    .min(1, { error: "Gib deinem Vorsatz einen Titel." })
    .max(MAX_TITLE_LENGTH, { error: `Höchstens ${MAX_TITLE_LENGTH} Zeichen.` }),
  category: z.enum(CATEGORIES, { error: "Wähle eine Kategorie." }),
  // Optional: an empty field is stored as null.
  why: z
    .string()
    .trim()
    .max(MAX_WHY_LENGTH, { error: `Höchstens ${MAX_WHY_LENGTH} Zeichen.` })
    .transform((value) => value || null)
    .nullable()
    .default(null),
  plan: z
    .string()
    .trim()
    .max(MAX_PLAN_LENGTH, { error: `Höchstens ${MAX_PLAN_LENGTH} Zeichen.` })
    .transform((value) => value || null)
    .nullable()
    .default(null),
};

const habitSchema = z.object({
  ...base,
  kind: z.literal("habit"),
  cadence: z.enum(CADENCES, { error: "Wähle einen Rhythmus." }),
  target: z.coerce
    .number({ error: "Wie oft pro Periode?" })
    .int({ error: "Wie oft pro Periode?" })
    .min(1, { error: "Mindestens 1×." }),
});

const savingsSchema = z.object({
  ...base,
  kind: z.literal("savings"),
  savings_target: chfAmount,
});

export const resolutionInputSchema = z
  .discriminatedUnion("kind", [habitSchema, savingsSchema], {
    error: "Wähle Gewohnheit oder Sparziel.",
  })
  .superRefine((data, ctx) => {
    if (data.kind === "habit" && data.target > MAX_TARGET[data.cadence]) {
      ctx.addIssue({
        code: "custom",
        path: ["target"],
        message: `Höchstens ${MAX_TARGET[data.cadence]}× ${
          data.cadence === "weekly" ? "pro Woche" : "pro Monat"
        }.`,
      });
    }
  });

export type ResolutionInput = z.infer<typeof resolutionInputSchema>;

export const resolutionIdSchema = z.uuid();

export type ResolutionField =
  | "title"
  | "category"
  | "kind"
  | "cadence"
  | "target"
  | "savings_target"
  | "why"
  | "plan"
  | "start_date";

export type ResolutionFormState = {
  // "limit": the free plan's 3 active resolutions are reached.
  status: "idle" | "success" | "error" | "limit";
  message: string;
  // After a successful create: no further free resolution possible.
  atLimit?: boolean;
  // After a successful create: the stored start date.
  startDate?: string;
  fieldErrors?: Partial<Record<ResolutionField, string>>;
};

export function readResolutionForm(formData: FormData) {
  return resolutionInputSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category"),
    kind: formData.get("kind"),
    cadence: formData.get("cadence") ?? undefined,
    target: formData.get("target") ?? undefined,
    savings_target: formData.get("savings_target") ?? undefined,
    why: formData.get("why") ?? undefined,
    plan: formData.get("plan") ?? undefined,
  });
}

const startInputSchema = z.object({
  choice: z.enum(START_CHOICES, { error: "Wähle, wann du startest." }),
  custom: z.string().trim().default(""),
});

// Start date from the form ("start_choice", "start_custom"), checked
// against today on the server: 01.01.2027, today or today–31.12.2027.
export function readStartDate(formData: FormData, today: string) {
  const parsed = startInputSchema.safeParse({
    choice: formData.get("start_choice"),
    custom: formData.get("start_custom") ?? undefined,
  });
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Wähle ein Datum." };
  return resolveStartDate(parsed.data.choice, parsed.data.custom, today);
}

export function toFormError(error: z.ZodError): ResolutionFormState {
  const fieldErrors: ResolutionFormState["fieldErrors"] = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as ResolutionField | undefined;
    if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
  }
  return { status: "error", message: "Bitte prüfe deine Eingaben.", fieldErrors };
}

// Row values for insert/update; savings goals always use a monthly step.
export function toRow(input: ResolutionInput) {
  return input.kind === "habit"
    ? {
        title: input.title,
        category: input.category,
        why_text: input.why,
        plan_text: input.plan,
        cadence: input.cadence,
        target_per_period: input.target,
        savings_target_chf: null,
      }
    : {
        title: input.title,
        category: input.category,
        why_text: input.why,
        plan_text: input.plan,
        cadence: "monthly" as const,
        target_per_period: null,
        savings_target_chf: input.savings_target,
      };
}
