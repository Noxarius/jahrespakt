import { climbShare, SUMMIT_M } from "@/lib/checkins/altitude";
import type { PeriodCell } from "@/lib/checkins/progress";
import { formatMeters } from "@/lib/format";
import { periodTitle } from "@/lib/periods";
import type { Cadence } from "@/lib/resolutions/types";
import { cn } from "@/lib/utils";

const MONTH_INITIALS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

const STATE_TEXT: Record<PeriodCell["state"], string> = {
  reached: "geschafft",
  open: "offen",
  pause: "Pause",
  rest: "Rast",
  current: "läuft gerade",
  future: "kommt noch",
  inactive: "vor dem Start",
};

// The climb: every reached period of 2027 brings you closer to 2'027 m.
// Altitude only grows – a missed period never takes metres away, a rest
// is left out of the count.
export function altitude(cells: PeriodCell[]) {
  return Math.round(climbShare(cells) * SUMMIT_M);
}

// Every period of 2027 as a column of an elevation profile that rises to
// the summit in December. Reached stages are trail red, open ones stay
// neutral (no "failed"), the running one is outlined.
export function TrailMap({ cells, cadence }: { cells: PeriodCell[]; cadence: Cadence }) {
  const reached = cells.filter((c) => c.state === "reached").length;
  const rests = cells.filter((c) => c.state === "rest").length;
  const counted = cells.length - rests;
  const metres = altitude(cells);
  const last = cells.length - 1;
  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-baseline justify-between gap-2 text-sm">
        <span>
          <span className="font-title text-2xl text-summit">{formatMeters(metres)}</span>
          <span className="text-muted-foreground"> von {formatMeters(SUMMIT_M)}</span>
        </span>
        <span className="label-caps text-ink/70">Gipfel 2027</span>
      </p>
      <ul
        aria-label={`Weg zum Gipfel: ${reached} von ${counted} ${cadence === "weekly" ? "Wochen" : "Monaten"} 2027 geschafft${rests > 0 ? `, ${rests} Rast` : ""}, ${formatMeters(metres)} von ${formatMeters(SUMMIT_M)}`}
        className={cn("flex h-20 items-end", cadence === "weekly" ? "gap-px" : "gap-1")}
      >
        {cells.map((cell, i) => (
          <li
            key={cell.start}
            title={`${periodTitle(cell.start, cadence)}: ${STATE_TEXT[cell.state]}${cell.restart ? " · Neustart 🌱" : ""}`}
            className="relative flex h-full flex-1 flex-col justify-end"
            style={{ ["--h" as string]: `${22 + 78 * (last > 0 ? i / last : 1) ** 0.85}%` }}
          >
            <span className="sr-only">
              {periodTitle(cell.start, cadence)}: {STATE_TEXT[cell.state]}
              {cell.restart && ", Neustart"}
            </span>
            {i === last && (
              <svg aria-hidden viewBox="0 0 10 14" className="absolute -top-1 left-1/2 h-3.5 w-2.5 -translate-x-1/4">
                <line x1="1" y1="0" x2="1" y2="14" stroke="currentColor" strokeWidth="1.2" className="text-ink/70" />
                <path d="M1.5 0.5 L9 3 L1.5 5.5 Z" className={cell.state === "reached" ? "fill-summit" : "fill-ink/35"} />
              </svg>
            )}
            <span
              className={cn(
                "block h-(--h) w-full rounded-t-[3px] transition-colors",
                cell.state === "reached" && "bar-trail",
                cell.state === "current" && "border-2 border-b-0 border-summit/70 bg-summit/10",
                cell.state === "open" && "bg-ink/20",
                cell.state === "pause" &&
                  "bg-[repeating-linear-gradient(135deg,rgb(27_42_51/0.16)_0_2px,transparent_2px_5px)]",
                cell.state === "future" && "bg-ink/[0.08]",
                cell.state === "rest" && "bg-sky/45",
                cell.state === "inactive" && "bg-ink/[0.04]",
              )}
            />
            {cell.state === "rest" && cells[i - 1]?.state !== "rest" && <RestHut />}
            {cell.restart && <span aria-hidden className="absolute -bottom-1.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-pine" />}
          </li>
        ))}
      </ul>
      {cadence === "monthly" ? (
        <div aria-hidden className="grid grid-cols-12 gap-1 text-center font-mono text-[0.6rem] text-ink/70">
          {MONTH_INITIALS.map((m, i) => (
            <span key={i}>{m}</span>
          ))}
        </div>
      ) : (
        <div aria-hidden className="flex justify-between font-mono text-[0.6rem] text-ink/70">
          <span>Jan</span>
          <span>Jun</span>
          <span>Dez</span>
        </div>
      )}
    </div>
  );
}

// A small mountain hut above the first period of a rest.
function RestHut() {
  return (
    <svg aria-hidden viewBox="0 0 12 11" className="absolute bottom-[calc(var(--h)+2px)] left-1/2 h-2.5 w-3 -translate-x-1/2 text-pine">
      <path d="M1 5.5 L6 1 L11 5.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M2.5 5 V10 H9.5 V5" fill="currentColor" opacity="0.85" />
      <rect x="5" y="7" width="2" height="3" className="fill-snow" />
    </svg>
  );
}
