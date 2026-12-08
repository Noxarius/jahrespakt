import Link from "next/link";
import { Suspense } from "react";
import { LogOut, UserRound } from "lucide-react";

import { signOut } from "@/app/(app)/actions/auth";
import { WaxSeal } from "@/components/brand/wax-seal";
import { Button, buttonVariants } from "@/components/ui/button";

import { AppNav, NavLinks } from "./app-nav";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-cream/10 bg-night/55 px-3 py-2 backdrop-blur-xl sm:px-5">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
        <Link
          href="/heute"
          aria-label="Jahrespakt – Heute"
          className="group flex items-center gap-2 rounded-sm px-1 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <WaxSeal className="size-8 transition-transform duration-500 group-hover:rotate-[-12deg]" />
          <span className="hidden font-title text-2xl min-[400px]:inline">Jahrespakt</span>
        </Link>
        <div className="flex items-center gap-1">
          <Suspense fallback={<NavLinks pathname={null} />}>
            <AppNav />
          </Suspense>
          <Link
            href="/konto"
            aria-label="Konto und Einstellungen"
            className={buttonVariants({ variant: "ghost", className: "h-10 px-3 text-sm" })}
          >
            <UserRound aria-hidden />
            <span className="hidden sm:inline">Konto</span>
          </Link>
          <form action={signOut}>
            <Button type="submit" variant="ghost" className="h-10 px-3 text-sm" aria-label="Abmelden">
              <LogOut aria-hidden />
              <span className="hidden sm:inline">Abmelden</span>
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
