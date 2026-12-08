import { z } from "zod";

import { MAX_LETTER_LENGTH } from "@/lib/letters/constants";

export const letterSchema = z.object({
  body: z
    .string({ error: "Schreib ein paar Zeilen an dein Dezember-Ich." })
    .trim()
    .min(1, { error: "Schreib ein paar Zeilen an dein Dezember-Ich." })
    .max(MAX_LETTER_LENGTH, { error: "Höchstens 2'000 Zeichen." }),
});

export type LetterState = { status: "idle" | "error"; message: string };
