import type { Metadata } from "next";
import { Suspense } from "react";

import { CardSkeleton } from "@/components/app/card-skeleton";
import { StampGrid } from "@/components/stamps/stamp-grid";
import { requireUser } from "@/lib/auth";
import { getStamps } from "@/lib/stamps/award";
import { ALL_STAMPS, HUT_STAMPS, SPECIAL_STAMPS } from "@/lib/stamps/catalog";

export const metadata: Metadata = {
  title: "Tourenbuch – Jahrespakt",
};

export default function TourenbuchPage() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <p className="label-caps text-summit">Tourenbuch</p>
        <h1 className="animate-rise font-title text-5xl">Deine Stempel</h1>
        <p className="text-muted-foreground">
          Jede Hütte am Weg und jeder gute Moment bekommt einen Stempel. Einmal verdient, bleibt er für immer.
        </p>
      </div>
      <Suspense fallback={<CardSkeleton count={2} />}>
        <Stamps />
      </Suspense>
    </section>
  );
}

async function Stamps() {
  await requireUser();
  const earned = new Map((await getStamps()).map((s) => [s.code, s.earned_at]));
  const count = ALL_STAMPS.filter((s) => earned.has(s.code)).length;
  return (
    <>
      <p className="panel self-start rounded-full px-4 py-2 text-sm">
        <span className="font-title text-2xl text-summit">{count}</span> von {ALL_STAMPS.length} Stempeln gesammelt
      </p>
      <StampGrid
        heading="Hütten am Weg"
        intro="Ein Stempel alle 169 m deiner Expeditionshöhe – wie ein Monat geschafft."
        stamps={HUT_STAMPS}
        earned={earned}
      />
      <StampGrid
        heading="Sonderstempel"
        intro="Für das, was dich dranbleiben lässt – nicht für Rekorde."
        stamps={SPECIAL_STAMPS}
        earned={earned}
      />
    </>
  );
}
