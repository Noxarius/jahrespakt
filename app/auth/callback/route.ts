import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { callbackSchema } from "@/lib/validation/auth";

// Target of the link in the login e-mail. Supports both link formats:
// - ?token_hash=…&type=email (our e-mail template, works on any device)
// - ?code=… (Supabase default template, PKCE: same browser only)
export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const parsed = callbackSchema.safeParse(params);

  if (parsed.success) {
    const supabase = await createClient();
    const { error } =
      "token_hash" in parsed.data
        ? await supabase.auth.verifyOtp({
            token_hash: parsed.data.token_hash,
            type: parsed.data.type,
          })
        : await supabase.auth.exchangeCodeForSession(parsed.data.code);

    if (!error) {
      return redirectTo(request, "/heute");
    }
    console.error("auth callback failed", error.code, error.message);
  }

  return redirectTo(request, "/login", "fehler=link");
}

function redirectTo(request: NextRequest, pathname: string, search = "") {
  const target = request.nextUrl.clone();
  target.pathname = pathname;
  target.search = search;
  return NextResponse.redirect(target);
}
