// Remembers an invite while a logged-out visitor signs in (same browser).
// httpOnly: the token never reaches client scripts.
export const INVITE_COOKIE = "jp_invite";
export const INVITE_PATH = /^\/seilschaft\/beitreten\/([0-9a-f]{64})$/;

export const INVITE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24,
};

export function inviteTokenFrom(value: string | undefined) {
  return value && /^[0-9a-f]{64}$/.test(value) ? value : null;
}
