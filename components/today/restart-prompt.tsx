"use client";

import { useId, useState, useTransition } from "react";
import { Minus, Plus, Signpost, Sprout } from "lucide-react";

import { restartResolution } from "@/app/(app)/actions/restarts";
import { WhyQuote } from "@/components/resolutions/why-quote";
import { Button } from "@/components/ui/button";
import { MAX_TARGET, type Cadence } from "@/lib/resolutions/types";

const stepButton =
  "flex size-11 items-center justify-center rounded-full border border-ink/20 text-ink/85 outline-none transition-colors hover:border-summit/60 hover:text-summit focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-30";

// Friendly fresh start after a missed period: tap 1 opens, tap 2 restarts.
// The suggested goal is one less than before (at least 1).
export function RestartPrompt({
  resolutionId,
  title,
  cadence,
  target,
  why,
  onRestarted,
  onError,
}: {
  resolutionId: string;
  title: string;
  why: string | null;
  cadence: Cadence;
  target: number;
  onRestarted: (target: number) => void;
  onError: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [goal, setGoal] = useState(Math.max(1, target - 1));
  const [pending, startTransition] = useTransition();
  const headingId = useId();
  const weekly = cadence === "weekly";
  const unit = weekly ? "pro Woche" : "pro Monat";

  function confirm() {
    startTransition(async () => {
      const result = await restartResolution(resolutionId, goal);
      if (result.status === "ok") onRestarted(result.target);
      else onError();
    });
  }

  if (!open) {
    return (
      <div className="mx-4 mb-4 flex flex-col gap-3 rounded-2xl border border-ink/10 bg-snow p-4">
        <p className="flex items-start gap-2 text-sm text-ink/90">
          <Signpost className="mt-0.5 size-4 shrink-0 text-pine" aria-hidden />
          {weekly ? "Letzte Woche" : "Letzter Monat"} lief&apos;s nicht? Kein Problem – starte neu.
        </p>
        {why && <WhyQuote why={why} />}
        <Button
          type="button"
          variant="outline"
          className="h-11 self-start rounded-full border-pine/50 px-5 text-pine hover:text-pine"
          onClick={() => setOpen(true)}
        >
          <Sprout aria-hidden />
          Neu starten
        </Button>
      </div>
    );
  }

  return (
    <section
      aria-labelledby={headingId}
      className="animate-rise mx-4 mb-4 flex flex-col gap-4 rounded-2xl border border-pine/40 bg-snow p-4"
    >
      <div className="flex flex-col gap-1">
        <h3 id={headingId} className="font-title text-xl leading-snug">
          Frischer Start für «{title}»
        </h3>
        <p className="text-sm text-muted-foreground">
          Dein Fortschritt bleibt erhalten. Willst du das Ziel anpassen?
        </p>
      </div>
      {why && <WhyQuote why={why} />}
      <div className="flex items-center gap-3" role="group" aria-label={`Ziel ${unit}`}>
        <button
          type="button"
          className={stepButton}
          disabled={goal <= 1}
          onClick={() => setGoal((g) => Math.max(1, g - 1))}
          aria-label="Einmal weniger"
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <output aria-live="polite" className="min-w-28 text-center font-title text-2xl text-pine">
          {goal}× {unit}
        </output>
        <button
          type="button"
          className={stepButton}
          disabled={goal >= MAX_TARGET[cadence]}
          onClick={() => setGoal((g) => Math.min(MAX_TARGET[cadence], g + 1))}
          aria-label="Einmal mehr"
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
      <p className="text-xs text-muted-foreground">Bisher: {target}× {unit}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          autoFocus
          disabled={pending}
          onClick={confirm}
          className="h-12 flex-1 bg-pine text-base font-semibold text-white shadow-[0_8px_20px_-8px_rgb(47_107_79/0.6)] hover:bg-pine/85"
        >
          <Sprout aria-hidden />
          {pending ? "Wird gestartet …" : "Neu starten"}
        </Button>
        <Button type="button" variant="ghost" className="h-12" onClick={() => setOpen(false)}>
          Abbrechen
        </Button>
      </div>
    </section>
  );
}
