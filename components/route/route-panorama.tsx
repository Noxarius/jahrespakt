import { SUMMIT_M } from "@/lib/checkins/altitude";
import { formatMeters } from "@/lib/format";
import { HUT_STAMPS } from "@/lib/stamps/catalog";
import { cn } from "@/lib/utils";

import { altitudeY, BASE_Y, pointAt, ROUTE_D } from "./route-geometry";

const CONTOURS = [500, 1000, 1500];
// The 11 huts of the Tourenbuch (every 169 m); the summit is the 12th stamp.
const HUTS = HUT_STAMPS.filter((h) => h.altitude < SUMMIT_M);
const MONO = "var(--font-label), ui-monospace, monospace";

// Other members of a rope on the same mountain (shared panorama).
export type Climber = { id: string; name: string; altitude: number };

// Expedition 2027: a mountain with a switchback trail. The trail is drawn
// in red up to your altitude, "Du" marks where you stand, monthly huts line
// the way and the flag waits at 2'027 m. Decorative SVG; the numbers are
// given as text next to it.
export function RoutePanorama({
  altitude,
  climbers = [],
  className,
}: {
  altitude: number;
  climbers?: Climber[];
  className?: string;
}) {
  const share = Math.min(1, altitude / SUMMIT_M);
  const here = pointAt(share);
  const labelLeft = here.x > 200;
  const label =
    climbers.length > 0 ? "Du" : altitude >= SUMMIT_M ? "Gipfel!" : altitude === 0 ? "Du" : `Du · ${formatMeters(altitude)}`;
  const labelW = label.length * 6.2 + 14;

  return (
    <svg viewBox="0 0 360 240" aria-hidden className={cn("w-full", className)}>
      <defs>
        <linearGradient id="rp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dbe7ed" />
          <stop offset="100%" stopColor="#f7ead9" />
        </linearGradient>
        <linearGradient id="rp-rock" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8ea6b3" />
          <stop offset="100%" stopColor="#5f7988" />
        </linearGradient>
      </defs>

      <rect width="360" height="240" fill="url(#rp-sky)" />
      <circle cx="312" cy="34" r="18" fill="#f4b677" fillOpacity="0.55" />
      <path d="M0 240 L0 150 L48 120 L90 150 L130 112 L170 140 V240 Z" fill="#c9d7de" />

      {/* The mountain */}
      <path d="M0 240 L40 206 L90 172 L140 128 L190 82 L250 30 L300 88 L330 108 L360 136 V240 Z" fill="url(#rp-rock)" />
      <path d="M250 30 L300 88 L330 108 L360 136 V240 L262 240 Z" fill="#1b2a33" fillOpacity="0.12" />
      <path d="M226 52 L250 30 L274 58 L262 64 L250 54 L238 66 Z" fill="#f6f3ec" />

      {/* Contour lines with their altitude, like on a hiking map */}
      {CONTOURS.map((m) => {
        const y = altitudeY(m / SUMMIT_M);
        return (
          <g key={m}>
            <line x1="0" x2="360" y1={y} y2={y} stroke="#1b2a33" strokeOpacity="0.14" strokeDasharray="2 4" />
            <text x="356" y={y - 3} textAnchor="end" fontSize="8" fontFamily={MONO} fill="#1b2a33" fillOpacity="0.55">
              {formatMeters(m)}
            </text>
          </g>
        );
      })}

      {/* Trail ahead (dotted) and the part already walked (red, drawn in) */}
      <path d={ROUTE_D} fill="none" stroke="#f6f3ec" strokeOpacity="0.85" strokeWidth="2" strokeDasharray="1 5" strokeLinecap="round" strokeLinejoin="round" />
      {share > 0 && (
        <path
          d={ROUTE_D}
          pathLength={1}
          fill="none"
          stroke="#b93a1e"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="1 1"
          className="route-draw"
          style={{ strokeDashoffset: 1 - here.walked }}
        />
      )}

      {/* Tourenbuch huts along the way; reached ones glow (stamp earned) */}
      {HUTS.map((hut) => {
        const p = pointAt(hut.altitude / SUMMIT_M);
        const reached = altitude >= hut.altitude;
        return (
          <g key={hut.code} transform={`translate(${p.x} ${p.y})`}>
            {reached && <circle r="6.5" fill="#f2c230" fillOpacity="0.45" />}
            <path
              d={reached ? "M-4.5 1 L0 -4 L4.5 1 V4.5 H-4.5 Z" : "M-3 0.5 L0 -2.8 L3 0.5 V3 H-3 Z"}
              fill={reached ? "#b93a1e" : "#f6f3ec"}
              stroke="#1b2a33"
              strokeOpacity={reached ? 0.8 : 0.5}
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
          </g>
        );
      })}

      {/* Summit flag */}
      <line x1="250" y1="31" x2="250" y2="8" stroke="#1b2a33" strokeWidth="1.6" />
      <path className="animate-flag" d="M250.8 8 L266 12.5 L250.8 17 Z" fill="#b93a1e" />
      <text x="228" y="20" textAnchor="end" fontSize="9" fontFamily={MONO} fill="#1b2a33" fillOpacity="0.75">
        {formatMeters(SUMMIT_M)}
      </text>

      {/* Base camp (hidden while "Du" stands there) */}
      {share > 0.1 && (
      <text x="8" y={BASE_Y - 8} fontSize="8" fontFamily={MONO} fill="#1b2a33" fillOpacity="0.6">
        BASISLAGER
      </text>
      )}

      {/* Rope members: calm dots with their name, no numbers, no ranks */}
      {climbers.map((c, i) => {
        const p = pointAt(Math.min(1, c.altitude / SUMMIT_M));
        const name = c.name.length > 12 ? `${c.name.slice(0, 11)}…` : c.name;
        const w = name.length * 5.6 + 12;
        const left = p.x <= 200;
        const dy = 8 + (i % 2) * 12;
        return (
          <g key={c.id}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#2f6b4f" stroke="#fff" strokeWidth="1.8" />
            <g transform={`translate(${left ? p.x - w - 7 : p.x + 7} ${p.y + dy - 12})`}>
              <rect width={w} height="14" rx="7" fill="#f6f3ec" stroke="#2f6b4f" strokeWidth="0.8" />
              <text x={w / 2} y="10" textAnchor="middle" fontSize="8" fontFamily={MONO} fill="#1b2a33">
                {name}
              </text>
            </g>
          </g>
        );
      })}

      {/* You are here */}
      <g className="route-you">
        <circle cx={here.x} cy={here.y} r="9" fill="#b93a1e" fillOpacity="0.25" className="route-pulse" />
        <circle cx={here.x} cy={here.y} r="5" fill="#b93a1e" stroke="#fff" strokeWidth="2" />
        <g transform={`translate(${labelLeft ? here.x - labelW - 10 : here.x + 10} ${here.y - 22})`}>
          <rect width={labelW} height="16" rx="8" fill="#1b2a33" />
          <text x={labelW / 2} y="11" textAnchor="middle" fontSize="9" fontFamily={MONO} fill="#f6f3ec">
            {label}
          </text>
        </g>
      </g>
    </svg>
  );
}
