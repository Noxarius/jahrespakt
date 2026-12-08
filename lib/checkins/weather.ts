import { YEAR_START } from "@/lib/periods";

import type { RestRow } from "./rest";

// Bergwetter on /heute: a mood, never pressure. There is no storm and no
// thunder – the worst it gets is a little morning fog.
export type Weather = "abendrot" | "huettenruhe" | "nebel" | "sonne";

export const WEATHER_TEXT: Record<Weather, { title: string; text: string }> = {
  abendrot: { title: "Abendrot im Basislager", text: "Der Rucksack ist gepackt – am 1. Januar geht's los." },
  huettenruhe: { title: "Hüttenruhe", text: "Du machst gerade Rast. Erhol dich gut, der Weg wartet." },
  nebel: { title: "Leichter Morgennebel", text: "Ein Vorsatz macht Pause – der Nebel lichtet sich mit dem nächsten Schritt." },
  sonne: { title: "Klare Sicht", text: "Alle Vorsätze sind unterwegs – weiter so." },
};

export function mountainWeather({
  today,
  rest,
  anyPaused,
}: {
  today: string;
  rest: RestRow[];
  anyPaused: boolean;
}): Weather {
  if (today < YEAR_START) return "abendrot";
  if (rest.some((r) => r.starts_on <= today && r.ends_on >= today)) return "huettenruhe";
  return anyPaused ? "nebel" : "sonne";
}
