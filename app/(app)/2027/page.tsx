import type { Metadata } from "next";
import Link from "next/link";
import { BookMarked, ChevronRight } from "lucide-react";
import { Suspense } from "react";

import { CardSkeleton } from "@/components/app/card-skeleton";
import { TotalAltitude } from "@/components/marketing/total-altitude";
import { LetterCard } from "@/components/letters/letter-card";
import { ShareSummitCard } from "@/components/stamps/share-summit-card";
import { EmptyState } from "@/components/resolutions/empty-state";
import { ExpeditionCard } from "@/components/route/expedition-card";
import { ArchiveList } from "@/components/year/archive-list";
import { YearCard } from "@/components/year/year-card";
import { periodCells, yearStats } from "@/lib/checkins/progress";
import { getYearData } from "@/lib/checkins/queries";
import { formatChf } from "@/lib/format";
import { getLetter } from "@/lib/letters/queries";
import { YEAR_START } from "@/lib/periods";
import { getLimitState } from "@/lib/resolutions/limits";
import { getArchivedResolutions } from "@/lib/resolutions/queries";

export const metadata: Metadata = {
  title: "Mein 2027 im Überblick – Jahrespakt",
};

export default function YearPage() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <p className="label-caps text-summit">Jahresübersicht</p>
        <h1 className="animate-rise font-title text-5xl">Dein 2027</h1>
        <p className="text-muted-foreground">
          Jede geschaffte Etappe bringt dich höher – bis auf 2&apos;027 m. Verpasste ziehen nichts ab, vor einem
          Neustart werden sie zur Pause, Rasttage zählen gar nicht.
        </p>
      </div>
      <Suspense fallback={<CardSkeleton />}>
        <Overview />
      </Suspense>
    </section>
  );
}

async function Overview() {
  const [{ today, resolutions, checkins, restarts, rest, altitude }, archived, limit, letter] = await Promise.all([
    getYearData(),
    getArchivedResolutions(),
    getLimitState(),
    getLetter(),
  ]);
  if (resolutions.length === 0) {
    return (
      <>
        <EmptyState />
        <ArchiveList resolutions={archived} atLimit={limit.atLimit} />
      </>
    );
  }

  const stats = resolutions.map((r) => yearStats(r, checkins, today, restarts, rest));
  const stages = stats.reduce((n, s) => n + (s.kind === "habit" ? s.done : 0), 0);
  const saved = stats.reduce((n, s) => n + (s.kind === "savings" ? s.saved : 0), 0);

  return (
    <>
      <ExpeditionCard
        altitude={altitude}
        beforeStart={today < YEAR_START}
      />
      <div className="panel grid grid-cols-2 divide-x divide-ink/10 rounded-3xl py-4 text-center">
        <div className="flex flex-col gap-1 px-3">
          <span className="font-title text-4xl text-summit">{stages}</span>
          <span className="label-caps text-ink/70">{stages === 1 ? "Etappe" : "Etappen"} geschafft</span>
        </div>
        <div className="flex flex-col gap-1 px-3">
          <span className="font-title text-4xl text-summit">{formatChf(saved).replace("CHF ", "")}</span>
          <span className="label-caps text-ink/70">CHF gespart</span>
        </div>
      </div>
      <ul className="flex flex-col gap-3">
        {resolutions.map((resolution, i) => (
          <li key={resolution.id}>
            <YearCard
              resolution={resolution}
              stats={stats[i]}
              cells={resolution.kind === "habit" ? periodCells(resolution, checkins, today, restarts, rest) : undefined}
            />
          </li>
        ))}
      </ul>
      <Link
        href="/tourenbuch"
        className="panel flex items-center gap-3 rounded-3xl p-4 outline-none transition-colors hover:border-summit/50 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <BookMarked className="size-6 shrink-0 text-summit" aria-hidden />
        <span className="flex flex-1 flex-col">
          <span className="font-title text-2xl">Tourenbuch</span>
          <span className="text-sm text-muted-foreground">Deine Hüttenstempel und Sonderstempel</span>
        </span>
        <ChevronRight className="size-5 text-ink/70" aria-hidden />
      </Link>
      <ShareSummitCard />
      <Suspense fallback={null}>
        <TotalAltitude className="panel rounded-3xl p-4" />
      </Suspense>
      <LetterCard letter={letter} />
      <ArchiveList resolutions={archived} atLimit={limit.atLimit} />
    </>
  );
}
