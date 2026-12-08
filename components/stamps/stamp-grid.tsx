import { formatDateCh, todayZurich } from "@/lib/periods";
import type { Stamp } from "@/lib/stamps/catalog";
import { cn } from "@/lib/utils";

import { StampBadge } from "./stamp-badge";

// Earned stamps in colour with their date, open ones as grey outlines
// with a hint how to get them.
export function StampGrid({
  heading,
  intro,
  stamps,
  earned,
}: {
  heading: string;
  intro: string;
  stamps: Stamp[];
  earned: Map<string, string>;
}) {
  const id = `stamps-${heading.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id={id} className="font-title text-3xl">
          {heading}
        </h2>
        <p className="text-sm text-muted-foreground">{intro}</p>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stamps.map((stamp) => {
          const at = earned.get(stamp.code);
          return (
            <li
              key={stamp.code}
              className={cn(
                "flex flex-col items-center gap-2 rounded-3xl p-4 text-center",
                at ? "panel" : "border border-dashed border-ink/20 bg-white/40",
              )}
            >
              <StampBadge stamp={stamp} earned={Boolean(at)} className={cn("size-20", at && "-rotate-4")} />
              <span className={cn("font-title text-xl leading-tight", !at && "text-ink/70")}>{stamp.title}</span>
              {at ? (
                <span className="label-caps text-summit">
                  <span className="sr-only">Verdient am </span>
                  {formatDateCh(todayZurich(new Date(at)))}
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">
                  <span className="sr-only">Noch offen: </span>
                  {stamp.hint}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
