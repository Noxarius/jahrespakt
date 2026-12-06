import { CategoryIcon } from "@/components/resolutions/category-icon";
import { ProgressBar } from "@/components/today/progress-bar";
import { encouragement, type YearStats } from "@/lib/checkins/progress";
import { formatChf } from "@/lib/format";
import { formatDateCh } from "@/lib/periods";
import type { Resolution } from "@/lib/resolutions/types";

function periodWord(cadence: Resolution["cadence"], n: number) {
  if (cadence === "weekly") return n === 1 ? "Woche" : "Wochen";
  return n === 1 ? "Monat" : "Monaten";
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
    return (
      <p className="text-sm">
        Die erste {resolution.cadence === "weekly" ? "Woche" : "Periode"} läuft gerade.
      </p>
    );
  }
  return (
    <>
      <p className="text-sm">
        <span className="font-title text-2xl text-amber-glow">{stats.done}</span> von {stats.counted}{" "}
        {periodWord(resolution.cadence, stats.counted)} geschafft
      </p>
      <ProgressBar
        value={stats.done}
        max={stats.counted}
        label={`${stats.done} von ${stats.counted} ${periodWord(resolution.cadence, stats.counted)} geschafft`}
      />
    </>
  );
}

export function YearCard({ resolution, stats }: { resolution: Resolution; stats: YearStats }) {
  return (
    <article className="glass flex flex-col gap-3 rounded-3xl p-5">
      <h2 className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-amber-glow/35 text-amber-glow">
          <CategoryIcon category={resolution.category} className="size-5" />
        </span>
        <span className="font-title text-2xl leading-tight break-words">{resolution.title}</span>
      </h2>
      <Summary resolution={resolution} stats={stats} />
      <p className="font-title text-lg text-cream/80">{encouragement(stats, resolution.cadence)}</p>
    </article>
  );
}
