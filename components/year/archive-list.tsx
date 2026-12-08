import { ArchiveRestore } from "lucide-react";

import { restoreResolution } from "@/app/(app)/actions/resolutions";
import { Button } from "@/components/ui/button";
import type { Resolution } from "@/lib/resolutions/types";

// Archived resolutions can always come back (with all their progress).
export function ArchiveList({ resolutions, atLimit }: { resolutions: Resolution[]; atLimit: boolean }) {
  if (resolutions.length === 0) return null;
  return (
    <details className="glass group rounded-3xl p-5">
      <summary className="label-caps flex cursor-pointer list-none items-center justify-between text-cream/75 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        Archiv ({resolutions.length})
        <span aria-hidden className="transition-transform group-open:rotate-180">⌄</span>
      </summary>
      <ul className="mt-4 flex flex-col gap-2">
        {resolutions.map((resolution) => (
          <li key={resolution.id} className="flex items-center gap-3 rounded-2xl border border-cream/10 px-4 py-2">
            <span className="flex-1 text-sm text-cream/80">{resolution.title}</span>
            <form action={restoreResolution}>
              <input type="hidden" name="id" value={resolution.id} />
              <Button
                type="submit"
                variant="ghost"
                disabled={atLimit}
                className="h-11 px-3 text-sm text-amber-glow hover:text-amber-glow"
              >
                <ArchiveRestore aria-hidden />
                Zurückholen
              </Button>
            </form>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">
        {atLimit
          ? "Du hast schon 3 aktive Vorsätze (Gratis-Limit). Archiviere zuerst einen anderen – Premium kommt bald."
          : "Dein Fortschritt bleibt beim Archivieren erhalten."}
      </p>
    </details>
  );
}
