"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { createResolution } from "@/app/(app)/actions/resolutions";
import { SummitMark } from "@/components/brand/summit-mark";
import { TrailSign } from "@/components/brand/trail-sign";
import { Button, buttonVariants } from "@/components/ui/button";
import { planSuggestions } from "@/lib/plans/suggestions";
import { describeStep } from "@/lib/resolutions/describe";
import { defaultStartChoice, describeStart } from "@/lib/resolutions/start-date";
import type { ResolutionTemplate } from "@/lib/resolutions/templates";
import type { ResolutionDraft } from "@/lib/resolutions/types";
import { announceStamps } from "@/lib/stamps/events";
import type { ResolutionFormState } from "@/lib/validation/resolution";

import { PremiumNotice } from "./premium-notice";
import { parseChfInput, ResolutionFields } from "./resolution-fields";
import { TemplatePicker } from "./template-picker";

const initialState: ResolutionFormState = { status: "idle", message: "" };

function emptyDraft(today: string): ResolutionDraft {
  return {
    title: "",
    category: "andere",
    kind: "habit",
    cadence: "weekly",
    target: 3,
    savingsTarget: "",
    why: "",
    plan: "",
    startChoice: defaultStartChoice(today),
    startCustom: "",
  };
}

function draftFromTemplate(template: ResolutionTemplate, today: string): ResolutionDraft {
  return {
    title: template.makeTitle(template.target, template.cadence),
    category: template.category,
    kind: template.kind,
    cadence: template.cadence,
    target: template.kind === "habit" ? template.target : 1,
    savingsTarget: template.kind === "savings" ? String(template.target) : "",
    why: "",
    plan: "",
    startChoice: defaultStartChoice(today),
    startCustom: "",
  };
}

// "Mein 2027": 1) pick a template or start blank, 2) set step and goal, 3) done.
export function OnboardingWizard({
  onRestart,
  remainingMonths,
  today,
}: {
  onRestart: () => void;
  remainingMonths: number;
  today: string;
}) {
  const [state, formAction, pending] = useActionState(async (prev: ResolutionFormState, formData: FormData) => {
    const result = await createResolution(prev, formData);
    if (result.status === "success") announceStamps();
    return result;
  }, initialState);
  const [chosenStep, setChosenStep] = useState<1 | 2>(1);
  const [template, setTemplate] = useState<ResolutionTemplate | null>(null);
  const [titleTouched, setTitleTouched] = useState(false);
  const [draft, setDraft] = useState<ResolutionDraft>(() => emptyDraft(today));
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const step = state.status === "success" ? 3 : chosenStep;

  // On screen changes (not on page load) move focus and scroll to the heading.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    headingRef.current?.focus();
  }, [step]);

  function start(nextTemplate: ResolutionTemplate | null) {
    setTemplate(nextTemplate);
    setTitleTouched(false);
    setDraft(nextTemplate ? draftFromTemplate(nextTemplate, today) : emptyDraft(today));
    setChosenStep(2);
  }

  // Keeps a template's title in sync with the goal until the user edits it.
  function update(patch: Partial<ResolutionDraft>) {
    const touched = titleTouched || patch.title !== undefined;
    const next = { ...draft, ...patch };
    if (template && !touched) {
      const n = next.kind === "savings" ? parseChfInput(next.savingsTarget) : next.target;
      if (n) next.title = template.makeTitle(n, next.cadence);
    }
    if (patch.title !== undefined) setTitleTouched(true);
    setDraft(next);
  }

  const headingClass = "animate-rise font-title text-5xl outline-none";

  // The server refused a 4th active resolution (free plan).
  if (state.status === "limit") return <PremiumNotice />;
  const progress = (
    <p className="label-caps text-summit">Schritt {step} von 3</p>
  );

  if (step === 3) {
    const savings = parseChfInput(draft.savingsTarget);
    return (
      <div className="flex flex-col gap-6">
        {progress}
        <div className="panel relative flex flex-col items-center gap-4 overflow-hidden rounded-3xl px-6 pt-8 pb-7 text-center">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-20 h-56"
            style={{ background: "radial-gradient(circle, rgb(233 137 59 / 22%), transparent 65%)" }}
          />
          <SummitMark className="animate-rise size-24" />
          <TrailSign title="Gipfel 2027" detail="Deine Route steht" className="animate-sign -mt-2 [animation-delay:400ms]" />
          <h1 ref={headingRef} tabIndex={-1} className={headingClass}>
            Abmarsch!
          </h1>
          <p className="font-title text-2xl leading-snug text-ink">
            «{state.message}»
          </p>
          <p className="text-muted-foreground">
            Dein Schritt:{" "}
            {describeStep({
              kind: draft.kind,
              cadence: draft.kind === "savings" ? "monthly" : draft.cadence,
              target_per_period: draft.target,
              savings_target_chf: savings,
            }, remainingMonths)}
          </p>
          {state.startDate && (
            <p className="label-caps text-summit">Start {describeStart(state.startDate, today)}</p>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <Link href="/heute" className={buttonVariants({ className: "animate-glow h-12 text-base font-semibold" })}>
            Los geht&apos;s – zu Heute
          </Link>
          {state.atLimit ? (
            <p className="text-center text-sm text-muted-foreground">
              Das war dein dritter Vorsatz – mehr gibt&apos;s bald mit Premium.
            </p>
          ) : (
            <Button type="button" variant="outline" className="h-12 text-base" onClick={onRestart}>
              Noch einen Vorsatz
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="flex flex-col gap-6">
        {progress}
        <div className="flex flex-col gap-2">
          <h1 ref={headingRef} tabIndex={-1} className={headingClass}>
            Mein 2027
          </h1>
          <p className="text-muted-foreground">
            Was packst du an? Wähl eine Vorlage – du kannst alles noch anpassen.
          </p>
        </div>
        <TemplatePicker onPick={start} onCustom={() => start(null)} remainingMonths={remainingMonths} />
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      <div className="flex items-center justify-between">
        {progress}
        <Button
          type="button"
          variant="ghost"
          className="h-10 px-2"
          onClick={() => setChosenStep(1)}
        >
          <ChevronLeft aria-hidden />
          Zurück
        </Button>
      </div>
      <div className="flex flex-col gap-2">
        <h1 ref={headingRef} tabIndex={-1} className={headingClass}>
          {template ? "Dein Schritt" : "Dein eigener Vorsatz"}
        </h1>
        <p className="text-muted-foreground">
          Klein anfangen zählt: Lieber ein Ziel, das du auch in einer stressigen Woche schaffst.
        </p>
      </div>
      <ResolutionFields
        draft={draft}
        onChange={update}
        fieldErrors={state.fieldErrors}
        showCategory={!template && draft.kind === "habit"}
        canChangeKind={!template}
        remainingMonths={remainingMonths}
        planSuggestions={planSuggestions(template?.id ?? null, draft.category)}
        today={today}
        startEditable
      />
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <Button type="submit" disabled={pending} className="h-12 text-base font-semibold shadow-[0_8px_20px_-8px_rgb(185_58_30/0.6)]">
        {pending ? "Route wird gespeichert …" : "Pakt schliessen"}
      </Button>
    </form>
  );
}
