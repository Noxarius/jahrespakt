import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm, LoginFormWithParams } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Anmelden – Jahrespakt",
  robots: { index: false },
};

const STEPS = [
  { title: "E-Mail eingeben", text: "Kein Passwort, das du dir merken musst." },
  { title: "Link in der Mail antippen", text: "Er kommt von hallo@jahrespakt.ch und gilt eine Stunde." },
  { title: "Los geht's", text: "Du landest direkt bei deinen Vorsätzen – auf jedem Gerät." },
];

export default function LoginPage() {
  return (
    <section className="px-5 pt-10 pb-16 sm:pt-20">
      <div className="mx-auto flex max-w-md flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="animate-rise font-title text-5xl">Anmelden</h1>
          <p className="text-muted-foreground">
            Gib deine E-Mail-Adresse ein. Neu hier? Dann legen wir dein Konto
            gleich mit an.
          </p>
        </div>
        <div className="glass rounded-3xl p-5 sm:p-6">
          <Suspense fallback={<LoginForm params={null} />}>
            <LoginFormWithParams />
          </Suspense>
        </div>
        <ol className="flex flex-col gap-4" aria-label="So funktioniert der Login">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-amber-glow/40 font-mono text-sm text-amber-glow">
                {i + 1}
              </span>
              <span className="flex flex-col">
                <span className="font-title text-xl">{step.title}</span>
                <span className="text-sm text-muted-foreground">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
