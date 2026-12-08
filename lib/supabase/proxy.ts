import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { INVITE_COOKIE, INVITE_COOKIE_OPTIONS, INVITE_PATH } from "@/lib/ropes/invite-cookie";

import { getSupabaseEnv } from "./env";

// Public pages. Everything else (the app/(app) area) requires a session:
// new routes are protected by default.
const PUBLIC_PATHS = new Set([
  "/",
  "/datenschutz",
  "/impressum",
  "/login",
  // PWA: must load without a session (installed app, offline fallback).
  "/sw.js",
  "/offline.html",
]);
const PUBLIC_PREFIXES = ["/auth/"];

const LOGIN_PATH = "/login";
const HOME_PATH = "/heute";

function isPublic(pathname: string) {
  return (
    PUBLIC_PATHS.has(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  );
}

// Refreshes the Supabase session cookie on every request and redirects
// based on login state. This is an optimistic check only: pages and
// server actions verify the user again on the server.
export async function updateSession(request: NextRequest) {
  const { url, publishableKey } = getSupabaseEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [key, value] of Object.entries(headers)) {
          response.headers.set(key, value);
        }
      },
    },
  });

  // Do not run code between createServerClient and getClaims().
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims?.sub);
  const { pathname } = request.nextUrl;

  if (!isLoggedIn && !isPublic(pathname)) {
    // Invite link while logged out: remember it and come back after login.
    const invite = INVITE_PATH.exec(pathname)?.[1];
    if (invite) {
      const redirect = redirectWithCookies(request, response, LOGIN_PATH, "einladung=1");
      redirect.cookies.set(INVITE_COOKIE, invite, INVITE_COOKIE_OPTIONS);
      return redirect;
    }
    return redirectWithCookies(request, response, LOGIN_PATH);
  }

  if (isLoggedIn && pathname === LOGIN_PATH) {
    return redirectWithCookies(request, response, HOME_PATH);
  }

  return response;
}

// Keeps refreshed session cookies when redirecting.
function redirectWithCookies(
  request: NextRequest,
  sessionResponse: NextResponse,
  pathname: string,
  search = "",
) {
  const target = request.nextUrl.clone();
  target.pathname = pathname;
  target.search = search;
  const redirect = NextResponse.redirect(target);
  for (const cookie of sessionResponse.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }
  return redirect;
}
