import type { Metadata, Viewport } from "next";
import { Azeret_Mono, Barlow_Condensed, Schibsted_Grotesk } from "next/font/google";

import { MountainScape } from "@/components/brand/mountain-scape";
import { ServiceWorker } from "@/components/pwa/service-worker";

import "./globals.css";

// Body: Scandinavian newspaper grotesk, very legible.
const bodyFont = Schibsted_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
});

// Titles: Barlow Condensed, sturdy like the lettering on a trail signpost.
const titleFont = Barlow_Condensed({
  variable: "--font-title",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

// Labels: typewriter-like mono for small uppercase captions.
const labelFont = Azeret_Mono({
  variable: "--font-label",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.jahrespakt.ch"),
  title: "Jahrespakt – 2027 packen wir's an",
  description:
    "Die App, mit der du deine Vorsätze dieses Mal wirklich durchziehst.",
  applicationName: "Jahrespakt",
  // iOS home screen: icon, title and status bar of the installed app.
  icons: { icon: { url: "/icon.svg", type: "image/svg+xml" }, apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Jahrespakt", statusBarStyle: "default" },
  // Social preview; the image comes from app/opengraph-image.tsx.
  openGraph: {
    type: "website",
    siteName: "Jahrespakt",
    locale: "de_CH",
    title: "Jahrespakt – 2027 packen wir's an",
    description: "Die App, mit der du deine Vorsätze dieses Mal wirklich durchziehst.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#DFE9EE",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de-CH"
      className={`${bodyFont.variable} ${titleFont.variable} ${labelFont.variable} h-full antialiased`}
    >
      <body className="relative flex min-h-full flex-col">
        <MountainScape />
        <ServiceWorker />
        <div className="relative z-10 flex min-h-full flex-1 flex-col">{children}</div>
      </body>
    </html>
  );
}
