import { SUMMIT_M } from "@/lib/checkins/altitude";
import { formatMeters } from "@/lib/format";
import { cn } from "@/lib/utils";

import { RoutePanorama } from "./route-panorama";

// Your altitude on the way to the summit of 2027, as text and panorama.
// Before New Year everyone waits at base camp.
export function ExpeditionCard({
  altitude,
  beforeStart,
  className,
}: {
  altitude: number;
  beforeStart: boolean;
  className?: string;
}) {
  const left = Math.max(0, SUMMIT_M - altitude);
  const percent = Math.round((Math.min(altitude, SUMMIT_M) / SUMMIT_M) * 100);
  return (
    <section aria-label="Expedition 2027" className={cn("panel overflow-hidden rounded-3xl", className)}>
      <div className="flex items-end justify-between gap-3 px-5 pt-4 pb-3">
        <div className="flex flex-col gap-0.5">
          <span className="label-caps text-summit">Expedition 2027</span>
          <span className="font-title text-4xl leading-none">
            {beforeStart ? "Basislager" : formatMeters(altitude)}
          </span>
        </div>
        <p className="pb-0.5 text-right text-sm text-muted-foreground">
          {beforeStart ? (
            <>
              Start am 01.01.2027
              <br />
              Gipfel: {formatMeters(SUMMIT_M)}
            </>
          ) : left === 0 ? (
            "Gipfel erreicht! 🏔️"
          ) : (
            <>
              noch <span className="font-semibold text-ink">{formatMeters(left)}</span>
              <br />
              bis zum Gipfel · {percent} %
            </>
          )}
        </p>
      </div>
      <RoutePanorama altitude={beforeStart ? 0 : altitude} />
    </section>
  );
}
