import Link from "next/link";
import { Pencil } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

// Separate from the card's check-in button (no nested interactive elements).
export function EditLink({ id, title }: { id: string; title: string }) {
  return (
    <Link
      href={`/vorsaetze/${id}`}
      aria-label={`«${title}» bearbeiten`}
      className={buttonVariants({
        variant: "ghost",
        className: "absolute top-2 right-2 size-11 text-muted-foreground",
      })}
    >
      <Pencil className="size-4" aria-hidden />
    </Link>
  );
}
