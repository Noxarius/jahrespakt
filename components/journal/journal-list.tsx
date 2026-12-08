"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Pencil, Trash2 } from "lucide-react";

import { deleteJournalEntry, saveJournalEntry } from "@/app/(app)/actions/journal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { JournalEntry } from "@/lib/journal/queries";
import { periodTitle } from "@/lib/periods";
import type { Cadence } from "@/lib/resolutions/types";
import { MAX_JOURNAL_LENGTH } from "@/lib/validation/journal";

// The Gipfelbuch of one resolution, oldest line first. Each line can be
// changed or deleted. Always private.
export function JournalList({
  resolutionId,
  cadence,
  entries,
}: {
  resolutionId: string;
  cadence: Cadence;
  entries: JournalEntry[];
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function run(task: () => Promise<{ status: string; message?: string }>) {
    setError("");
    startTransition(async () => {
      const result = await task();
      if (result.status === "ok") {
        setEditing(null);
        router.refresh();
      } else {
        setError(result.message ?? "Das hat nicht geklappt.");
      }
    });
  }

  return (
    <section aria-labelledby="journal-heading" className="panel flex flex-col gap-3 rounded-3xl p-5">
      <h2 id="journal-heading" className="flex items-center gap-2 font-title text-2xl">
        <BookOpen className="size-5 text-summit" aria-hidden />
        Gipfelbuch
      </h2>
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Noch keine Zeile. Wenn du eine {cadence === "weekly" ? "Woche" : "Periode"} schaffst, kannst du hier
          festhalten, wie&apos;s war – nur für dich.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-1 border-l-2 border-summit/40 pl-3">
              <span className="label-caps text-ink/70">{periodTitle(entry.period_start, cadence)}</span>
              {editing === entry.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    run(() => saveJournalEntry(resolutionId, entry.period_start, text));
                  }}
                  className="flex flex-col gap-2"
                >
                  <label htmlFor={`journal-${entry.id}`} className="sr-only">
                    Eintrag bearbeiten
                  </label>
                  <Input
                    id={`journal-${entry.id}`}
                    autoFocus
                    value={text}
                    maxLength={MAX_JOURNAL_LENGTH}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => e.key === "Escape" && setEditing(null)}
                    className="h-11 bg-white px-3 text-base md:text-base"
                  />
                  <div className="flex gap-2">
                    <Button type="submit" disabled={pending} className="h-11">
                      Speichern
                    </Button>
                    <Button type="button" variant="ghost" className="h-11" onClick={() => setEditing(null)}>
                      Abbrechen
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex items-start gap-1">
                  <p className="flex-1 pt-2.5 text-sm text-ink">{entry.text}</p>
                  <Button
                    type="button"
                    variant="ghost"
                    aria-label={`Eintrag «${entry.text}» bearbeiten`}
                    className="size-11 rounded-full text-ink/70"
                    onClick={() => {
                      setEditing(entry.id);
                      setText(entry.text);
                    }}
                  >
                    <Pencil className="size-4" aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={pending}
                    aria-label={`Eintrag «${entry.text}» löschen`}
                    className="size-11 rounded-full text-ink/70 hover:text-destructive"
                    onClick={() => run(() => deleteJournalEntry(entry.id))}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
