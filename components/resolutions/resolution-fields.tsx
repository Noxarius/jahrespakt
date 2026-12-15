"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { describeMonthlySavings } from "@/lib/resolutions/savings";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  MAX_TARGET,
  MAX_TITLE_LENGTH,
  type Cadence,
  type ResolutionDraft,
} from "@/lib/resolutions/types";
import type { ResolutionFormState } from "@/lib/validation/resolution";

import { ChoiceGroup } from "./choice-group";
import { TargetStepper } from "./target-stepper";
import { PlanField } from "./plan-field";
import { StartDateField } from "./start-date-field";
import { WhyField } from "./why-field";

const KIND_OPTIONS = [
  { value: "habit", label: "Gewohnheit" },
  { value: "savings", label: "Sparziel" },
] as const;

const CADENCE_OPTIONS = [
  { value: "weekly", label: "Pro Woche" },
  { value: "monthly", label: "Pro Monat" },
] as const;

const CATEGORY_OPTIONS = CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] }));

export function parseChfInput(value: string) {
  const n = Number(value.replace(/['’\s]/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

// Form fields for a resolution. Every value is submitted under the names
// the server action expects (hidden inputs where nothing is shown).
export function ResolutionFields({
  draft,
  onChange,
  fieldErrors = {},
  showCategory,
  canChangeKind,
  remainingMonths,
  planSuggestions,
  today,
  startEditable,
}: {
  draft: ResolutionDraft;
  onChange: (patch: Partial<ResolutionDraft>) => void;
  fieldErrors?: ResolutionFormState["fieldErrors"];
  showCategory: boolean;
  canChangeKind: boolean;
  remainingMonths: number;
  planSuggestions: readonly string[];
  // Today (Europe/Zurich, from the server) and whether the start date can
  // still be chosen (not once the resolution has started).
  today: string;
  startEditable: boolean;
}) {
  const savingsAmount = parseChfInput(draft.savingsTarget);

  function changeCadence(cadence: Cadence) {
    onChange({ cadence, target: Math.min(draft.target, MAX_TARGET[cadence]) });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="resolution-title">Dein Vorsatz</Label>
        <Input
          id="resolution-title"
          name="title"
          value={draft.title}
          maxLength={MAX_TITLE_LENGTH}
          placeholder="z. B. Jeden Sonntag Wochenplan machen"
          aria-invalid={Boolean(fieldErrors.title) || undefined}
          onChange={(e) => onChange({ title: e.target.value })}
          className="h-12 bg-white px-4 text-base md:text-base"
        />
        {fieldErrors.title && <p className="text-sm text-destructive">{fieldErrors.title}</p>}
      </div>

      {canChangeKind ? (
        <ChoiceGroup
          legend="Was für ein Vorsatz?"
          name="kind"
          value={draft.kind}
          options={KIND_OPTIONS}
          onChange={(kind) =>
            onChange(kind === "savings" ? { kind, category: "geld" } : { kind })
          }
          error={fieldErrors.kind}
        />
      ) : (
        <input type="hidden" name="kind" value={draft.kind} />
      )}

      {showCategory ? (
        <ChoiceGroup
          legend="Kategorie"
          name="category"
          value={draft.category}
          options={CATEGORY_OPTIONS}
          onChange={(category) => onChange({ category })}
          error={fieldErrors.category}
          wrap
        />
      ) : (
        <input type="hidden" name="category" value={draft.category} />
      )}

      {draft.kind === "habit" ? (
        <>
          <ChoiceGroup
            legend="Rhythmus"
            name="cadence"
            value={draft.cadence}
            options={CADENCE_OPTIONS}
            onChange={changeCadence}
            error={fieldErrors.cadence}
          />
          <TargetStepper
            value={draft.target}
            max={MAX_TARGET[draft.cadence]}
            unit={draft.cadence === "weekly" ? "pro Woche" : "pro Monat"}
            onChange={(target) => onChange({ target })}
            error={fieldErrors.target}
          />
        </>
      ) : (
        <div className="flex flex-col gap-2">
          <Label htmlFor="resolution-savings">Sparziel bis Ende 2027 (CHF)</Label>
          <Input
            id="resolution-savings"
            name="savings_target"
            inputMode="decimal"
            value={draft.savingsTarget}
            placeholder="5'000"
            aria-invalid={Boolean(fieldErrors.savings_target) || undefined}
            aria-describedby="resolution-savings-monthly"
            onChange={(e) => onChange({ savingsTarget: e.target.value })}
            className="h-12 bg-white px-4 text-base md:text-base"
          />
          {fieldErrors.savings_target && (
            <p className="text-sm text-destructive">{fieldErrors.savings_target}</p>
          )}
          <p
            id="resolution-savings-monthly"
            aria-live="polite"
            className="rounded-2xl border border-summit/30 bg-summit/10 p-3 text-sm text-ink"
          >
            {savingsAmount
              ? `Dein Schritt: ${describeMonthlySavings(savingsAmount, remainingMonths)}`
              : "Gib einen Betrag ein – wir rechnen dir den Monatsbetrag aus."}
          </p>
        </div>
      )}

      {startEditable && (
        <StartDateField
          today={today}
          choice={draft.startChoice}
          custom={draft.startCustom}
          onChange={onChange}
          error={fieldErrors.start_date}
        />
      )}

      <PlanField
        value={draft.plan}
        suggestions={planSuggestions}
        onChange={(plan) => onChange({ plan })}
        error={fieldErrors.plan}
      />

      <WhyField value={draft.why} onChange={(why) => onChange({ why })} error={fieldErrors.why} />
    </div>
  );
}
