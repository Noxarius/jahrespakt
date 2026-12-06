import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-cream/10 px-5 py-8">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p className="font-title text-base text-cream/70">© 2026 Jahrespakt · Mit Sternenstaub gemacht in der Schweiz</p>
        <nav aria-label="Rechtliches">
          <ul className="flex gap-6">
            <li>
              <Link href="/impressum" className="rounded-sm underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                Impressum
              </Link>
            </li>
            <li>
              <Link href="/datenschutz" className="rounded-sm underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                Datenschutz
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
