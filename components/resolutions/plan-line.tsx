import { CalendarClock } from "lucide-react";

// The if-then plan, small on the card: when the step happens.
export function PlanLine({ plan }: { plan: string }) {
  return (
    <span className="flex items-center gap-1.5 text-sm text-ink/80">
      <CalendarClock className="size-3.5 shrink-0 text-summit" aria-hidden />
      <span className="sr-only">Dein Plan: </span>
      {plan}
    </span>
  );
}
