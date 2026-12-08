import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CardSkeleton } from "@/components/app/card-skeleton";
import { JoinForm } from "@/components/ropes/join-form";
import { buttonVariants } from "@/components/ui/button";
import { getDisplayName, getInvitePreview } from "@/lib/ropes/queries";
import { INVITE_STATUS_TEXT } from "@/lib/ropes/types";
import { inviteTokenSchema } from "@/lib/validation/ropes";

export const metadata: Metadata = {
  title: "Seilschaft beitreten – Jahrespakt",
  robots: { index: false },
  referrer: "no-referrer",
};

// Logged-out visitors are sent to the login by the proxy, which remembers
// the invite and brings them back here afterwards.
export default function JoinPage({ params }: PageProps<"/seilschaft/beitreten/[token]">) {
  return (
    <section className="flex flex-col gap-6">
      <Suspense fallback={<CardSkeleton count={1} />}>
        <Join params={params} />
      </Suspense>
    </section>
  );
}

async function Join({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const valid = inviteTokenSchema.safeParse(token);
  const [preview, displayName] = await Promise.all([
    valid.success ? getInvitePreview(valid.data) : Promise.resolve(null),
    getDisplayName(),
  ]);
  const status = preview?.status ?? "invalid";

  if (status !== "ok") {
    return (
      <div className="panel flex flex-col gap-4 rounded-3xl p-5">
        <p className="label-caps text-summit">Seilschaft</p>
        <h1 className="font-title text-4xl">{status === "member" ? "Schon am Seil" : "Hoppla"}</h1>
        <p role="status">{INVITE_STATUS_TEXT[status]}</p>
        <Link
          href={status === "member" && preview?.ropeId ? `/seilschaft/${preview.ropeId}` : "/seilschaft"}
          className={buttonVariants({ className: "h-12 self-start px-5 text-base font-semibold" })}
        >
          {status === "member" ? "Zur Seilschaft" : "Eigene Seilschaft gründen"}
        </Link>
      </div>
    );
  }

  return (
    <div className="panel flex flex-col gap-4 rounded-3xl p-5">
      <p className="label-caps text-summit">Einladung</p>
      <h1 className="animate-rise font-title text-4xl break-words">
        {preview?.inviter ?? "Jemand"} lädt dich in die Seilschaft «{preview?.ropeName}» ein
      </h1>
      <p className="text-muted-foreground">
        Ihr seht gegenseitig eure Höhe und nur die Vorsätze, die ihr selbst freischaltet. Beträge, dein Warum, dein
        Gipfelbuch und deine E-Mail-Adresse bleiben privat. Du kannst jederzeit wieder austreten.
      </p>
      <JoinForm token={valid.success ? valid.data : ""} displayName={displayName} />
    </div>
  );
}
