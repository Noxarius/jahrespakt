import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Archive } from "lucide-react";

import { archiveResolution } from "@/app/(app)/actions/resolutions";
import { EditResolutionForm } from "@/components/resolutions/edit-resolution-form";
import { Button } from "@/components/ui/button";
import { getResolution } from "@/lib/resolutions/queries";
import { remainingMonths2027 } from "@/lib/resolutions/savings";

export const metadata: Metadata = {
  title: "Vorsatz bearbeiten – Jahrespakt",
};

export default function EditResolutionPage({ params }: PageProps<"/vorsaetze/[id]">) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Vorsatz bearbeiten</h1>
      <Suspense fallback={<p className="text-muted-foreground">Einen Moment …</p>}>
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
      <EditResolutionForm resolution={resolution} remainingMonths={remainingMonths2027()} />
      <form action={archiveResolution} className="flex flex-col gap-2 border-t pt-6">
        <input type="hidden" name="id" value={resolution.id} />
        <p className="text-sm text-muted-foreground">
          Passt gerade nicht? Archivieren blendet den Vorsatz aus – dein Fortschritt bleibt
          gespeichert.
        </p>
        <Button type="submit" variant="destructive" className="h-12 text-base">
          <Archive aria-hidden />
          Vorsatz archivieren
        </Button>
      </form>
    </>
  );
}
