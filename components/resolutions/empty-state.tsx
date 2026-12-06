import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export function EmptyState() {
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
