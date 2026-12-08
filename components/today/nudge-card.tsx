"use client";

import { useEffect } from "react";
import { HandHeart } from "lucide-react";

import { markNudgesSeen } from "@/app/(app)/actions/nudges";
import { NUDGE_MESSAGES, type IncomingNudge } from "@/lib/ropes/nudges";

// "Anna zupft am Seil: …" – shown once; marked as seen after it was shown.
export function NudgeCard({ nudges }: { nudges: IncomingNudge[] }) {
  useEffect(() => {
    void markNudgesSeen(nudges.map((n) => n.id));
  }, [nudges]);

  return (
    <section aria-label="Zupfer von deiner Seilschaft" className="flex flex-col gap-2">
      {nudges.map((n) => (
        <div key={n.id} role="status" className="panel animate-rise flex items-start gap-3 rounded-3xl border-pine/30 p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pine/15 text-pine">
            <HandHeart className="size-5" aria-hidden />
          </span>
          <p className="text-base">
            <span className="font-semibold">{n.fromName}</span> zupft am Seil:{" "}
            <span className="font-title text-lg">«{NUDGE_MESSAGES[n.code]}»</span>
          </p>
        </div>
      ))}
    </section>
  );
}
