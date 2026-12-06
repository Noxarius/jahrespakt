import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm, LoginFormWithParams } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Anmelden – Jahrespakt",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <section className="px-5 pt-10 pb-16 sm:pt-20">
      <div className="mx-auto flex max-w-md flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Anmelden</h1>
          <p className="text-muted-foreground">
            Gib deine E-Mail-Adresse ein. Neu hier? Dann legen wir dein Konto
            gleich mit an.
          </p>
        </div>
        <Suspense fallback={<LoginForm params={null} />}>
          <LoginFormWithParams />
        </Suspense>
      </div>
    </section>
  );
}
