"use client";

import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

// Big −/+ buttons for "how many times per period", sized for thumbs.
export function TargetStepper({
  value,
  max,
  unit,
  onChange,
  error,
}: {
  value: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span id="target-label" className="label-caps text-cream/80">
        Wie oft?
      </span>
      <div className="flex items-center gap-4" role="group" aria-labelledby="target-label">
        <Button
          type="button"
          variant="outline"
          className="size-12"
          aria-label="Einmal weniger"
          disabled={value <= 1}
          onClick={() => onChange(Math.max(1, value - 1))}
        >
          <Minus className="size-5" aria-hidden />
        </Button>
        <output aria-live="polite" className="min-w-32 text-center font-title text-3xl text-amber-glow">
          {value}× {unit}
        </output>
        <Button
          type="button"
          variant="outline"
          className="size-12"
          aria-label="Einmal mehr"
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
        >
          <Plus className="size-5" aria-hidden />
        </Button>
      </div>
      <input type="hidden" name="target" value={value} />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
