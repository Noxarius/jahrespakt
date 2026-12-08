"use client";

import { useState, useTransition } from "react";
import { HandHeart } from "lucide-react";

import { sendNudge } from "@/app/(app)/actions/nudges";
import { Button } from "@/components/ui/button";
import { NUDGE_CODES, NUDGE_MESSAGES, type NudgeCode } from "@/lib/ropes/nudges";
import { cn } from "@/lib/utils";

// "Zupf am Seil": tap → choose one of the fixed sentences → send.
export function NudgePicker({
  ropeId,
  toUser,
  name,
  sentToday,
}: {
  ropeId: string;
  toUser: string;
  name: string;
  sentToday: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState<NudgeCode | null>(null);
  const [sent, setSent] = useState(sentToday);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  if (sent) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {message || `Du hast ${name} heute schon am Seil gezupft.`}
      </p>
    );
  }

  if (!open) {
    return (
      <Button type="button" variant="outline" onClick={() => setOpen(true)} className="h-11 self-start rounded-full px-4">
        <HandHeart aria-hidden />
        Zupf am Seil
      </Button>
    );
  }

  function send() {
    if (!code) return;
    setMessage("");
    startTransition(async () => {
      const result = await sendNudge({ ropeId, toUser, code });
      if (result.ok) {
        setMessage(`Gezupft! ${name} sieht es beim nächsten Öffnen.`);
        setSent(true);
      } else {
        setMessage(result.message);
      }
    });
  }

  return (
    <fieldset className="flex flex-col gap-2 rounded-2xl border border-ink/10 bg-white/60 p-3">
      <legend className="px-1 text-sm font-medium">Was möchtest du {name} sagen?</legend>
      {NUDGE_CODES.map((c) => (
        <label
          key={c}
          className={cn(
            "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            code === c ? "border-summit bg-summit/10" : "border-ink/15 hover:border-ink/30",
          )}
        >
          <input
            type="radio"
            name={`nudge-${ropeId}-${toUser}`}
            value={c}
            checked={code === c}
            onChange={() => setCode(c)}
            className="accent-summit"
          />
          {NUDGE_MESSAGES[c]}
        </label>
      ))}
      {message && (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={send} disabled={!code || pending} className="h-11 px-4 font-semibold">
          {pending ? "Wird gesendet …" : "Senden"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="h-11 px-4">
          Abbrechen
        </Button>
      </div>
    </fieldset>
  );
}
