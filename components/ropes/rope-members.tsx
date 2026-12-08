import { UserMinus } from "lucide-react";

import { removeMember } from "@/app/(app)/actions/ropes";
import { formatMeters } from "@/lib/format";
import { STATUS_LABELS, type RopeMember, type SharedStatus } from "@/lib/ropes/types";
import { cn } from "@/lib/utils";

import { ConfirmSubmit } from "./confirm-submit";

const STATUS_STYLE: Record<SharedStatus, string> = {
  geschafft: "bg-summit/15 text-summit",
  unterwegs: "bg-ink/10 text-ink",
  pause: "bg-sky/30 text-ink",
  rast: "bg-pine/15 text-pine",
};

// Members with their altitude and shared resolutions (title + status only).
export function RopeMembers({ ropeId, members, isOwner }: { ropeId: string; members: RopeMember[]; isOwner: boolean }) {
  return (
    <ul className="flex flex-col gap-3">
      {members.map((m) => (
        <li key={m.member_id} className="panel flex flex-col gap-3 rounded-3xl p-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-title text-2xl break-words">
              {m.display_name ?? "Seilpartner:in"}
              {m.is_me && <span className="text-base text-muted-foreground"> (du)</span>}
              {m.role === "owner" && <span className="label-caps ml-2 text-summit">Seilführung</span>}
            </p>
            <p className="font-title text-2xl whitespace-nowrap text-summit">{formatMeters(m.altitude)}</p>
          </div>
          {m.shared.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {m.shared.map((s, i) => (
                <li key={`${s.title}-${i}`} className="flex items-center justify-between gap-3 text-sm">
                  <span className="break-words">{s.title}</span>
                  <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-medium", STATUS_STYLE[s.status])}>
                    {STATUS_LABELS[s.status]}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              {m.is_me ? "Du teilst noch keinen Vorsatz. Schalte ihn in der Vorsatz-Ansicht frei." : "Noch kein Vorsatz geteilt."}
            </p>
          )}
          {isOwner && m.role === "member" && (
            <ConfirmSubmit
              action={removeMember}
              fields={{ ropeId, userId: m.member_id }}
              label="Aus der Seilschaft entfernen"
              confirmText={`${m.display_name ?? "Diese Person"} sieht danach nichts mehr von euch – und ihr nichts mehr von ihr.`}
              confirmLabel="Ja, entfernen"
              icon={<UserMinus aria-hidden />}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
