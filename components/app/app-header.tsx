import Link from "next/link";
import { LogOut } from "lucide-react";

import { signOut } from "@/app/(app)/actions/auth";
import { Button } from "@/components/ui/button";

export function AppHeader() {
  return (
    <header className="border-b px-5 py-3">
      <div className="mx-auto flex max-w-2xl items-center justify-between">
        <Link
          href="/heute"
          className="rounded-sm text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-ring"
        >
          Jahrespakt
        </Link>
        <form action={signOut}>
          <Button type="submit" variant="ghost" className="h-10 px-3 text-sm">
            <LogOut aria-hidden />
            Abmelden
          </Button>
        </form>
      </div>
    </header>
  );
}
