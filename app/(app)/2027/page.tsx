import type { Metadata } from "next";
import { Suspense } from "react";

import { EmptyState } from "@/components/resolutions/empty-state";
import { YearCard } from "@/components/year/year-card";
import { yearStats } from "@/lib/checkins/progress";
import { getYearData } from "@/lib/checkins/queries";

export const metadata: Metadata = {
  title: "Mein 2027 im Überblick – Jahrespakt",
};

export default function YearPage() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Dein 2027</h1>
        <p className="text-muted-foreground">
          Jede geschaffte Woche zählt – verpasste ziehen nichts ab.
        </p>
      </div>
      <Suspense fallback={<p className="text-muted-foreground">Einen Moment …</p>}>
        <Overview />
      </Suspense>
    </section>
  );
}

async function Overview() {
  const { today, resolutions, checkins } = await getYearData();
  if (resolutions.length === 0) return <EmptyState />;

  return (
    <ul className="flex flex-col gap-3">
      {resolutions.map((resolution) => (
        <li key={resolution.id}>
          <YearCard resolution={resolution} stats={yearStats(resolution, checkins, today)} />
        </li>
      ))}
    </ul>
  );
}
