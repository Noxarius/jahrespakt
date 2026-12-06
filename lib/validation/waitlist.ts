import { z } from "zod";

import { emailSchema } from "./email";

export const waitlistSchema = z.object({
  email: emailSchema,
});

export type WaitlistState = {
  status: "idle" | "success" | "error";
  message: string;
};
