import { ExpeditionCard } from "@/components/route/expedition-card";

// Landing page: what the climb looks like in the middle of the year.
export function RouteDemo() {
  return (
    <section aria-labelledby="route-demo-title" className="px-5 pb-20 sm:pb-28">
      <div className="mx-auto grid max-w-5xl items-center gap-8 sm:grid-cols-[1fr_1.2fr]">
        <div className="flex flex-col gap-3">
          <p className="label-caps text-summit">Expedition 2027</p>
          <h2 id="route-demo-title" className="font-title text-4xl text-balance sm:text-5xl">
            2027 ist ein Gipfel. Jede Woche ein Stück höher.
          </h2>
          <p className="text-ink/80">
            Jede geschaffte Etappe bringt dich Höhenmeter weiter – bis auf 2&apos;027 m. Verpasste Wochen ziehen
            nichts ab: Auf diesem Weg rutscht niemand zurück ins Tal.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <ExpeditionCard altitude={1240} beforeStart={false} />
          <p className="text-center text-xs text-muted-foreground">Beispiel: So könnte dein Weg Mitte Juli aussehen.</p>
        </div>
      </div>
    </section>
  );
}
