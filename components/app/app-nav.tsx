"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Sun, Telescope, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

const LINKS: NavItem[] = [
  { href: "/heute", label: "Heute", icon: Sun },
  { href: "/2027", label: "2027", icon: Telescope },
];

const NEW: NavItem = { href: "/mein-2027", label: "Neu", icon: Plus };

function isActive(pathname: string | null, href: string) {
  return pathname === href;
}

// Rendered inside <Suspense>: the static fallback has no active link.
export function AppNav() {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} />;
}

export function BottomNav() {
  const pathname = usePathname();
  return <BottomNavLinks pathname={pathname} />;
}

// Header navigation from the sm breakpoint upwards.
export function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Hauptnavigation" className="hidden gap-1 sm:flex">
      {[...LINKS, NEW].map((link) => {
        const active = isActive(pathname, link.href);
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

// Thumb-friendly tab bar on phones.
export function BottomNavLinks({ pathname }: { pathname: string | null }) {
  const item = (link: NavItem, accent = false) => {
    const active = isActive(pathname, link.href);
    const Icon = link.icon;
    return (
      <Link
        key={link.href}
        href={link.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
          active ? "text-amber-glow" : "text-cream/65 hover:text-cream",
        )}
      >
        <span
          className={cn(
            "flex items-center justify-center rounded-full transition-all",
            accent ? "size-9 bg-amber-glow text-night shadow-[0_0_18px_rgb(255_181_71/0.45)]" : "size-7",
            active && !accent && "drop-shadow-[0_0_8px_rgb(255_181_71/0.7)]",
          )}
        >
          <Icon className={accent ? "size-5" : "size-6"} aria-hidden />
        </span>
        <span className="label-caps text-[0.6rem]">{link.label}</span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="Hauptnavigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-cream/10 bg-night/75 px-3 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:hidden"
    >
      <div className="mx-auto flex max-w-md items-stretch gap-1">
        {item(LINKS[0])}
        {item(NEW, true)}
        {item(LINKS[1])}
      </div>
    </nav>
  );
}
