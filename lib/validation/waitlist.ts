import { z } from "zod";

export const waitlistSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(
      z
        .email({ error: "Bitte gib eine gültige E-Mail-Adresse ein." })
        .max(254, { error: "Diese E-Mail-Adresse ist zu lang." }),
    ),
});

export type WaitlistState = {
  status: "idle" | "success" | "error";
  message: string;
};
