"use client";

import { cn } from "@/lib/utils";

type Option<T extends string> = { value: T; label: string };

// Accessible segmented control built from real radio inputs.
export function ChoiceGroup<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
  error,
  wrap = false,
}: {
  legend: string;
  name: string;
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
  error?: string;
  wrap?: boolean;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="label-caps mb-2 text-ink/80">{legend}</legend>
      <div className={cn("flex gap-2", wrap ? "flex-wrap" : "")}>
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-lg border px-3 text-sm font-medium whitespace-nowrap transition-colors",
              "has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
              wrap ? "flex-none" : "",
              value === option.value
                ? "border-summit bg-summit text-white shadow-[0_6px_14px_-6px_rgb(185_58_30/0.6)]"
                : "border-ink/15 bg-white hover:border-summit/50",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </fieldset>
  );
}
