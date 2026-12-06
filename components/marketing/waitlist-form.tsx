"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";

import { joinWaitlist } from "@/app/(marketing)/actions/waitlist";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { WaitlistState } from "@/lib/validation/waitlist";

const initialState: WaitlistState = { status: "idle", message: "" };

export function WaitlistForm() {
  const [state, formAction, pending] = useActionState(joinWaitlist, initialState);

  if (state.status === "success") {
    return (
      <p
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-amber-glow/40 bg-amber-glow/10 p-4 text-left text-base"
      >
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-amber-glow" aria-hidden />
        <span>{state.message}</span>
      </p>
    );
  }

  const hasError = state.status === "error";

  return (
    <form action={formAction} className="flex w-full flex-col gap-3 text-left" noValidate>
      <Label htmlFor="waitlist-email">Deine E-Mail-Adresse</Label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id="waitlist-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="du@beispiel.ch"
          required
          aria-invalid={hasError || undefined}
          aria-describedby="waitlist-message"
          className="h-12 bg-night/60 px-4 text-base md:text-base"
        />
        {/* Honeypot against bots, hidden from people and screen readers */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="waitlist-company">Firma</label>
          <input id="waitlist-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <Button type="submit" disabled={pending} className="h-12 px-6 text-base font-semibold shadow-[0_0_24px_rgb(255_181_71/0.35)]">
          {pending ? "Wird eingetragen …" : "Auf die Warteliste"}
        </Button>
      </div>
      <p
        id="waitlist-message"
        aria-live="polite"
        className={hasError ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
      >
        {hasError
          ? state.message
          : "Gratis. Wir schreiben dir nur zum Start – kein Spam, versprochen."}
      </p>
    </form>
  );
}
