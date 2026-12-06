import { z } from "zod";

import { resolutionIdSchema } from "./resolution";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const adjustSchema = z.object({
  resolutionId: resolutionIdSchema,
  periodStart: dateSchema,
  delta: z.union([z.literal(1), z.literal(-1)]),
});

// Accepts "250", "1'250.50" or "1250,50"; 0 clears the month's deposit.
export const depositSchema = z.object({
  resolutionId: resolutionIdSchema,
  periodStart: dateSchema,
  amount: z.preprocess(
    (value) =>
      typeof value === "string" ? value.replace(/['’\s]/g, "").replace(",", ".") : value,
    z.coerce
      .number({ error: "Gib einen Betrag in CHF ein." })
      .min(0, { error: "Der Betrag darf nicht negativ sein." })
      .max(1_000_000, { error: "Maximal CHF 1'000'000." })
      .refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, {
        error: "Höchstens zwei Nachkommastellen.",
      }),
  ),
});

export const restartSchema = z.object({
  resolutionId: resolutionIdSchema,
  target: z.coerce.number().int().min(1).max(31),
});

export type RestartResult = { status: "ok"; target: number } | { status: "error" };

export type CheckinResult =
  | { status: "ok"; count: number }
  | { status: "stale" }
  | { status: "error" };

export type DepositState = {
  status: "idle" | "success" | "error" | "stale";
  message: string;
  amount?: number;
};
