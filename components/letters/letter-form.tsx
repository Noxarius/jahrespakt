"use client";

import { useActionState, useState } from "react";
import { Lock } from "lucide-react";

import { sealLetter } from "@/app/(app)/actions/letters";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MAX_LETTER_LENGTH } from "@/lib/letters/constants";
import { announceStamps } from "@/lib/stamps/events";
import type { LetterState } from "@/lib/validation/letter";

const initialState: LetterState = { status: "idle", message: "" };

// Written once, then sealed until 31.12.2027.
export function LetterForm() {
  const [state, formAction, pending] = useActionState(async (prev: LetterState, formData: FormData) => {
    const result = await sealLetter(prev, formData);
    if (result.status === "idle") announceStamps();
    return result;
  }, initialState);
  const [body, setBody] = useState("");
  const left = MAX_LETTER_LENGTH - body.length;

  return (
    <form action={formAction} className="flex flex-col gap-3" noValidate>
      <Label htmlFor="letter-body" className="sr-only">
        Dein Brief
      </Label>
      <textarea
        id="letter-body"
        name="body"
        rows={7}
        value={body}
        maxLength={MAX_LETTER_LENGTH}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Liebes Dezember-Ich, heute nehme ich mir vor …"
        aria-describedby="letter-hint letter-count"
        aria-invalid={state.status === "error" || undefined}
        className="w-full resize-y rounded-2xl border border-input bg-white px-4 py-3 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <p id="letter-count" className="self-end text-xs text-muted-foreground">
        noch {left.toLocaleString("de-CH").replace("’", "'")} Zeichen
      </p>
      <p id="letter-hint" className="text-sm text-muted-foreground">
        Nach dem Versiegeln kannst du ihn nicht mehr ändern oder lesen – bis zum 31.12.2027.
      </p>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <Button type="submit" disabled={pending || body.trim().length === 0} className="h-12 text-base font-semibold">
        <Lock aria-hidden />
        {pending ? "Wird versiegelt …" : "Brief versiegeln"}
      </Button>
    </form>
  );
}
