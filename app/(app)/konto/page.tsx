import type { Metadata } from "next";
import { Suspense } from "react";
import { Download, LogOut } from "lucide-react";

import { signOut } from "@/app/(app)/actions/auth";
import { DeleteAccountForm } from "@/components/account/delete-account-form";
import { CardSkeleton } from "@/components/app/card-skeleton";
import { Button, buttonVariants } from "@/components/ui/button";
import { RestPanel } from "@/components/rest/rest-panel";
import { requireUser } from "@/lib/auth";
import { getRestPeriods } from "@/lib/checkins/queries";
import { todayZurich } from "@/lib/periods";

export const metadata: Metadata = {
  title: "Konto – Jahrespakt",
};

export default function AccountPage() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <p className="label-caps text-summit">Einstellungen</p>
        <h1 className="animate-rise font-title text-5xl">Dein Konto</h1>
      </div>
      <Suspense fallback={<CardSkeleton count={2} />}>
        <Account />
      </Suspense>
    </section>
  );
}

async function Account() {
  const user = await requireUser();
  const restPeriods = await getRestPeriods();
  return (
    <>
      <div className="panel flex flex-col gap-3 rounded-3xl p-5">
        <span className="label-caps text-ink/70">Angemeldet als</span>
        <span className="text-lg break-all">{user.email}</span>
        <form action={signOut}>
          <Button type="submit" variant="outline" className="h-11 rounded-full px-4">
            <LogOut aria-hidden />
            Abmelden
          </Button>
        </form>
      </div>

      <RestPanel periods={restPeriods} today={todayZurich()} />

      <div className="panel flex flex-col gap-3 rounded-3xl p-5">
        <h2 className="font-title text-2xl">Meine Daten exportieren</h2>
        <p className="text-sm text-muted-foreground">
          Alles, was wir über dich speichern – Profil, Vorsätze, Check-ins, Neustarts, Rasttage, Stempel, Gipfelbuch, dein Brief, Seilschaften und Zupfer – als JSON-Datei.
        </p>
        {/* A plain link: the route handler answers with a file download. */}
        <a
          href="/konto/export"
          download
          className={buttonVariants({ variant: "outline", className: "h-11 self-start rounded-full px-4" })}
        >
          <Download aria-hidden />
          Daten herunterladen
        </a>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-destructive/40 bg-destructive/5 p-5">
        <h2 className="font-title text-2xl">Konto löschen</h2>
        <DeleteAccountForm />
      </div>
    </>
  );
}
