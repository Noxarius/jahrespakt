import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft, LogOut, Unlink } from "lucide-react";

import { dissolveRope, leaveRope } from "@/app/(app)/actions/ropes";
import { CardSkeleton } from "@/components/app/card-skeleton";
import { ConfirmSubmit } from "@/components/ropes/confirm-submit";
import { InviteShare } from "@/components/ropes/invite-share";
import { RopeMembers } from "@/components/ropes/rope-members";
import { getRopeOverview } from "@/lib/ropes/queries";
import { ropeIdSchema } from "@/lib/validation/ropes";

export const metadata: Metadata = {
  title: "Seilschaft – Jahrespakt",
};

export default function RopePage({ params }: PageProps<"/seilschaft/[id]">) {
  return (
    <section className="flex flex-col gap-6">
      <Link
        href="/seilschaft"
        className="label-caps -ml-1 flex items-center gap-1 self-start rounded-full px-1 py-2 text-ink/70 hover:text-summit"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Seilschaften
      </Link>
      <Suspense fallback={<CardSkeleton count={2} />}>
        <Rope params={params} />
      </Suspense>
    </section>
  );
}

async function Rope({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ropeIdSchema.safeParse(id).success) notFound();
  // Non-members (and former members) get nothing: rope_overview is empty.
  const rope = await getRopeOverview(id);
  if (!rope) notFound();
  const alone = rope.members.length < 2;

  return (
    <>
      <header className="flex flex-col gap-1">
        <p className="label-caps text-summit">Seilschaft</p>
        <h1 className="animate-rise font-title text-5xl break-words">{rope.name}</h1>
      </header>

      <RopeMembers ropeId={id} members={rope.members} isOwner={rope.isOwner} />

      {rope.isOwner && alone && (
        <div className="panel flex flex-col gap-3 rounded-3xl p-5">
          <h2 className="font-title text-3xl">Wer kommt mit?</h2>
          <p className="text-sm text-muted-foreground">
            Lade eine Person ein. Sie sieht deinen Anzeigenamen, deine Höhe und die Vorsätze, die du teilst.
          </p>
          <InviteShare ropeId={id} ropeName={rope.name} />
        </div>
      )}

      <div className="flex flex-col gap-3">
        {rope.isOwner ? (
          <ConfirmSubmit
            action={dissolveRope}
            fields={{ ropeId: id }}
            label="Seilschaft auflösen"
            confirmText="Die Seilschaft wird für alle aufgelöst. Geteilte Vorsätze sind sofort für niemanden mehr sichtbar."
            confirmLabel="Ja, auflösen"
            icon={<Unlink aria-hidden />}
          />
        ) : (
          <ConfirmSubmit
            action={leaveRope}
            fields={{ ropeId: id }}
            label="Seilschaft verlassen"
            confirmText="Du siehst danach nichts mehr von der Seilschaft – und sie nichts mehr von dir."
            confirmLabel="Ja, verlassen"
            icon={<LogOut aria-hidden />}
          />
        )}
      </div>
    </>
  );
}
