import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CalendarPlus, ChevronLeft, Pencil } from "lucide-react";

import { CardSkeleton } from "@/components/app/card-skeleton";
import { HabitHistory } from "@/components/history/habit-history";
import { SavingsHistory } from "@/components/history/savings-history";
import { CategoryIcon } from "@/components/resolutions/category-icon";
import { PlanLine } from "@/components/resolutions/plan-line";
import { ShareToggle } from "@/components/resolutions/share-toggle";
import { WhyQuote } from "@/components/resolutions/why-quote";
import { RestPanel } from "@/components/rest/rest-panel";
import { JournalList } from "@/components/journal/journal-list";
import { buttonVariants } from "@/components/ui/button";
import { TrailMap } from "@/components/year/trail-map";
import { periodWord } from "@/components/year/year-card";
import { encouragement, periodCells, yearStats } from "@/lib/checkins/progress";
import { getResolutionHistory } from "@/lib/checkins/queries";
import { getJournalEntries } from "@/lib/journal/queries";
import { firstEditablePeriod, periodStart, periodStartsBetween } from "@/lib/periods";
import { describeStep } from "@/lib/resolutions/describe";
import { remainingMonths2027 } from "@/lib/resolutions/savings";

export const metadata: Metadata = {
  title: "Verlauf – Jahrespakt",
};

export default function ResolutionPage({ params }: PageProps<"/vorsaetze/[id]">) {
  return (
    <section className="flex flex-col gap-6">
      <Link
        href="/heute"
        className="label-caps -ml-1 flex items-center gap-1 self-start rounded-full px-1 py-2 text-ink/70 hover:text-summit"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Heute
      </Link>
      <Suspense fallback={<CardSkeleton count={2} />}>
        <ResolutionDetail params={params} />
      </Suspense>
    </section>
  );
}

async function ResolutionDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getResolutionHistory(id);
  if (!data || data.resolution.status !== "active") notFound();

  const { today, resolution, checkins, restarts, rest } = data;
  const cadence = resolution.kind === "savings" ? "monthly" : resolution.cadence;
  const current = periodStart(today, cadence);
  const starts = periodStartsBetween(firstEditablePeriod(resolution.start_date, today, cadence), today, cadence).reverse();
  const byPeriod = new Map(checkins.map((c) => [c.period_start, c]));
  const stats = yearStats(resolution, checkins, today, restarts, rest);
  const journal = resolution.kind === "habit" ? await getJournalEntries(resolution.id) : [];

  return (
    <>
      <header className="flex flex-col gap-3">
        <span className="flex size-12 items-center justify-center rounded-full border border-summit/40 text-summit">
          <CategoryIcon category={resolution.category} className="size-6" />
        </span>
        <h1 className="animate-rise font-title text-4xl leading-tight break-words sm:text-5xl">{resolution.title}</h1>
        <p className="text-muted-foreground">Dein Schritt: {describeStep(resolution, remainingMonths2027())}</p>
        {resolution.plan_text && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <PlanLine plan={resolution.plan_text} />
            {/* A plain link: the route handler answers with a calendar file. */}
            <a
              href={`/vorsaetze/${resolution.id}/kalender`}
              download
              className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-summit underline-offset-4 hover:underline"
            >
              <CalendarPlus className="size-4" aria-hidden />
              In den Kalender (.ics)
            </a>
          </div>
        )}
        {resolution.why_text && <WhyQuote why={resolution.why_text} />}
        <Link
          href={`/vorsaetze/${resolution.id}/bearbeiten`}
          className={buttonVariants({ variant: "outline", className: "h-11 self-start rounded-full px-4" })}
        >
          <Pencil aria-hidden />
          Bearbeiten
        </Link>
      </header>

      <ShareToggle resolutionId={resolution.id} shared={resolution.is_shared} />

      {resolution.kind === "habit" ? (
        <>
          <div className="panel flex flex-col gap-4 rounded-3xl p-5">
            <span className="label-caps text-summit">Dein Weg zum Gipfel 2027</span>
            <TrailMap cells={periodCells(resolution, checkins, today, restarts, rest)} cadence={resolution.cadence} />
            {stats.kind === "habit" && !stats.notStarted && (
              <p className="text-sm">
                <span className="font-title text-2xl text-summit">{stats.done}</span>{" "}
                {periodWord(resolution.cadence, stats.done)} geschafft
                {stats.sinceRestart !== null && (
                  <span className="text-ink/80"> · 🌱 seit deinem Neustart {stats.sinceRestart}</span>
                )}
              </p>
            )}
            <p className="font-title text-lg text-ink/85">{encouragement(stats, resolution.cadence)}</p>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="font-title text-3xl">Verlauf</h2>
            <p className="text-sm text-muted-foreground">
              Vergessen einzuchecken? Hier kannst du jede {resolution.cadence === "weekly" ? "Woche" : "Periode"}{" "}
              jederzeit nachtragen oder korrigieren.
            </p>
          </div>
          <HabitHistory
            resolutionId={resolution.id}
            title={resolution.title}
            cadence={resolution.cadence}
            target={resolution.target_per_period ?? 1}
            current={current}
            rows={starts.map((start) => ({ start, count: byPeriod.get(start)?.count ?? 0 }))}
          />
          <JournalList resolutionId={resolution.id} cadence={resolution.cadence} entries={journal} />
          <RestPanel periods={rest} today={today} />
        </>
      ) : (
        <SavingsHistory
          resolutionId={resolution.id}
          goal={Number(resolution.savings_target_chf ?? 0)}
          earlierSaved={checkins
            .filter((c) => !starts.includes(c.period_start))
            .reduce((sum, c) => sum + Number(c.amount_chf ?? 0), 0)}
          current={current}
          rows={starts.map((start) => ({ start, amount: Number(byPeriod.get(start)?.amount_chf ?? 0) }))}
        />
      )}
    </>
  );
}
