// What a member sees of their rope (from rope_overview). Nothing else is
// ever shared: no amounts, no why, no plan, no Gipfelbuch, no letter, no
// rest reasons, no e-mail addresses.
export type SharedStatus = "geschafft" | "unterwegs" | "pause" | "rast";

export type RopeMember = {
  member_id: string;
  display_name: string | null;
  role: "owner" | "member";
  is_me: boolean;
  altitude: number;
  shared: { title: string; status: SharedStatus }[];
};

export type RopeSummary = { id: string; name: string; isOwner: boolean };

export const STATUS_LABELS: Record<SharedStatus, string> = {
  geschafft: "Etappe geschafft",
  unterwegs: "Unterwegs",
  pause: "Macht Pause",
  rast: "Rast",
};

export const INVITE_STATUS_TEXT = {
  member: "Du bist schon in dieser Seilschaft.",
  used: "Dieser Einladungslink wurde schon benutzt. Bitte frag nach einem neuen.",
  expired: "Dieser Einladungslink ist abgelaufen (er gilt 7 Tage). Bitte frag nach einem neuen.",
  full: "Diese Seilschaft ist schon voll. Vielleicht gründest du deine eigene?",
  invalid: "Diesen Einladungslink kennen wir nicht. Prüf, ob er vollständig kopiert wurde.",
} as const;

export type InviteStatus = keyof typeof INVITE_STATUS_TEXT | "ok";

// Error messages raised by the database functions.
export function ropeErrorMessage(message: string | undefined) {
  switch (message) {
    case "invite_used":
      return INVITE_STATUS_TEXT.used;
    case "invite_expired":
      return INVITE_STATUS_TEXT.expired;
    case "invite_invalid":
      return INVITE_STATUS_TEXT.invalid;
    case "rope_full":
      return "Die Seilschaft ist voll: Gratis seid ihr zu zweit unterwegs.";
    case "invalid_display_name":
      return "Dein Anzeigename braucht 1–30 Zeichen und keine E-Mail-Adresse.";
    default:
      return "Hoppla, da ging etwas schief. Versuch es bitte gleich nochmals.";
  }
}
