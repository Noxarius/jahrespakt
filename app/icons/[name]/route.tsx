import { ImageResponse } from "next/og";

import { appIconSvg } from "@/lib/brand/app-icon";

// PNG app icons for the manifest and iOS, rendered from the SVG at build time.
const ICONS = {
  "icon-192.png": { size: 192, maskable: false },
  "icon-512.png": { size: 512, maskable: false },
  "icon-maskable-512.png": { size: 512, maskable: true },
  "apple-touch-icon.png": { size: 180, maskable: true },
} as const;

type IconName = keyof typeof ICONS;

export function generateStaticParams() {
  return Object.keys(ICONS).map((name) => ({ name }));
}

export async function GET(_request: Request, { params }: RouteContext<"/icons/[name]">) {
  const { name } = await params;
  const icon = ICONS[name as IconName];
  if (!icon) return new Response("Not found", { status: 404 });

  const src = `data:image/svg+xml;base64,${Buffer.from(appIconSvg({ maskable: icon.maskable })).toString("base64")}`;
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} width={icon.size} height={icon.size} alt="" />,
    { width: icon.size, height: icon.size },
  );
}
