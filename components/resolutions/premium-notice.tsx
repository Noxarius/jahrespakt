import Link from "next/link";
import { BellRing, CalendarHeart, Infinity as InfinityIcon, Sparkles } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

const BENEFITS = [
  { icon: InfinityIcon, title: "Unbegrenzt viele Vorsätze", text: "Verfolge alles, was du 2027 anpacken willst." },
  { icon: BellRing, title: "Erinnerungen", text: "Ein kurzer Stupser, damit keine Woche untergeht." },
  { icon: CalendarHeart, title: "Monats-Rückblick", text: "Sieh jeden Monat, wie weit du gekommen bist." },
];

// Shown instead of the onboarding when the free plan's 3 active
// resolutions are reached. Stripe follows in phase 4.
export function PremiumNotice({ headingLevel = 1 }: { headingLevel?: 1 | 2 }) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="label-caps text-amber-glow">Jahrespakt Premium</p>
        <Heading className="animate-rise font-title text-4xl leading-tight sm:text-5xl">
          Du hast schon 3 aktive Vorsätze
        </Heading>
        <p className="text-muted-foreground">
          Mit Gratis verfolgst du bis zu 3 Vorsätze gleichzeitig – und ehrlich: Weniger ist oft mehr.
          Wer mehr will, bekommt bald Premium.
        </p>
      </div>

      <div className="glass flex flex-col gap-5 rounded-3xl p-5">
        <ul className="flex flex-col gap-4">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-amber-glow/40 text-amber-glow">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="flex flex-col">
                <span className="font-title text-xl">{title}</span>
                <span className="text-sm text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-cream/85">
          <span className="font-semibold text-cream">CHF 3.90</span> pro Monat oder{" "}
          <span className="font-semibold text-cream">Jahrespass CHF 24</span>
        </p>
        <p
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-amber-glow/40 bg-amber-glow/10 px-4 py-3 text-sm font-medium text-amber-glow"
        >
          <Sparkles className="size-4 shrink-0" aria-hidden />
          Premium kommt bald – wir sagen dir Bescheid.
        </p>
      </div>

      <p className="text-sm text-muted-foreground">
        Tipp: Passt ein Vorsatz gerade nicht? Archiviere ihn – dein Fortschritt bleibt erhalten, und du kannst ihn
        jederzeit zurückholen.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/heute" className={buttonVariants({ className: "h-12 flex-1 text-base font-semibold" })}>
          Zu Heute
        </Link>
        <Link href="/2027" className={buttonVariants({ variant: "outline", className: "h-12 flex-1 text-base" })}>
          Zur Jahresübersicht
        </Link>
      </div>
    </div>
  );
}
