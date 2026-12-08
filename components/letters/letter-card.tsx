import { Mail, MailOpen } from "lucide-react";

import type { Letter } from "@/lib/letters/queries";
import { daysUntil, formatDateCh, todayZurich } from "@/lib/periods";

import { LetterForm } from "./letter-form";

// "Brief an dein Dezember-Ich": write once after the first pact, then it
// stays sealed with a countdown until 31.12.2027.
export function LetterCard({ letter }: { letter: Letter | null }) {
  if (!letter) {
    return (
      <section id="brief" aria-labelledby="letter-heading" className="panel flex flex-col gap-3 rounded-3xl p-5">
        <span className="label-caps text-summit">Für den Gipfel</span>
        <h2 id="letter-heading" className="flex items-center gap-2 font-title text-3xl">
          <Mail className="size-6 text-summit" aria-hidden />
          Brief an dein Dezember-Ich
        </h2>
        <p className="text-sm text-muted-foreground">
          Was soll dein Ich am 31.12.2027 lesen? Warum du losgegangen bist, worauf du hoffst, was du dir
          zutraust. Wir versiegeln den Brief, bis du oben bist.
        </p>
        <LetterForm />
      </section>
    );
  }

  const today = todayZurich();
  const created = formatDateCh(letter.createdAt.slice(0, 10));
  if (letter.body !== null) {
    return (
      <section id="brief" aria-labelledby="letter-heading" className="panel-done flex flex-col gap-3 rounded-3xl border p-5">
        <span className="label-caps text-summit">Gipfelpost</span>
        <h2 id="letter-heading" className="flex items-center gap-2 font-title text-3xl">
          <MailOpen className="size-6 text-summit" aria-hidden />
          Dein Brief vom {created}
        </h2>
        <p className="text-base leading-relaxed whitespace-pre-line text-ink">{letter.body}</p>
      </section>
    );
  }

  const days = daysUntil(today, letter.unlockAt);
  return (
    <section
      id="brief"
      aria-labelledby="letter-heading"
      className="relative flex flex-col items-center gap-3 overflow-hidden rounded-3xl bg-ink p-6 text-center text-snow"
    >
      <span aria-hidden className="flex size-16 items-center justify-center rounded-full bg-summit text-snow shadow-[0_0_0_6px_rgb(185_58_30/0.25)]">
        <Mail className="size-7" />
      </span>
      <h2 id="letter-heading" className="font-title text-3xl">
        Dein Brief ist versiegelt
      </h2>
      <p className="text-sm text-snow/80">
        Geschrieben am {created} · öffnet sich am {formatDateCh(letter.unlockAt)}
      </p>
      <p className="flex flex-col">
        <span className="font-title text-5xl text-sign">{days.toLocaleString("de-CH").replace("’", "'")}</span>
        <span className="label-caps text-snow/80">{days === 1 ? "Tag" : "Tage"} bis zum Öffnen</span>
      </p>
    </section>
  );
}
