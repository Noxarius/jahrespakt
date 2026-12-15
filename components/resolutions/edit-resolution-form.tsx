"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import { updateResolution } from "@/app/(app)/actions/resolutions";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatDateCh } from "@/lib/periods";
import { planSuggestions } from "@/lib/plans/suggestions";
import { choiceForStartDate } from "@/lib/resolutions/start-date";
import type { Resolution, ResolutionDraft } from "@/lib/resolutions/types";
import type { ResolutionFormState } from "@/lib/validation/resolution";

import { ResolutionFields } from "./resolution-fields";

const initialState: ResolutionFormState = { status: "idle", message: "" };

function toDraft(resolution: Resolution, today: string): ResolutionDraft {
  const start = choiceForStartDate(resolution.start_date, today);
  return {
    title: resolution.title,
    category: resolution.category,
    kind: resolution.kind,
    cadence: resolution.cadence,
    target: resolution.target_per_period ?? 1,
    savingsTarget:
      resolution.savings_target_chf !== null ? String(Number(resolution.savings_target_chf)) : "",
    why: resolution.why_text ?? "",
    plan: resolution.plan_text ?? "",
    startChoice: start.choice,
    startCustom: start.custom,
  };
}

export function EditResolutionForm({
  resolution,
  remainingMonths,
  today,
}: {
  resolution: Resolution;
  remainingMonths: number;
  today: string;
}) {
  const [state, formAction, pending] = useActionState(updateResolution, initialState);
  const [draft, setDraft] = useState(() => toDraft(resolution, today));
  // Fixed once the resolution has started (checked again on the server).
  const startEditable = today < resolution.start_date;

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="id" value={resolution.id} />
      <ResolutionFields
        draft={draft}
        onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
        fieldErrors={state.fieldErrors}
        showCategory={draft.kind === "habit"}
        canChangeKind={false}
        remainingMonths={remainingMonths}
        planSuggestions={planSuggestions(null, draft.category)}
        today={today}
        startEditable={startEditable}
      />
      {!startEditable && (
        <p className="text-sm text-muted-foreground">Gestartet am {formatDateCh(resolution.start_date)}.</p>
      )}
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <div className="flex flex-col gap-3">
        <Button type="submit" disabled={pending} className="h-12 text-base">
          {pending ? "Wird gespeichert …" : "Änderungen speichern"}
        </Button>
        <Link href={`/vorsaetze/${resolution.id}`} className={buttonVariants({ variant: "ghost", className: "h-12 text-base" })}>
          Abbrechen
        </Link>
      </div>
    </form>
  );
}
