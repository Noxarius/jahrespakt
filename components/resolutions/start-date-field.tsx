"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { startChoices, startDateBounds, type StartChoice } from "@/lib/resolutions/start-date";

import { ChoiceGroup } from "./choice-group";

const LABELS: Record<StartChoice, string> = {
  "2027": "Ab 01.01.2027",
  today: "Ab heute",
  custom: "Eigenes Datum",
};

// When the resolution starts. Submits "start_choice" and, for a custom
// day, "start_custom" (YYYY-MM-DD from the native date picker).
export function StartDateField({
  today,
  choice,
  custom,
  onChange,
  error,
}: {
  today: string;
  choice: StartChoice;
  custom: string;
  onChange: (patch: { startChoice?: StartChoice; startCustom?: string }) => void;
  error?: string;
}) {
  const { min, max } = startDateBounds(today);
  const options = startChoices(today).map((value) => ({ value, label: LABELS[value] }));

  return (
    <div className="flex flex-col gap-3">
      <ChoiceGroup
        legend="Wann startest du?"
        name="start_choice"
        value={choice}
        options={options}
        onChange={(startChoice) => onChange({ startChoice })}
        error={choice === "custom" ? undefined : error}
        wrap
      />
      {choice === "custom" && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="resolution-start">Startdatum</Label>
          <Input
            id="resolution-start"
            name="start_custom"
            type="date"
            min={min}
            max={max}
            value={custom}
            aria-invalid={Boolean(error) || undefined}
            onChange={(e) => onChange({ startCustom: e.target.value })}
            className="h-12 bg-white px-4 text-base md:text-base"
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
      )}
      <p className="text-sm text-muted-foreground">
        Etappen zählen ab deinem Start. Der Aufstieg auf den Gipfel 2027 beginnt am 01.01.2027.
      </p>
    </div>
  );
}
