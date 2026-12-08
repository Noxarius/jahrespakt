"use client";

import { Label } from "@/components/ui/label";
import { MAX_WHY_LENGTH } from "@/lib/resolutions/types";

// "Ich will das, weil …": one optional sentence that carries you through
// a hard week. Only shown back to you on a pause and in the detail.
export function WhyField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const left = MAX_WHY_LENGTH - value.length;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="resolution-why">
        Dein Warum <span className="font-normal text-muted-foreground">(optional)</span>
      </Label>
      <p id="resolution-why-hint" className="text-sm text-muted-foreground">
        Ein Satz für die Tage, an denen&apos;s harzt. Nur du siehst ihn.
      </p>
      <div className="flex items-start gap-2 rounded-xl border border-input bg-white px-4 py-3 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        <span aria-hidden className="shrink-0 pt-px text-base text-ink/70">
          Ich will das, weil
        </span>
        <textarea
          id="resolution-why"
          name="why"
          rows={2}
          value={value}
          maxLength={MAX_WHY_LENGTH}
          placeholder="… ich mich nach dem Sport einfach besser fühle."
          aria-describedby="resolution-why-hint resolution-why-count"
          aria-invalid={Boolean(error) || undefined}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-12 w-full resize-none bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
      </div>
      <p id="resolution-why-count" className="self-end text-xs text-muted-foreground">
        noch {left} Zeichen
      </p>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
