import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { CategoryIcon } from "@/components/resolutions/category-icon";
import { ProgressBar } from "@/components/today/progress-bar";
import { encouragement, type PeriodCell, type YearStats } from "@/lib/checkins/progress";
import { formatChf } from "@/lib/format";
import { formatDateCh } from "@/lib/periods";
import type { Resolution } from "@/lib/resolutions/types";

import { StarMap } from "./star-map";

// "12 Wochen geschafft" / "3 Monate geschafft".
export function periodWord(cadence: Resolution["cadence"], n: number) {
  if (cadence === "weekly") return n === 1 ? "Woche" : "Wochen";
  return n === 1 ? "Monat" : "Monate";
}

function Summary({ resolution, stats }: { resolution: Resolution; stats: YearStats }) {
  if (stats.kind === "savings") {
    const percent = stats.goal > 0 ? Math.round((stats.saved / stats.goal) * 100) : 0;
    return (
      <>
        <p className="text-sm">
          <span className="font-semibold text-amber-glow">{formatChf(stats.saved)}</span> von {formatChf(stats.goal)}{" "}
          gespart · {percent} %
        </p>
        <ProgressBar value={stats.saved} max={stats.goal} label={`${percent} % des Sparziels`} />
      </>
    );
  }
  if (stats.notStarted) {
    return <p className="text-sm">Startet am {formatDateCh(resolution.start_date)}</p>;
  }
  if (stats.counted === 0) {
    return <p className="text-sm">Die erste {resolution.cadence === "weekly" ? "Woche" : "Periode"} läuft gerade.</p>;
  }
  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm">
        <span className="font-title text-2xl text-amber-glow">{stats.done}</span>{" "}
        {periodWord(resolution.cadence, stats.done)} geschafft
        <span className="text-muted-foreground"> · von {stats.counted} bisher</span>
      </p>
      {stats.sinceRestart !== null && (
        <p className="text-sm text-cream/80">
          🌱 Seit deinem Neustart: <span className="font-semibold text-cream">{stats.sinceRestart}</span>{" "}
          {periodWord(resolution.cadence, stats.sinceRestart)} geschafft
        </p>
      )}
    </div>
  );
}

export function YearCard({
  resolution,
  stats,
  cells,
}: {
  resolution: Resolution;
  stats: YearStats;
  cells?: PeriodCell[];
}) {
  return (
    <article className="glass relative flex flex-col gap-3 rounded-3xl p-5">
      <h2 className="flex items-center gap-3 pr-10">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-amber-glow/35 text-amber-glow">
          <CategoryIcon category={resolution.category} className="size-5" />
        </span>
        <Link
          href={`/vorsaetze/${resolution.id}`}
          className="font-title text-2xl leading-tight break-words outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
        >
          {resolution.title}
        </Link>
      </h2>
      <ChevronRight className="absolute top-6 right-5 size-5 text-cream/50" aria-hidden />
      <Summary resolution={resolution} stats={stats} />
      {cells && <StarMap cells={cells} cadence={resolution.cadence} />}
      <p className="font-title text-lg text-cream/80">{encouragement(stats, resolution.cadence)}</p>
    </article>
  );
}
