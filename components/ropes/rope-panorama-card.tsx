import { RoutePanorama } from "@/components/route/route-panorama";
import { formatMeters } from "@/lib/format";
import type { RopePanorama } from "@/lib/ropes/queries";
import { STATUS_LABELS } from "@/lib/ropes/types";

import { NudgePicker } from "./nudge-picker";
import { STATUS_STYLE } from "./status-style";

// Shared panorama on /heute: everyone on the same mountain, listed in the
// order they joined – never sorted by altitude, no ranks, no comparisons.
// Data only from rope_overview().
export function RopePanoramaCard({ rope, nudgedToday }: { rope: RopePanorama; nudgedToday: Set<string> }) {
  const me = rope.members.find((m) => m.is_me);
  const others = rope.members.filter((m) => !m.is_me);
  if (!me || others.length === 0) return null;

  return (
    <section aria-labelledby={`rope-${rope.id}`} className="panel flex flex-col gap-4 overflow-hidden rounded-3xl">
      <div className="flex flex-col gap-1 px-5 pt-5">
        <span className="label-caps text-summit">Seilschaft</span>
        <h2 id={`rope-${rope.id}`} className="font-title text-3xl break-words">
          {rope.name}
        </h2>
      </div>
      <RoutePanorama
        altitude={me.altitude}
        climbers={others.map((m) => ({ id: m.member_id, name: m.display_name ?? "Seilpartner:in", altitude: m.altitude }))}
      />
      <p className="sr-only">
        {rope.members.map((m) => `${m.is_me ? "Du" : (m.display_name ?? "Seilpartner:in")}: ${formatMeters(m.altitude)}`).join(", ")}
      </p>
      <ul className="flex flex-col gap-4 px-5 pb-5">
        {rope.members.map((m) => (
          <li key={m.member_id} className="flex flex-col gap-2">
            <p className="font-title text-xl break-words">
              {m.is_me ? "Du" : (m.display_name ?? "Seilpartner:in")}
            </p>
            {m.shared.length > 0 ? (
              <ul className="flex flex-col gap-1.5">
                {m.shared.map((s, i) => (
                  <li key={`${s.title}-${i}`} className="flex items-center justify-between gap-3 text-sm">
                    <span className="break-words">{s.title}</span>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[s.status]}`}>
                      {STATUS_LABELS[s.status]}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Noch kein Vorsatz geteilt.</p>
            )}
            {!m.is_me && (
              <NudgePicker
                ropeId={rope.id}
                toUser={m.member_id}
                name={m.display_name ?? "Seilpartner:in"}
                sentToday={nudgedToday.has(m.member_id)}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
