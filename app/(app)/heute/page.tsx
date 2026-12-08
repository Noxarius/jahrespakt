import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";

import { CardSkeleton } from "@/components/app/card-skeleton";
import { EmptyState } from "@/components/resolutions/empty-state";
import { ExpeditionCard } from "@/components/route/expedition-card";
import { RopePanoramaCard } from "@/components/ropes/rope-panorama-card";
import { NudgeCard } from "@/components/today/nudge-card";
import { TodayBoard } from "@/components/today/today-board";
import { MountainWeather } from "@/components/today/mountain-weather";
import { TodayHeader } from "@/components/today/today-header";
import { buttonVariants } from "@/components/ui/button";
import { getTodayItems, getYearData } from "@/lib/checkins/queries";
import { mountainWeather } from "@/lib/checkins/weather";
import { getIncomingNudges, getNudgedToday, getRopePanoramas } from "@/lib/ropes/queries";
import { YEAR_START, zurichHour } from "@/lib/periods";
import { remainingMonths2027 } from "@/lib/resolutions/savings";

export const metadata: Metadata = {
  title: "Heute – Jahrespakt",
};

export default function HeutePage() {
  return (
    <section className="flex flex-col gap-6">
      <Suspense
        fallback={
          <>
            <div className="h-28" />
            <CardSkeleton />
          </>
        }
      >
        <Today />
      </Suspense>
    </section>
  );
}

async function Today() {
  const [{ today, items }, year, ropes, nudges] = await Promise.all([
    getTodayItems(),
    getYearData(),
    getRopePanoramas(),
    getIncomingNudges(),
  ]);
  const nudgedToday = ropes.length > 0 ? await getNudgedToday(today) : new Set<string>();
  const header = (
    <>
      <TodayHeader today={today} hour={zurichHour()} />
      {nudges.length > 0 && <NudgeCard nudges={nudges} />}
    </>
  );
  if (items.length === 0) {
    return (
      <>
        {header}
        <EmptyState />
      </>
    );
  }

  return (
    <>
      {header}
      <MountainWeather
        weather={mountainWeather({ today, rest: year.rest, anyPaused: items.some((i) => i.paused) })}
      />
      <ExpeditionCard
        altitude={year.altitude}
        beforeStart={today < YEAR_START}
      />
      {ropes.map((rope) => (
        <RopePanoramaCard key={rope.id} rope={rope} nudgedToday={nudgedToday} />
      ))}
      <TodayBoard items={items} today={today} remainingMonths={remainingMonths2027()} />
      <Link
        href="/mein-2027"
        className={buttonVariants({ variant: "outline", className: "hidden h-12 text-base sm:flex" })}
      >
        <Plus aria-hidden />
        Neuer Vorsatz
      </Link>
    </>
  );
}
