import { z } from "zod";

export const MAX_JOURNAL_LENGTH = 140;

export const journalSchema = z.object({
  resolutionId: z.uuid(),
  periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  text: z
    .string()
    .trim()
    .min(1, { error: "Schreib eine Zeile – oder überspring es einfach." })
    .max(MAX_JOURNAL_LENGTH, { error: `Höchstens ${MAX_JOURNAL_LENGTH} Zeichen.` }),
});

export type JournalResult = { status: "ok" } | { status: "error"; message: string };
