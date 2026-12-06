import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

// Separate from the card's check-in button (no nested interactive elements).
export function DetailLink({ id, title }: { id: string; title: string }) {
  return (
    <Link
      href={`/vorsaetze/${id}`}
      aria-label={`Verlauf und Details zu «${title}»`}
      className={buttonVariants({
        variant: "ghost",
        className: "absolute top-2 right-2 size-11 rounded-full text-cream/60 hover:text-amber-glow",
      })}
    >
      <ChevronRight className="size-5" aria-hidden />
    </Link>
  );
}
