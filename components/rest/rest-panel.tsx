import { Trash2 } from "lucide-react";

import { deleteRestPeriod } from "@/app/(app)/actions/rest-periods";
import { Button } from "@/components/ui/button";
import { REST_REASON_LABELS, type RestReason } from "@/lib/checkins/rest";
import type { RestPeriod } from "@/lib/checkins/queries";
import { formatDateCh } from "@/lib/periods";

import { RestForm } from "./rest-form";

// "Rasttage": holidays, illness, a break. Weeks or months that lie
// completely in rest days count neither as reached nor as a pause.
export function RestPanel({ periods, today }: { periods: RestPeriod[]; today: string }) {
  const upcoming = periods.filter((p) => p.ends_on >= today);
  const past = periods.filter((p) => p.ends_on < today);
  return (
    <section aria-labelledby="rest-heading" className="panel flex flex-col gap-4 rounded-3xl p-5">
      <div className="flex flex-col gap-1">
        <h2 id="rest-heading" className="font-title text-2xl">
          Rasttage
        </h2>
        <p className="text-sm text-muted-foreground">
          Ferien, krank oder einfach eine Pause? Wochen und Monate, die ganz in deinen Rasttagen liegen, zählen
          weder als geschafft noch als Pause – und kosten keine Höhenmeter.
        </p>
      </div>
      {periods.length > 0 && (
        <ul className="flex flex-col gap-2">
          {[...upcoming, ...past].map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 rounded-2xl bg-sky/25 px-4 py-2">
              <span className="text-sm">
                <span className="font-medium">
                  {formatDateCh(p.starts_on)} – {formatDateCh(p.ends_on)}
                </span>
                <span className="text-muted-foreground"> · {REST_REASON_LABELS[p.reason as RestReason] ?? "Anderes"}</span>
              </span>
              <form action={deleteRestPeriod}>
                <input type="hidden" name="id" value={p.id} />
                <Button
                  type="submit"
                  variant="ghost"
                  aria-label={`Rasttage ${formatDateCh(p.starts_on)} bis ${formatDateCh(p.ends_on)} entfernen`}
                  className="size-11 rounded-full text-ink/70 hover:text-destructive"
                >
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </form>
            </li>
          ))}
        </ul>
      )}
      <RestForm today={today} />
    </section>
  );
}
