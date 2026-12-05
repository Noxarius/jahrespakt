import { Footprints, RotateCcw, Timer, type LucideIcon } from "lucide-react";

type Benefit = { icon: LucideIcon; title: string; text: string };

const benefits: Benefit[] = [
  {
    icon: Footprints,
    title: "Kleine Schritte",
    text: "Aus «mehr Sport» wird «2× pro Woche joggen». Jeder Vorsatz wird zu einem machbaren Wochen- oder Monatsschritt.",
  },
  {
    icon: RotateCcw,
    title: "Neustart statt Scheitern",
    text: "Eine Woche verpasst? Egal. Kein Streak, der auf 0 fällt – dein Fortschritt bleibt, und du startest einfach neu.",
  },
  {
    icon: Timer,
    title: "Unter 10 Sekunden pro Check-in",
    text: "Ein Tipp, fertig. Kein Tagebuch, keine Formulare – so bleibt es leicht genug, um dranzubleiben.",
  },
];

export function Benefits() {
  return (
    <section aria-labelledby="benefits-title" className="border-t bg-muted/40 px-5 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <h2
          id="benefits-title"
          className="text-center text-2xl font-bold tracking-tight text-balance sm:text-3xl"
        >
          So ziehst du es dieses Mal durch
        </h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-6">
          {benefits.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border bg-background p-6">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
