import { formatMeters } from "@/lib/format";
import { SUMMIT_M } from "@/lib/checkins/altitude";
import type { Stamp } from "@/lib/stamps/catalog";
import { cn } from "@/lib/utils";

import { SpecialMotifArt } from "./stamp-motifs";

const SPECIAL_INK: Record<string, string> = {
  pact: "text-summit",
  step: "text-summit",
  restart: "text-pine",
  rest: "text-pine",
  backfill: "text-ink",
  piggy: "text-[#c2611f]",
  letter: "text-summit",
  quitters: "text-[#c2611f]",
  january: "text-[#3f6f8a]",
  journal: "text-ink",
};

// A stamp as an ink print: round for huts (with the hut's altitude on a
// little mountain), square for special stamps. Not yet earned: a grey
// dashed outline. Decorative – the name is always given as text.
export function StampBadge({ stamp, earned, className }: { stamp: Stamp; earned: boolean; className?: string }) {
  const ink = !earned ? "text-ink/25" : stamp.kind === "hut" ? "text-summit" : SPECIAL_INK[stamp.motif];
  const ring = earned ? undefined : "4 5";
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={cn("shrink-0", ink, className)}>
      {stamp.kind === "hut" ? (
        <HutArt altitude={stamp.altitude} dash={ring} earned={earned} />
      ) : (
        <g>
          <rect x="7" y="7" width="86" height="86" rx="14" fill={earned ? "currentColor" : "none"} fillOpacity="0.08" stroke="currentColor" strokeWidth="3" strokeDasharray={ring} />
          <rect x="14" y="14" width="72" height="72" rx="9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.6" strokeDasharray={ring} />
          <g opacity={earned ? 1 : 0.8}>
            <SpecialMotifArt motif={stamp.motif} />
          </g>
        </g>
      )}
    </svg>
  );
}

function HutArt({ altitude, dash, earned }: { altitude: number; dash?: string; earned: boolean }) {
  const summit = altitude >= SUMMIT_M;
  // The hut sits higher on the little mountain the higher it is.
  const share = altitude / SUMMIT_M;
  const hutY = 60 - share * 28;
  const hutX = 36 + share * 12;
  return (
    <g>
      <circle cx="50" cy="50" r="44" fill={earned ? "currentColor" : "none"} fillOpacity="0.07" stroke="currentColor" strokeWidth="3" strokeDasharray={dash} />
      <circle cx="50" cy="50" r="37" fill="none" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.6" strokeDasharray={dash} />
      <path d="M24 64 L50 26 L76 64 Z" fill="currentColor" fillOpacity={earned ? 0.22 : 0.08} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M44 34.7 L50 26 L56 34.7 L53 33 L50 37 L47 33 Z" fill="currentColor" fillOpacity={earned ? 0.9 : 0.3} />
      {summit ? (
        <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
          <path d="M50 26 V12 M45 16.5 H55" />
        </g>
      ) : (
        <g transform={`translate(${hutX} ${hutY})`}>
          <path d="M-6 0 L0 -6 L6 0 V6 H-6 Z" fill="currentColor" />
          <rect x="-1.7" y="2" width="3.4" height="4" fill="#f6f3ec" />
        </g>
      )}
      <text x="50" y="79" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor" fontFamily="var(--font-label), ui-monospace, monospace">
        {formatMeters(altitude)}
      </text>
    </g>
  );
}
