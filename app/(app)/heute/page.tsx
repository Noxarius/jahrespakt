import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";

import { EmptyState } from "@/components/resolutions/empty-state";
import { TodayBoard } from "@/components/today/today-board";
import { buttonVariants } from "@/components/ui/button";
import { getTodayItems } from "@/lib/checkins/queries";
import { formatDateCh, YEAR_START } from "@/lib/periods";
import { remainingMonths2027 } from "@/lib/resolutions/savings";

export const metadata: Metadata = {
  title: "Heute – Jahrespakt",
};

export default function HeutePage() {
  return (
    <section className="flex flex-col gap-6 pb-20">
      <div className="flex flex-col gap-1">
        <h1 className="animate-rise font-title text-5xl">Heute</h1>
        <p className="text-muted-foreground">Tipp auf einen Vorsatz, wenn du ihn gemacht hast.</p>
      </div>
      <Suspense fallback={<p className="text-muted-foreground">Einen Moment …</p>}>
        <Today />
      </Suspense>
    </section>
  );
}

async function Today() {
  const { today, items } = await getTodayItems();
  if (items.length === 0) return <EmptyState />;

  return (
    <>
      {today < YEAR_START && (
        <p className="glass rounded-2xl p-4 text-sm text-cream/85">
          <span className="label-caps mr-2 text-amber-glow">Aufwärmrunde</span> Probier die Check-ins ruhig schon aus. Richtig los geht&apos;s
          am {formatDateCh(YEAR_START)}.
        </p>
      )}
      <TodayBoard items={items} remainingMonths={remainingMonths2027()} />
      <Link href="/mein-2027" className={buttonVariants({ variant: "outline", className: "h-12 text-base" })}>
        <Plus aria-hidden />
        Neuer Vorsatz
      </Link>
    </>
  );
}
