import Link from "next/link";

import { WaxSeal } from "@/components/brand/wax-seal";

export function SiteHeader() {
  return (
    <header className="px-5 py-4">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
        >
          <WaxSeal className="size-9 transition-transform duration-500 group-hover:rotate-[-12deg]" />
          <span className="font-title text-2xl">Jahrespakt</span>
        </Link>
        <Link
          href="/login"
          className="label-caps rounded-full border border-cream/20 px-4 py-2 text-cream/85 transition-colors hover:border-amber-glow/60 hover:text-amber-glow focus-visible:outline-2 focus-visible:outline-ring"
        >
          Anmelden
        </Link>
      </div>
    </header>
  );
}
