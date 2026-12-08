import type { Cadence, Resolution } from "@/lib/resolutions/types";

import { periodCells, savingsYearStats, type CheckinRow } from "./progress";
import type { RestartRow } from "./restarts";

// 2027 is the summit: 2'027 m. Your altitude is the average way up of all
// active resolutions – reached periods of 2027 for habits, the share saved
// for savings goals. A missed period never takes metres away.
export const SUMMIT_M = 2027;

export function resolutionShare(
  resolution: Resolution,
  checkins: CheckinRow[],
  today: string,
  restarts: RestartRow[] = [],
) {
  if (resolution.kind === "savings") {
    const { saved, goal } = savingsYearStats(resolution, checkins);
    return goal > 0 ? Math.min(1, saved / goal) : 0;
  }
  const cells = periodCells(resolution, checkins, today, restarts);
  return cells.length > 0 ? cells.filter((c) => c.state === "reached").length / cells.length : 0;
}

export function overallAltitude(
  resolutions: Resolution[],
  checkins: CheckinRow[],
  today: string,
  restarts: RestartRow[] = [],
) {
  if (resolutions.length === 0) return 0;
  const sum = resolutions.reduce((n, r) => n + resolutionShare(r, checkins, today, restarts), 0);
  return Math.round((sum / resolutions.length) * SUMMIT_M);
}

// Metres one reached period adds to that resolution's climb (+39 m a week).
export function stageGain(cadence: Cadence) {
  return Math.round(SUMMIT_M / (cadence === "weekly" ? 52 : 12));
}
