import Link from "next/link";
import { Pencil, Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { describeStep } from "@/lib/resolutions/describe";
import type { Resolution } from "@/lib/resolutions/types";

import { CategoryIcon } from "./category-icon";

export function ResolutionList({
  resolutions,
  remainingMonths,
}: {
  resolutions: Resolution[];
  remainingMonths: number;
}) {
  if (resolutions.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-xl border bg-background p-5">
        <p className="text-lg font-medium">Noch kein Vorsatz für 2027?</p>
        <p className="text-muted-foreground">
          In unter zwei Minuten legst du deinen ersten an – mit einer Vorlage geht&apos;s am schnellsten.
        </p>
        <Link href="/mein-2027" className={buttonVariants({ className: "h-12 w-full text-base" })}>
          Mein 2027 starten
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-2">
        {resolutions.map((resolution) => (
          <li key={resolution.id} className="flex items-center gap-3 rounded-xl border bg-background p-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
              <CategoryIcon category={resolution.category} className="size-5" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-medium break-words">{resolution.title}</span>
              <span className="text-sm text-muted-foreground">{describeStep(resolution, remainingMonths)}</span>
            </span>
            <Link
              href={`/vorsaetze/${resolution.id}`}
              aria-label={`«${resolution.title}» bearbeiten`}
              className={buttonVariants({ variant: "ghost", className: "size-11 shrink-0" })}
            >
              <Pencil className="size-5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/mein-2027"
        className={buttonVariants({ variant: "outline", className: "h-12 text-base" })}
      >
        <Plus aria-hidden />
        Neuer Vorsatz
      </Link>
    </div>
  );
}
