import { z } from "zod";

export const ROPE_NAME_MAX = 40;
export const DISPLAY_NAME_MAX = 30;

export const ropeIdSchema = z.uuid();

// Plain invite token as created by create_rope_invite (64 hex characters).
export const inviteTokenSchema = z.string().regex(/^[0-9a-f]{64}$/);

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, "Wie sollen dich die anderen nennen?")
  .max(DISPLAY_NAME_MAX, `Höchstens ${DISPLAY_NAME_MAX} Zeichen.`)
  .refine((v) => !v.includes("@"), "Bitte keinen E-Mail-Namen – ein Vorname oder Spitzname reicht.");

export const createRopeSchema = z.object({
  name: z.string().trim().min(1, "Gib deiner Seilschaft einen Namen.").max(ROPE_NAME_MAX, `Höchstens ${ROPE_NAME_MAX} Zeichen.`),
  displayName: displayNameSchema,
});

export const joinRopeSchema = z.object({
  token: inviteTokenSchema,
  displayName: displayNameSchema,
});

export type RopeFormState = { status: "idle" | "error"; message: string };

export const nudgeSchema = z.object({
  ropeId: ropeIdSchema,
  toUser: z.uuid(),
  code: z.enum(["mit-dir", "stark", "kleine-schritte", "neustart"]),
});
