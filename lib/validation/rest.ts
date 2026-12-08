import { z } from "zod";

import { REST_REASONS } from "@/lib/checkins/rest";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Wähle ein Datum." });
const DAY_MS = 24 * 60 * 60 * 1000;

export const restPeriodSchema = z
  .object({
    starts_on: isoDate,
    ends_on: isoDate,
    reason: z.enum(REST_REASONS, { error: "Wähle einen Grund." }),
  })
  .refine((r) => r.ends_on >= r.starts_on, { path: ["ends_on"], error: "Das Ende liegt vor dem Anfang." })
  .refine(
    (r) => (Date.parse(r.ends_on) - Date.parse(r.starts_on)) / DAY_MS < 366,
    { path: ["ends_on"], error: "Höchstens ein Jahr am Stück." },
  );

export type RestFormState = {
  status: "idle" | "success" | "error";
  message: string;
};
