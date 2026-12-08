import type { ReactNode } from "react";

type LegalPageProps = { title: string; updated: string; children: ReactNode };

export function LegalPage({ title, updated, children }: LegalPageProps) {
  return (
    <article className="mx-auto w-full max-w-2xl px-5 py-10 sm:py-16">
      <p className="rounded-xl border border-summit/40 bg-summit/10 p-3 text-sm text-summit">
        Entwurf – wird vor dem Launch rechtlich geprüft und finalisiert.
      </p>
      <h1 className="mt-8 font-title text-4xl break-words hyphens-auto sm:text-5xl">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Stand: {updated}</p>
      <div className="mt-8 space-y-6 [&_a]:underline [&_a]:underline-offset-4 [&_a]:text-summit [&_h2]:mt-10 [&_h2]:font-title [&_h2]:text-3xl [&_p]:text-ink/85 [&_li]:ml-5 [&_li]:list-disc [&_p]:leading-relaxed">
        {children}
      </div>
    </article>
  );
}
