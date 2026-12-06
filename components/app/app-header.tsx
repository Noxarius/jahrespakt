import Link from "next/link";
import { Suspense } from "react";
import { LogOut } from "lucide-react";

import { signOut } from "@/app/(app)/actions/auth";
import { Button } from "@/components/ui/button";

import { AppNav, NavLinks } from "./app-nav";

export function AppHeader() {
  return (
    <header className="border-b px-3 py-2 sm:px-5">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
        <Link
          href="/heute"
          className="rounded-sm px-2 text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-ring"
        >
          Jahrespakt
        </Link>
        <div className="flex items-center gap-1">
          <Suspense fallback={<NavLinks pathname={null} />}>
            <AppNav />
          </Suspense>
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
