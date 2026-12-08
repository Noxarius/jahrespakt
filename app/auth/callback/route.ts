import { NextResponse, type NextRequest } from "next/server";

import { INVITE_COOKIE, inviteTokenFrom } from "@/lib/ropes/invite-cookie";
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
      // Signed in from an invite link: back to the invite.
      const invite = inviteTokenFrom(request.cookies.get(INVITE_COOKIE)?.value);
      if (invite) {
        const response = redirectTo(request, `/seilschaft/beitreten/${invite}`);
        response.cookies.delete(INVITE_COOKIE);
        return response;
      }
      return redirectTo(request, await startPath(supabase));
    }
    console.error("auth callback failed", error.code, error.message);
  }

  return redirectTo(request, "/login", "fehler=link");
}

// New users without any resolution start with the onboarding.
async function startPath(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { count, error } = await supabase
    .from("resolutions")
    .select("id", { count: "exact", head: true });
  return !error && count === 0 ? "/mein-2027" : "/heute";
}

function redirectTo(request: NextRequest, pathname: string, search = "") {
  const target = request.nextUrl.clone();
  target.pathname = pathname;
  target.search = search;
  return NextResponse.redirect(target);
}
