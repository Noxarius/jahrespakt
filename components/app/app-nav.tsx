"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/heute", label: "Heute" },
  { href: "/2027", label: "2027" },
] as const;

// Rendered inside <Suspense>: the static fallback has no active link.
export function AppNav() {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} />;
}

export function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Hauptnavigation" className="flex gap-1">
      {LINKS.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "label-caps flex h-10 items-center rounded-full px-3.5 outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
              active ? "bg-amber-glow/15 text-amber-glow" : "text-cream/70 hover:text-cream",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
