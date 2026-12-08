"use client";

import { useState, useTransition } from "react";
import { BookOpen } from "lucide-react";

import { saveJournalEntry } from "@/app/(app)/actions/journal";
import { announceStamps } from "@/lib/stamps/events";
import { MAX_JOURNAL_LENGTH } from "@/lib/validation/journal";

// "Eine Zeile ins Gipfelbuch?" – optional, one field, Enter saves,
// Escape or "Überspringen" closes. Private, never shared.
export function JournalPrompt({
  resolutionId,
  periodStart,
  onHold,
  onDone,
}: {
  resolutionId: string;
  periodStart: string;
  onHold: (held: boolean) => void;
  onDone: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          onHold(true);
        }}
        className="flex min-h-11 items-center gap-2 self-start rounded-full px-1 text-sm font-medium text-sign outline-none hover:underline focus-visible:ring-3 focus-visible:ring-sign/50"
      >
        <BookOpen className="size-4" aria-hidden />
        Eine Zeile ins Gipfelbuch?
      </button>
    );
  }

  function skip() {
    onHold(false);
    onDone();
  }

  function save() {
    if (!text.trim()) return skip();
    startTransition(async () => {
      const result = await saveJournalEntry(resolutionId, periodStart, text);
      if (result.status === "ok") {
        announceStamps();
        setMessage("✓ Im Gipfelbuch");
        setTimeout(skip, 1200);
      } else {
        setMessage(result.message);
      }
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="flex flex-col gap-2"
    >
      <label htmlFor="journal-line" className="label-caps text-snow/80">
        Gipfelbuch · nur für dich
      </label>
      <div className="flex gap-2">
        <input
          id="journal-line"
          autoFocus
          value={text}
          maxLength={MAX_JOURNAL_LENGTH}
          disabled={pending}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") skip();
          }}
          placeholder="Wie war's da oben?"
          className="h-11 min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-3 text-base text-snow outline-none placeholder:text-snow/50 focus-visible:ring-3 focus-visible:ring-sign/50"
        />
        <button
          type="button"
          onClick={skip}
          className="h-11 shrink-0 rounded-xl px-3 text-sm text-snow/80 outline-none hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-sign/50"
        >
          Überspringen
        </button>
      </div>
      {message && <p className="text-sm text-sign">{message}</p>}
    </form>
  );
}
