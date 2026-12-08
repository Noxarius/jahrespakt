import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";

import { CardSkeleton } from "@/components/app/card-skeleton";
import { EmptyState } from "@/components/resolutions/empty-state";
import { ExpeditionCard } from "@/components/route/expedition-card";
import { TodayBoard } from "@/components/today/today-board";
import { MountainWeather } from "@/components/today/mountain-weather";
import { TodayHeader } from "@/components/today/today-header";
import { buttonVariants } from "@/components/ui/button";
import { overallAltitude } from "@/lib/checkins/altitude";
import { getTodayItems, getYearData } from "@/lib/checkins/queries";
import { mountainWeather } from "@/lib/checkins/weather";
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
  const [{ today, items }, year] = await Promise.all([getTodayItems(), getYearData()]);
  const header = <TodayHeader today={today} hour={zurichHour()} />;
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
        altitude={overallAltitude(year.resolutions, year.checkins, today, year.restarts, year.rest)}
        beforeStart={today < YEAR_START}
      />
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
