"use client";

import { useState, useTransition } from "react";
import { Users } from "lucide-react";

import { setResolutionShared } from "@/app/(app)/actions/ropes";
import { cn } from "@/lib/utils";

// "Für meine Seilschaft sichtbar" – off by default. Shares only the title
// and the status of the current period, never amounts or private texts.
export function ShareToggle({ resolutionId, shared }: { resolutionId: string; shared: boolean }) {
  const [on, setOn] = useState(shared);
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = !on;
    setOn(next);
    setError(false);
    startTransition(async () => {
      const result = await setResolutionShared(resolutionId, next);
      if (!result.ok) {
        setOn(!next);
        setError(true);
      }
    });
  }

  return (
    <div className="panel flex flex-col gap-2 rounded-3xl p-4">
      <div className="flex items-center justify-between gap-4">
        <span id="share-label" className="flex items-center gap-2 font-medium">
          <Users className="size-5 text-summit" aria-hidden />
          Für meine Seilschaft sichtbar
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby="share-label"
          aria-describedby="share-hint"
          disabled={pending}
          onClick={toggle}
          className={cn(
            "relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 border-transparent outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60",
            on ? "bg-summit" : "bg-ink/30",
          )}
        >
          <span
            aria-hidden
            className={cn("block size-7 rounded-full bg-white shadow transition-transform", on ? "translate-x-6" : "translate-x-0")}
          />
        </button>
      </div>
      <p id="share-hint" className="text-sm text-muted-foreground">
        Deine Seilschaft sieht dann nur den Titel und ob du diese Etappe geschafft hast – nie Beträge, dein Warum,
        deinen Plan oder dein Gipfelbuch.
      </p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          Das hat nicht geklappt. Versuch es bitte nochmals.
        </p>
      )}
    </div>
  );
}
