"use client";

import { useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";

import { adjustCheckin } from "@/app/(app)/actions/checkins";
import { Segments } from "@/components/today/progress-bar";
import { periodTitle } from "@/lib/periods";
import type { Cadence } from "@/lib/resolutions/types";
import { cn } from "@/lib/utils";

type Row = { start: string; count: number };

const stepButton =
  "flex size-11 shrink-0 items-center justify-center rounded-full border border-cream/15 text-cream/80 transition-colors outline-none hover:border-amber-glow/60 hover:text-amber-glow focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-30 disabled:hover:border-cream/15 disabled:hover:text-cream/80";

// Every period since the start, newest first. Each can be corrected with
// −/+ at any time: forgotten check-ins are added, wrong ones removed.
export function HabitHistory({
  resolutionId,
  title,
  cadence,
  target,
  current,
  rows,
}: {
  resolutionId: string;
  title: string;
  cadence: Cadence;
  target: number;
  current: string;
  rows: Row[];
}) {
  const [counts, setCounts] = useState(() => Object.fromEntries(rows.map((r) => [r.start, r.count])));
  const [error, setError] = useState("");
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  function change(start: string, delta: 1 | -1) {
    setError("");
    setCounts((c) => ({ ...c, [start]: Math.max(0, (c[start] ?? 0) + delta) }));
    const task = async () => {
      const result = await adjustCheckin(resolutionId, start, delta);
      if (result.status !== "ok") {
        setCounts((c) => ({ ...c, [start]: Math.max(0, (c[start] ?? 0) - delta) }));
        setError("Das hat nicht geklappt. Versuch es bitte nochmals.");
      }
    };
    queue.current = queue.current.then(task, task);
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {rows.map(({ start }) => {
          const count = counts[start] ?? 0;
          const reached = count >= target;
          const label = periodTitle(start, cadence);
          return (
            <li
              key={start}
              className={cn(
                "flex items-center gap-3 rounded-2xl border px-4 py-3 transition-colors",
                reached ? "border-amber-glow/40 bg-amber-glow/[0.07]" : "border-cream/10 bg-cream/[0.03]",
              )}
            >
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium">
                    {label}
                    {start === current && <span className="label-caps ml-2 text-amber-glow">jetzt</span>}
                  </span>
                  <span aria-live="polite" className={cn("text-sm", reached ? "text-amber-glow" : "text-muted-foreground")}>
                    {count}/{target}
                  </span>
                </div>
                <Segments value={count} target={target} label={`${label}: ${count} von ${target}`} />
              </div>
              <button
                type="button"
                className={stepButton}
                disabled={count === 0}
                onClick={() => change(start, -1)}
                aria-label={`${title}, ${label}: einen Check-in entfernen`}
              >
                <Minus className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                className={stepButton}
                onClick={() => change(start, 1)}
                aria-label={`${title}, ${label}: einen Check-in hinzufügen`}
              >
                <Plus className="size-4" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
