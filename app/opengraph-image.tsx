import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { summitCardMountainSvg } from "@/lib/brand/summit-card";

// Social preview (WhatsApp, iMessage, LinkedIn, X) for every page: the
// summit-card mountain with the launch slogan. Static, rendered at build time.
export const alt = "Jahrespakt – 2027 packen wir's an. Berg mit roter Route zum Gipfel.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Illustrative altitude: the red route climbs part of the way up.
const PREVIEW_ALTITUDE = 1250;

// The pale background hill starts with a hard vertical edge at the image's
// left border, which shows in this layout; the preview leaves it out.
const BACKGROUND_HILL = /<path d="M0 240 L0 150 [^"]*" fill="#C9D7DE"\/>/;

// Barlow Condensed Bold, like the app's titles; as the only registered font
// it sets all text on the card. Loaded once when the module is imported, so
// the image still prerenders at build time. License: assets/fonts/OFL.txt.
const titleFont = readFile(join(process.cwd(), "assets/fonts/BarlowCondensed-Bold.ttf"));

export default async function OpengraphImage() {
  const svg = summitCardMountainSvg(PREVIEW_ALTITUDE).replace(BACKGROUND_HILL, "");
  const mountain = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(180deg, #DBE7ED 0%, #F7EAD9 65%, #F6F3EC 100%)",
          color: "#1B2A33",
          fontFamily: "sans-serif",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mountain}
          width={720}
          height={480}
          alt=""
          style={{ position: "absolute", right: -30, bottom: 0 }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 620,
            height: "100%",
            padding: "72px 0 64px 72px",
          }}
        >
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: "#B93A1E", fontWeight: 700 }}>
            EXPEDITION 2027
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 24,
              fontFamily: "Barlow Condensed",
              fontWeight: 700,
              lineHeight: 0.95,
            }}
          >
            <span style={{ fontSize: 168, color: "#B93A1E" }}>2027</span>
            <span style={{ fontSize: 96 }}>packen wir&apos;s an</span>
          </div>
          <div style={{ display: "flex", fontSize: 32, lineHeight: 1.3, marginTop: 32, color: "#33444D" }}>
            Die App, mit der du deine Vorsätze dieses Mal wirklich durchziehst.
          </div>
          <div style={{ display: "flex", fontSize: 28, letterSpacing: 2, marginTop: "auto", color: "#33444D" }}>
            jahrespakt.ch
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Barlow Condensed", data: await titleFont, weight: 700, style: "normal" }],
    },
  );
}
