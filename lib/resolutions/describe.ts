import { formatChf } from "@/lib/format";

import { monthlySavingsAmount } from "./savings";
import type { Resolution } from "./types";

// Short description of the step, e.g. "3× pro Woche" or "CHF 416.67 pro Monat".
export function describeStep(
  resolution: Pick<Resolution, "kind" | "cadence" | "target_per_period" | "savings_target_chf">,
  remainingMonths: number,
) {
  if (resolution.kind === "savings" && resolution.savings_target_chf) {
    const goal = Number(resolution.savings_target_chf);
    return `${formatChf(monthlySavingsAmount(goal, remainingMonths))} pro Monat · Ziel ${formatChf(goal)}`;
  }
  const per = resolution.cadence === "weekly" ? "pro Woche" : "pro Monat";
  return `${resolution.target_per_period ?? 1}× ${per}`;
}
