"use client";

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";

import { sendMagicLink } from "@/app/(marketing)/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LoginState } from "@/lib/validation/auth";

const initialState: LoginState = { status: "idle", message: "" };

function noticeFromParams(params: URLSearchParams | null) {
  if (params?.get("fehler") === "link") {
    return {
      tone: "error" as const,
      text: "Dieser Login-Link ist abgelaufen oder wurde schon benutzt. Fordere einfach einen neuen an.",
    };
  }
  if (params?.get("einladung")) {
    return {
      tone: "info" as const,
      text: "Du wurdest in eine Seilschaft eingeladen. Melde dich an – danach geht's direkt weiter zur Einladung.",
    };
  }
  if (params?.get("geloescht")) {
    return { tone: "info" as const, text: "Dein Konto und alle deine Daten sind gelöscht. Mach's gut!" };
  }
  if (params?.get("abgemeldet")) {
    return { tone: "info" as const, text: "Du bist abgemeldet. Bis bald!" };
  }
  return null;
}

// Rendered with params={null} as the Suspense fallback.
export function LoginForm({ params }: { params: URLSearchParams | null }) {
  const [state, formAction, pending] = useActionState(sendMagicLink, initialState);
  // Lets the user go back to the form (e.g. after a typo in the address).
  const [dismissed, setDismissed] = useState<LoginState | null>(null);

  if (state.status === "success" && state !== dismissed) {
    return (
      <div role="status" className="panel flex items-start gap-3 rounded-2xl p-4 text-base">
        <MailCheck className="mt-0.5 size-5 shrink-0 text-summit" aria-hidden />
        <div className="flex flex-col gap-1">
          <p>{state.message}</p>
          <p className="text-sm text-muted-foreground">
            Der Link ist eine Stunde gültig. Nichts angekommen? Schau im Spam-Ordner nach.
          </p>
          <button
            type="button"
            onClick={() => setDismissed(state)}
            className="mt-1 self-start text-sm text-summit underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            Andere Adresse verwenden
          </button>
        </div>
      </div>
    );
  }

  const hasError = state.status === "error" && state !== dismissed;
  const notice = noticeFromParams(params);

  return (
    <form action={formAction} className="flex w-full flex-col gap-3" noValidate>
      {notice && !hasError && (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={
            notice.tone === "error"
              ? "rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
              : "rounded-xl border border-summit/30 bg-summit/10 p-3 text-sm"
          }
        >
          {notice.text}
        </p>
      )}
      <Label htmlFor="login-email">Deine E-Mail-Adresse</Label>
      <Input
        id="login-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="du@beispiel.ch"
        required
        aria-invalid={hasError || undefined}
        aria-describedby="login-message"
        className="h-12 bg-white px-4 text-base md:text-base"
      />
      <Button type="submit" disabled={pending} className="h-12 px-6 text-base font-semibold shadow-[0_8px_20px_-8px_rgb(185_58_30/0.6)]">
        {pending ? "Link wird gesendet …" : "Login-Link senden"}
      </Button>
      <p
        id="login-message"
        aria-live="polite"
        className={hasError ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
      >
        {hasError
          ? state.message
          : "Kein Passwort nötig: Wir schicken dir einen Link, mit dem du dich anmeldest."}
      </p>
    </form>
  );
}

export function LoginFormWithParams() {
  const params = useSearchParams();
  return <LoginForm params={params} />;
}
