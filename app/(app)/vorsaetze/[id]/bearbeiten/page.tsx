import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Archive } from "lucide-react";

import { archiveResolution } from "@/app/(app)/actions/resolutions";
import { CardSkeleton } from "@/components/app/card-skeleton";
import { EditResolutionForm } from "@/components/resolutions/edit-resolution-form";
import { Button } from "@/components/ui/button";
import { todayZurich } from "@/lib/periods";
import { getResolution } from "@/lib/resolutions/queries";
import { remainingMonths2027 } from "@/lib/resolutions/savings";

export const metadata: Metadata = {
  title: "Vorsatz bearbeiten – Jahrespakt",
};

export default function EditResolutionPage({ params }: PageProps<"/vorsaetze/[id]/bearbeiten">) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="animate-rise font-title text-5xl">Bearbeiten</h1>
      <Suspense fallback={<CardSkeleton count={1} />}>
        <EditResolution params={params} />
      </Suspense>
    </section>
  );
}

async function EditResolution({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const resolution = await getResolution(id);
  if (!resolution || resolution.status !== "active") notFound();

  return (
    <>
      <EditResolutionForm resolution={resolution} remainingMonths={remainingMonths2027()} today={todayZurich()} />
      <form action={archiveResolution} className="flex flex-col gap-2 border-t pt-6">
        <input type="hidden" name="id" value={resolution.id} />
        <p className="text-sm text-muted-foreground">
          Passt gerade nicht? Archivieren blendet den Vorsatz aus – dein Fortschritt bleibt
          gespeichert, und du kannst ihn in der Jahresübersicht jederzeit zurückholen.
        </p>
        <Button type="submit" variant="destructive" className="h-12 text-base">
          <Archive aria-hidden />
          Vorsatz archivieren
        </Button>
      </form>
    </>
  );
}
