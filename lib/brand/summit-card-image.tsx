import { ImageResponse } from "next/og";

import { SUMMIT_M } from "@/lib/checkins/altitude";
import { formatMeters } from "@/lib/format";

import { summitCardMountainSvg } from "./summit-card";

const W = 1080;
const H = 1920;

export type SummitCardData = {
  altitude: number;
  beforeStart: boolean;
  stampCount: number;
  // Only when the user switched titles on. Never amounts, the why, the
  // plan or the Gipfelbuch.
  titles: string[];
};

// The shareable summit card as a 1080 × 1920 PNG (story format).
export function summitCardImage({ altitude, beforeStart, stampCount, titles }: SummitCardData) {
  const mountain = `data:image/svg+xml;base64,${Buffer.from(summitCardMountainSvg(beforeStart ? 0 : altitude)).toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: W,
          height: H,
          display: "flex",
          flexDirection: "column",
          background: "linear-gradient(180deg, #DBE7ED 0%, #F7EAD9 60%, #F6F3EC 100%)",
          color: "#1B2A33",
          padding: "110px 90px 100px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 34, letterSpacing: 8, color: "#B93A1E", fontWeight: 700 }}>
          EXPEDITION 2027
        </div>
        <div style={{ display: "flex", fontSize: 200, fontWeight: 800, lineHeight: 1, marginTop: 24, letterSpacing: -4 }}>
          {beforeStart ? "Basislager" : formatMeters(Math.min(altitude, SUMMIT_M))}
        </div>
        <div style={{ display: "flex", fontSize: 44, marginTop: 18, color: "#33444D" }}>
          {beforeStart
            ? "Aufbruch am 1. Januar 2027"
            : altitude >= SUMMIT_M
              ? "Gipfel erreicht!"
              : `noch ${formatMeters(SUMMIT_M - altitude)} bis zum Gipfel auf ${formatMeters(SUMMIT_M)}`}
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mountain} width={W} height={720} alt="" style={{ marginLeft: -90, marginTop: 60 }} />

        <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 40 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 120,
              height: 120,
              borderRadius: 60,
              border: "6px solid #B93A1E",
              color: "#B93A1E",
              fontSize: 56,
              fontWeight: 800,
            }}
          >
            {stampCount}
          </div>
          <div style={{ display: "flex", fontSize: 46 }}>
            Stempel im Tourenbuch
          </div>
        </div>

        {titles.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 44 }}>
            {titles.map((title) => (
              <div key={title} style={{ display: "flex", fontSize: 38, color: "#33444D" }}>
                {`▲ ${title}`}
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 800, lineHeight: 1.05 }}>
            <span style={{ color: "#B93A1E" }}>2027</span>
            <span>&nbsp;– packen wir&apos;s an</span>
          </div>
          <div style={{ display: "flex", fontSize: 40, marginTop: 20, letterSpacing: 2, color: "#33444D" }}>
            jahrespakt.ch
          </div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": 'inline; filename="jahrespakt-gipfelkarte.png"',
      },
    },
  );
}
