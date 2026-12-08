"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MAX_PLAN_LENGTH } from "@/lib/resolutions/types";
import { cn } from "@/lib/utils";

// "Wann genau?": an if-then plan makes the step concrete. Three
// suggestions fill the field with one tap; free text works too.
export function PlanField({
  value,
  suggestions,
  onChange,
  error,
}: {
  value: string;
  suggestions: readonly string[];
  onChange: (value: string) => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="resolution-plan">
        Wann genau? <span className="font-normal text-muted-foreground">(optional)</span>
      </Label>
      <p id="resolution-plan-hint" className="text-sm text-muted-foreground">
        Wer plant, wann und wo, zieht eher durch. Tipp einen Vorschlag an oder schreib deinen eigenen.
      </p>
      <ul className="flex flex-wrap gap-2" aria-label="Vorschläge">
        {suggestions.map((suggestion) => (
          <li key={suggestion}>
            <button
              type="button"
              aria-pressed={value === suggestion}
              onClick={() => onChange(suggestion)}
              className={cn(
                "min-h-11 rounded-full border px-3 py-2 text-left text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                value === suggestion
                  ? "border-summit bg-summit/10 text-ink"
                  : "border-ink/20 bg-white text-ink/85 hover:border-summit/60",
              )}
            >
              {suggestion}
            </button>
          </li>
        ))}
      </ul>
      <Input
        id="resolution-plan"
        name="plan"
        value={value}
        maxLength={MAX_PLAN_LENGTH}
        placeholder="z. B. Mo und Do nach der Arbeit"
        aria-describedby="resolution-plan-hint"
        aria-invalid={Boolean(error) || undefined}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 bg-white px-4 text-base md:text-base"
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
