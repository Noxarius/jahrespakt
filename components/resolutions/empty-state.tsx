import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export function EmptyState() {
  return (
    <div className="panel animate-rise flex flex-col items-start gap-4 rounded-3xl p-6">
      <p className="font-title text-3xl">Noch kein Vorsatz für 2027?</p>
      <p className="text-muted-foreground">
        In unter zwei Minuten legst du deinen ersten an – mit einer Vorlage geht&apos;s am schnellsten.
      </p>
      <Link href="/mein-2027" className={buttonVariants({ className: "animate-glow h-12 w-full text-base font-semibold" })}>
        Mein 2027 starten
      </Link>
    </div>
  );
}
