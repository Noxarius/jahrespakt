import type { Category } from "@/lib/resolutions/types";

// Three if-then plans per template ("Wann genau?"), max. 80 characters.
export const TEMPLATE_PLANS: Record<string, readonly [string, string, string]> = {
  sport: ["Mo, Mi und Fr nach der Arbeit", "Sa morgens vor dem Zmorge", "Di und Do in der Mittagspause"],
  spazieren: ["Jeden Tag in der Mittagspause", "Nach dem Znacht eine Runde ums Quartier", "Eine Station früher aussteigen"],
  sparen: ["Am 25. direkt nach dem Lohn", "Dauerauftrag am 1. des Monats", "Am Zahltag zuerst aufs Sparkonto"],
  notgroschen: ["Am 25. direkt nach dem Lohn", "Dauerauftrag am 1. des Monats", "Jede Rückerstattung sofort aufs Sparkonto"],
  buch: ["Jeden Abend 20 Minuten vor dem Schlafen", "Im Zug statt aufs Handy schauen", "So morgens mit einem Kaffee"],
  sprache: ["Mo, Mi und Fr im Zug zur Arbeit", "Abends 15 Minuten statt Social Media", "Di und Do in der Mittagspause"],
  handyfrei: ["Ab 21 Uhr liegt das Handy in der Küche", "Mo bis Do nach dem Znacht", "Handy weg, Buch raus – jeden Abend"],
  kochen: ["So Wocheneinkauf planen, Mo bis Do kochen", "Mo bis Do nach der Arbeit", "Am Vorabend fürs Zmittag vorkochen"],
  alkoholfrei: ["Mo bis Fr nur Wasser und Tee", "Im Ausgang alkoholfreies Bier bestellen", "Unter der Woche keinen Alkohol kaufen"],
  freunde: ["Sa Brunch mit Freunden", "So Familie anrufen", "Mi nach der Arbeit auf einen Kaffee"],
};

// For your own resolutions: suggestions by category.
export const CATEGORY_PLANS: Record<Category, readonly [string, string, string]> = {
  sport: ["Mo und Do nach der Arbeit", "Sa morgens", "Mi in der Mittagspause"],
  gesundheit: ["Jeden Abend vor dem Schlafen", "Mo bis Fr nach der Arbeit", "So morgens"],
  geld: ["Am 25. direkt nach dem Lohn", "Dauerauftrag am 1. des Monats", "Am Zahltag zuerst sparen"],
  lernen: ["Mo, Mi und Fr im Zug", "Abends 15 Minuten", "So morgens mit einem Kaffee"],
  digital: ["Ab 21 Uhr Handy in die Küche", "Mo bis Do nach dem Znacht", "Am Wochenende offline"],
  sozial: ["Sa Brunch mit Freunden", "So Familie anrufen", "Mi nach der Arbeit"],
  andere: ["Mo nach der Arbeit", "Sa morgens", "So Abend"],
};

export function planSuggestions(templateId: string | null, category: Category) {
  return (templateId && TEMPLATE_PLANS[templateId]) || CATEGORY_PLANS[category];
}
