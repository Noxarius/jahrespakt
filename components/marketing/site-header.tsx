import Link from "next/link";

import { SummitMark } from "@/components/brand/summit-mark";

export function SiteHeader() {
  return (
    <header className="px-5 py-4">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
        >
          <SummitMark className="size-9 transition-transform duration-500 group-hover:-translate-y-0.5" />
          <span className="font-title text-2xl">Jahrespakt</span>
        </Link>
        <Link
          href="/login"
          className="label-caps rounded-full border border-ink/20 px-4 py-2 text-ink/85 transition-colors hover:border-summit/60 hover:text-summit focus-visible:outline-2 focus-visible:outline-ring"
        >
          Anmelden
        </Link>
      </div>
    </header>
  );
}
