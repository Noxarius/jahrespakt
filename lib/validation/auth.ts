import { z } from "zod";

import { emailSchema } from "./email";

export const loginSchema = z.object({
  email: emailSchema,
});

export type LoginState = {
  status: "idle" | "success" | "error";
  message: string;
};

// Parameters of the link in the login e-mail (/auth/callback).
export const callbackSchema = z.union([
  z.object({
    token_hash: z.string().min(1).max(512),
    type: z.enum(["email", "magiclink", "signup"]),
  }),
  z.object({
    code: z.string().min(1).max(512),
  }),
]);
