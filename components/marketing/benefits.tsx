import { Footprints, RotateCcw, Timer, type LucideIcon } from "lucide-react";

type Benefit = { icon: LucideIcon; numeral: string; title: string; text: string };

const benefits: Benefit[] = [
  {
    icon: Footprints,
    numeral: "I",
    title: "Kleine Schritte",
    text: "Aus «mehr Sport» wird «2× pro Woche joggen». Jeder Vorsatz wird zu einem machbaren Wochen- oder Monatsschritt.",
  },
  {
    icon: RotateCcw,
    numeral: "II",
    title: "Neustart statt Scheitern",
    text: "Eine Woche verpasst? Egal. Kein Streak, der auf 0 fällt – dein Fortschritt bleibt, und du startest einfach neu.",
  },
  {
    icon: Timer,
    numeral: "III",
    title: "Unter 10 Sekunden pro Check-in",
    text: "Ein Tipp, fertig. Kein Tagebuch, keine Formulare – so bleibt es leicht genug, um dranzubleiben.",
  },
];

export function Benefits() {
  return (
    <section aria-labelledby="benefits-title" className="px-5 pt-6 pb-20 sm:pb-28">
      <div className="mx-auto max-w-5xl">
        <p className="label-caps text-center text-amber-glow">Dein Pakt in drei Versprechen</p>
        <h2
          id="benefits-title"
          className="mt-3 text-center font-title text-4xl text-balance sm:text-5xl"
        >
          So ziehst du es dieses Mal durch
        </h2>
        <ul className="mt-12 grid gap-4 sm:grid-cols-3 sm:gap-6">
          {benefits.map(({ icon: Icon, numeral, title, text }) => (
            <li
              key={title}
              className="glass group relative overflow-hidden rounded-3xl p-6 transition-transform duration-500 hover:-translate-y-1"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -top-6 -right-2 font-title text-8xl text-amber-glow/10 transition-colors duration-500 group-hover:text-amber-glow/20"
              >
                {numeral}
              </span>
              <span className="inline-flex size-11 items-center justify-center rounded-full border border-amber-glow/40 text-amber-glow shadow-[0_0_20px_rgb(255_181_71/0.25)]">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-5 font-title text-2xl">{title}</h3>
              <p className="mt-2 text-cream/75">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
