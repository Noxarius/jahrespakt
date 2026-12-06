"use server";

import { getSiteUrl } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, type LoginState } from "@/lib/validation/auth";

export async function sendMagicLink(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Bitte prüfe deine Eingabe.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${getSiteUrl()}/auth/callback`,
      shouldCreateUser: true,
    },
  });

  if (error?.status === 429 || error?.code === "over_email_send_rate_limit") {
    return {
      status: "error",
      message:
        "Du hast gerade schon einen Link angefordert. Warte bitte eine Minute und versuch es dann nochmals.",
    };
  }

  if (error) {
    console.error("magic link failed", error.code, error.status, error.message);
    return {
      status: "error",
      message: "Hoppla, da ging etwas schief. Versuch es bitte gleich nochmals.",
    };
  }

  return {
    status: "success",
    message: `Check dein Postfach: Wir haben dir einen Login-Link an ${parsed.data.email} geschickt.`,
  };
}
