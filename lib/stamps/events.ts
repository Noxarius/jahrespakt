// Client signal after an action that may have earned a stamp: the
// celebration in the app layout then asks the server for new stamps.
export const STAMPS_EVENT = "jahrespakt:stamps";

export function announceStamps() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(STAMPS_EVENT));
}
