import { SUMMIT_M } from "@/lib/checkins/altitude";
import { formatMeters } from "@/lib/format";

// Every stamp of the Tourenbuch. Huts follow the expedition altitude, one
// every 169 m (a month of a monthly goal); special stamps reward behaviour,
// not performance. Texts: Du-Form, Swiss spelling.

export type HutStamp = { code: string; kind: "hut"; title: string; altitude: number; hint: string };
export type SpecialStamp = { code: string; kind: "special"; title: string; hint: string; motif: SpecialMotif };
export type Stamp = HutStamp | SpecialStamp;

export type SpecialMotif =
  | "pact"
  | "step"
  | "restart"
  | "rest"
  | "backfill"
  | "piggy"
  | "letter"
  | "quitters"
  | "january"
  | "journal";

const HUT_NAMES = [
  "Waldrand",
  "Bachsteg",
  "Alp Morgenrot",
  "Arvenhütte",
  "Murmeltierplatz",
  "Halbweghütte",
  "Enzianboden",
  "Gletscherblick",
  "Steinbockgrat",
  "Nebelmeer-Hütte",
  "Biwak Sternenzelt",
  "Gipfelkreuz 2027",
] as const;

export const HUT_STEP_M = 169;

export const HUT_STAMPS: HutStamp[] = HUT_NAMES.map((title, i) => {
  const altitude = i === HUT_NAMES.length - 1 ? SUMMIT_M : HUT_STEP_M * (i + 1);
  return {
    code: `hut-${altitude}`,
    kind: "hut",
    title,
    altitude,
    hint: i === HUT_NAMES.length - 1 ? "Erreiche den Gipfel auf 2'027 m." : `Steig auf ${formatMeters(altitude)}.`,
  };
});

export const SPECIAL_STAMPS: SpecialStamp[] = [
  { code: "pact", kind: "special", motif: "pact", title: "Pakt geschlossen", hint: "Leg deinen ersten Vorsatz an." },
  { code: "first-step", kind: "special", motif: "step", title: "Erster Schritt", hint: "Check im Jahr 2027 zum ersten Mal ein." },
  { code: "restart", kind: "special", motif: "restart", title: "Wieder aufgestanden", hint: "Starte nach einer Pause neu – das braucht Mut." },
  { code: "rest", kind: "special", motif: "rest", title: "Rast geplant", hint: "Trag deine ersten Rasttage ein." },
  { code: "backfill", kind: "special", motif: "backfill", title: "Nachgetragen", hint: "Trag eine vergangene Woche oder einen vergangenen Monat nach." },
  { code: "piggy", kind: "special", motif: "piggy", title: "Sparschwein", hint: "Zahl zum ersten Mal auf ein Sparziel ein." },
  { code: "letter", kind: "special", motif: "letter", title: "Brief versiegelt", hint: "Schreib deinem Dezember-Ich einen Brief." },
  { code: "quitters-day", kind: "special", motif: "quitters", title: "Quitter's Day getrotzt", hint: "Check in der Woche vom 4. bis 10.1.2027 ein." },
  { code: "january", kind: "special", motif: "january", title: "Durch den Januar", hint: "Check in jeder Januar-Woche 2027 mindestens einmal ein – Rasttage zählen mit." },
  { code: "journal-5", kind: "special", motif: "journal", title: "Gipfelbuch-Schreiberin", hint: "Schreib fünf Zeilen ins Gipfelbuch." },
];

export const ALL_STAMPS: Stamp[] = [...HUT_STAMPS, ...SPECIAL_STAMPS];

export function stampByCode(code: string) {
  return ALL_STAMPS.find((s) => s.code === code) ?? null;
}
