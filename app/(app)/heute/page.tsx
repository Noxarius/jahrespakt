import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";

import { CardSkeleton } from "@/components/app/card-skeleton";
import { EmptyState } from "@/components/resolutions/empty-state";
import { TodayBoard } from "@/components/today/today-board";
import { TodayHeader } from "@/components/today/today-header";
import { buttonVariants } from "@/components/ui/button";
import { getTodayItems } from "@/lib/checkins/queries";
import { zurichHour } from "@/lib/periods";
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
  const { today, items } = await getTodayItems();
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
