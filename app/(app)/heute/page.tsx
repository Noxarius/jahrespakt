import type { Metadata } from "next";
import { Suspense } from "react";

import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Heute – Jahrespakt",
};

export default function HeutePage() {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-3xl font-bold tracking-tight">Heute</h1>
      <Suspense fallback={<p className="text-muted-foreground">Einen Moment …</p>}>
        <SignedInAs />
      </Suspense>
    </section>
  );
}

async function SignedInAs() {
  const user = await requireUser();
  return (
    <p className="text-muted-foreground">
      Du bist angemeldet{user.email ? ` als ${user.email}` : ""}. Hier
      erscheinen bald deine Vorsätze.
    </p>
  );
}
