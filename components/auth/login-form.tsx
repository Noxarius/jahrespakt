"use client";

import { useActionState } from "react";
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
  if (params?.get("abgemeldet")) {
    return { tone: "info" as const, text: "Du bist abgemeldet. Bis bald!" };
  }
  return null;
}

// Rendered with params={null} as the Suspense fallback.
export function LoginForm({ params }: { params: URLSearchParams | null }) {
  const [state, formAction, pending] = useActionState(sendMagicLink, initialState);

  if (state.status === "success") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-xl border bg-background p-4 text-base">
        <MailCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden />
        <div className="flex flex-col gap-1">
          <p>{state.message}</p>
          <p className="text-sm text-muted-foreground">
            Der Link ist eine Stunde gültig. Nichts angekommen? Schau im Spam-Ordner nach.
          </p>
        </div>
      </div>
    );
  }

  const hasError = state.status === "error";
  const notice = noticeFromParams(params);

  return (
    <form action={formAction} className="flex w-full flex-col gap-3" noValidate>
      {notice && !hasError && (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={
            notice.tone === "error"
              ? "rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
              : "rounded-lg border bg-muted p-3 text-sm"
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
        className="h-12 bg-background px-4 text-base md:text-base"
      />
      <Button type="submit" disabled={pending} className="h-12 px-6 text-base">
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
