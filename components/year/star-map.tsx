import type { PeriodCell } from "@/lib/checkins/progress";
import { periodTitle } from "@/lib/periods";
import type { Cadence } from "@/lib/resolutions/types";
import { cn } from "@/lib/utils";

const MONTH_INITIALS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

const STATE_TEXT: Record<PeriodCell["state"], string> = {
  reached: "geschafft",
  open: "offen",
  pause: "Pause",
  current: "läuft gerade",
  future: "kommt noch",
  inactive: "vor dem Start",
};

function StarShape({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 1.5c.6 4.9 2.6 8.9 10.5 10.5-7.9 1.6-9.9 5.6-10.5 10.5C11.4 17.6 9.4 13.6 1.5 12 9.4 10.4 11.4 6.4 12 1.5Z" />
    </svg>
  );
}

// Every period of 2027 as a star: reached periods glow, open ones stay
// neutral (no red, no "failed"), the running one pulses softly.
export function StarMap({ cells, cadence }: { cells: PeriodCell[]; cadence: Cadence }) {
  const reached = cells.filter((c) => c.state === "reached").length;
  return (
    <div className="flex flex-col gap-2">
      <ul
        aria-label={`Sternenhimmel: ${reached} von ${cells.length} ${cadence === "weekly" ? "Wochen" : "Monaten"} 2027 geschafft`}
        className={cn(
          "grid gap-x-1 gap-y-1.5",
          cadence === "weekly" ? "grid-cols-[repeat(14,minmax(0,1fr))]" : "grid-cols-12",
        )}
      >
        {cells.map((cell) => (
          <li
            key={cell.start}
            title={`${periodTitle(cell.start, cadence)}: ${STATE_TEXT[cell.state]}${cell.restart ? " · Neustart 🌱" : ""}`}
            className={cn(
              "relative flex aspect-square items-center justify-center",
              cell.restart && "after:absolute after:-bottom-0.5 after:h-0.5 after:w-2.5 after:rounded-full after:bg-emerald-300/80",
            )}
          >
            <span className="sr-only">
              {periodTitle(cell.start, cadence)}: {STATE_TEXT[cell.state]}
              {cell.restart && ", Neustart"}
            </span>
            {cell.state === "reached" ? (
              <StarShape className="size-full max-h-6 max-w-6 fill-amber-glow drop-shadow-[0_0_5px_rgb(255_181_71/0.85)]" />
            ) : cell.state === "current" ? (
              <span className="size-2.5 animate-pulse rounded-full border border-amber-glow/80 shadow-[0_0_8px_rgb(255_181_71/0.6)]" />
            ) : (
              <span
                className={cn(
                  "rounded-full",
                  cell.state === "open" && "size-1.5 bg-cream/35",
                  cell.state === "pause" && "h-0.5 w-2 bg-cream/25",
                  cell.state === "future" && "size-1 bg-cream/15",
                  cell.state === "inactive" && "size-1 bg-cream/[0.07]",
                )}
              />
            )}
          </li>
        ))}
      </ul>
      {cadence === "monthly" && (
        <div aria-hidden className="grid grid-cols-12 text-center font-mono text-[0.6rem] text-cream/40">
          {MONTH_INITIALS.map((m, i) => (
            <span key={i}>{m}</span>
          ))}
        </div>
      )}
    </div>
  );
}
