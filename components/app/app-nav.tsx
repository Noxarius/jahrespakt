"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookMarked, MountainSnow, Plus, Sun, Users, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

const LINKS: NavItem[] = [
  { href: "/heute", label: "Heute", icon: Sun },
  { href: "/2027", label: "2027", icon: MountainSnow },
  { href: "/tourenbuch", label: "Tourenbuch", icon: BookMarked },
  { href: "/seilschaft", label: "Seilschaft", icon: Users },
];

const NEW: NavItem = { href: "/mein-2027", label: "Neu", icon: Plus };

function isActive(pathname: string | null, href: string) {
  return pathname === href || (href === "/seilschaft" && !!pathname?.startsWith("/seilschaft/"));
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
              active ? "bg-summit/15 text-summit" : "text-ink/70 hover:text-ink",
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
          active ? "text-summit" : "text-ink/70 hover:text-ink",
        )}
      >
        <span
          className={cn(
            "flex items-center justify-center rounded-full transition-all",
            accent ? "size-9 bg-summit text-white shadow-[0_6px_14px_-4px_rgb(185_58_30/0.55)]" : "size-7",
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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-snow/90 px-3 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:hidden"
    >
      <div className="mx-auto flex max-w-md items-stretch gap-1">
        {item(LINKS[0])}
        {item(NEW, true)}
        {item(LINKS[1])}
        {item(LINKS[2])}
        {item(LINKS[3])}
      </div>
    </nav>
  );
}
