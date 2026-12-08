import { ROUTE, ROUTE_D, pointAt } from "@/components/route/route-geometry";
import { SUMMIT_M } from "@/lib/checkins/altitude";
import { HUT_STAMPS } from "@/lib/stamps/catalog";

// The mountain of the shareable summit card (same trail as the expedition
// panorama, viewBox 360 × 240) with the red route up to your altitude.
// No text inside: the card sets all text itself.
export function summitCardMountainSvg(altitude: number) {
  const share = Math.min(1, Math.max(0, altitude / SUMMIT_M));
  const here = pointAt(share);
  const huts = HUT_STAMPS.filter((h) => h.altitude < SUMMIT_M)
    .map((h) => {
      const p = pointAt(h.altitude / SUMMIT_M);
      const reached = altitude >= h.altitude;
      return `<path transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})" d="M-3.6 0.8 L0 -3.2 L3.6 0.8 V3.6 H-3.6 Z" fill="${reached ? "#B93A1E" : "#F6F3EC"}" stroke="#1B2A33" stroke-opacity="0.6" stroke-width="0.7"/>`;
    })
    .join("");
  // The trail climbs strictly, so the walked part is every point below "here".
  const walkedPoints = [...ROUTE.filter(([, y]) => y > here.y), [here.x, here.y]];
  const walked = share > 0
    ? `<path d="${walkedPoints.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ")}" fill="none" stroke="#B93A1E" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">
  <defs>
    <linearGradient id="rock" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#8EA6B3"/>
      <stop offset="100%" stop-color="#5F7988"/>
    </linearGradient>
  </defs>
  <circle cx="312" cy="40" r="22" fill="#F4B677" fill-opacity="0.6"/>
  <path d="M0 240 L0 150 L48 120 L90 150 L130 112 L170 140 V240 Z" fill="#C9D7DE"/>
  <path d="M0 240 L40 206 L90 172 L140 128 L190 82 L250 30 L300 88 L330 108 L360 136 V240 Z" fill="url(#rock)"/>
  <path d="M250 30 L300 88 L330 108 L360 136 V240 L262 240 Z" fill="#1B2A33" fill-opacity="0.12"/>
  <path d="M226 52 L250 30 L274 58 L262 64 L250 54 L238 66 Z" fill="#F6F3EC"/>
  <path d="${ROUTE_D}" fill="none" stroke="#F6F3EC" stroke-opacity="0.85" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"/>
  ${walked}
  ${huts}
  <line x1="250" y1="31" x2="250" y2="6" stroke="#1B2A33" stroke-width="1.8"/>
  <path d="M250.8 6 L268 11 L250.8 16 Z" fill="#B93A1E"/>
  <circle cx="${here.x.toFixed(1)}" cy="${here.y.toFixed(1)}" r="11" fill="#B93A1E" fill-opacity="0.25"/>
  <circle cx="${here.x.toFixed(1)}" cy="${here.y.toFixed(1)}" r="6" fill="#B93A1E" stroke="#FFFFFF" stroke-width="2.4"/>
</svg>`;
}

const AMOUNT = /(?:CHF|Fr\.?|SFr\.?)\s*[\d'’., ]*\d(?:\.[-–])?|\d[\d'’., ]*\s*(?:CHF|Franken|Fr\.)/gi;

// A resolution title as it may appear on the card: never an amount.
// Savings goals are about money, so they only appear as "Ein Sparziel".
export function shareableTitle(resolution: { title: string; kind: "habit" | "savings" }) {
  if (resolution.kind === "savings") return "Ein Sparziel";
  const cleaned = resolution.title.replace(AMOUNT, "").replace(/\s{2,}/g, " ").trim();
  return cleaned || "Ein Vorsatz";
}
