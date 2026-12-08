import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jahrespakt",
    short_name: "Jahrespakt",
    description: "Die App, mit der du deine Vorsätze dieses Mal wirklich durchziehst.",
    lang: "de-CH",
    start_url: "/heute",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0B1026",
    theme_color: "#0B1026",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
