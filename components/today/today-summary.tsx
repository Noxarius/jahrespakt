import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

// "2 von 3 geschafft" for the current periods, one star per resolution.
export function TodaySummary({ done, total }: { done: number; total: number }) {
  const all = total > 0 && done === total;
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-3xl px-5 py-4 backdrop-blur-xl transition-all duration-700",
        all ? "glow-done border" : "glass",
      )}
      aria-live="polite"
    >
      <div className="flex flex-col gap-1">
        <span className="label-caps text-amber-glow">Aktuelle Etappe</span>
        <span className="font-title text-2xl leading-tight">
          {all ? "Alles geschafft – stark!" : `${done} von ${total} geschafft`}
        </span>
      </div>
      <div className="flex flex-wrap justify-end gap-1" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <Star
            key={i}
            className={cn(
              "size-5 transition-all duration-500",
              i < done
                ? "fill-amber-glow text-amber-glow drop-shadow-[0_0_6px_rgb(255_181_71/0.8)]"
                : "text-cream/25",
            )}
          />
        ))}
      </div>
    </div>
  );
}
