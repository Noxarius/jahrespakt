import type { Metadata } from "next";
import { Suspense } from "react";

import { ResolutionList } from "@/components/resolutions/resolution-list";
import { getActiveResolutions } from "@/lib/resolutions/queries";
import { remainingMonths2027 } from "@/lib/resolutions/savings";

export const metadata: Metadata = {
  title: "Heute – Jahrespakt",
};

export default function HeutePage() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Heute</h1>
      <Suspense fallback={<p className="text-muted-foreground">Einen Moment …</p>}>
        <Resolutions />
      </Suspense>
    </section>
  );
}

async function Resolutions() {
  const resolutions = await getActiveResolutions();
  return <ResolutionList resolutions={resolutions} remainingMonths={remainingMonths2027()} />;
}
