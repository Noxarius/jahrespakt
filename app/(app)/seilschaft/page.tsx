import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight } from "lucide-react";

import { CardSkeleton } from "@/components/app/card-skeleton";
import { CreateRopeForm } from "@/components/ropes/create-rope-form";
import { getDisplayName, getMyRopes } from "@/lib/ropes/queries";

export const metadata: Metadata = {
  title: "Seilschaft – Jahrespakt",
};

const NOTICES: Record<string, string> = {
  verlassen: "Du hast die Seilschaft verlassen. Ab sofort seht ihr nichts mehr voneinander.",
  aufgeloest: "Die Seilschaft ist aufgelöst. Geteilte Vorsätze sind für niemanden mehr sichtbar.",
};

export default function SeilschaftPage({ searchParams }: PageProps<"/seilschaft">) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <p className="label-caps text-summit">Seilschaft</p>
        <h1 className="animate-rise font-title text-5xl">Gemeinsam am Seil</h1>
        <p className="text-muted-foreground">
          Zu zweit kommt man weiter. Ihr seht eure Höhe und nur die Vorsätze, die ihr bewusst teilt – nie Beträge,
          nie dein Warum, nie dein Gipfelbuch.
        </p>
      </div>
      <Suspense fallback={<CardSkeleton count={2} />}>
        <Ropes searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Ropes({ searchParams }: { searchParams: PageProps<"/seilschaft">["searchParams"] }) {
  const params = await searchParams;
  const notice = Object.keys(NOTICES).find((key) => params[key]);
  const [ropes, displayName] = await Promise.all([getMyRopes(), getDisplayName()]);

  return (
    <>
      {notice && (
        <p role="status" className="rounded-xl border border-summit/30 bg-summit/10 p-3 text-sm">
          {NOTICES[notice]}
        </p>
      )}
      {ropes.length > 0 && (
        <ul className="flex flex-col gap-3">
          {ropes.map((rope) => (
            <li key={rope.id}>
              <Link
                href={`/seilschaft/${rope.id}`}
                className="panel flex min-h-16 items-center justify-between gap-3 rounded-3xl p-5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="flex flex-col">
                  <span className="font-title text-2xl break-words">{rope.name}</span>
                  <span className="text-sm text-muted-foreground">{rope.isOwner ? "Du führst das Seil" : "Du bist eingebunden"}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-summit" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="panel flex flex-col gap-4 rounded-3xl p-5">
        <h2 className="font-title text-3xl">{ropes.length > 0 ? "Weitere Seilschaft gründen" : "Seilschaft gründen"}</h2>
        <p className="text-sm text-muted-foreground">
          Gratis seid ihr zu zweit am Seil. Danach lädst du deine Seilpartnerin oder deinen Seilpartner per Link ein.
        </p>
        <CreateRopeForm displayName={displayName} />
      </div>
    </>
  );
}
