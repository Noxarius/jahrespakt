import { z } from "zod";

// Normalised e-mail address: trimmed, lowercase, max. 254 characters.
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(
    z
      .email({ error: "Bitte gib eine gültige E-Mail-Adresse ein." })
      .max(254, { error: "Diese E-Mail-Adresse ist zu lang." }),
  );
