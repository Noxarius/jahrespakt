import { Flag } from "lucide-react";

import { cn } from "@/lib/utils";

// "2 von 3 geschafft" for the current periods, one summit flag per resolution.
export function TodaySummary({ done, total }: { done: number; total: number }) {
  const all = total > 0 && done === total;
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-3xl px-5 py-4 backdrop-blur-xl transition-all duration-700",
        all ? "panel-done border" : "panel",
      )}
      aria-live="polite"
    >
      <div className="flex flex-col gap-1">
        <span className="label-caps text-summit">Aktuelle Etappe</span>
        <span className="font-title text-2xl leading-tight">
          {all ? "Alle Etappen geschafft – stark!" : `${done} von ${total} geschafft`}
        </span>
      </div>
      <div className="flex flex-wrap justify-end gap-1" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <Flag
            key={i}
            className={cn(
              "size-5 transition-all duration-500",
              i < done
                ? "fill-summit text-ink"
                : "text-ink/25",
            )}
          />
        ))}
      </div>
    </div>
  );
}
