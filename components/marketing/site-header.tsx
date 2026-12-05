import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="px-5 py-4">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Link href="/" className="rounded-sm text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-ring">
          Jahrespakt
        </Link>
      </div>
    </header>
  );
}
