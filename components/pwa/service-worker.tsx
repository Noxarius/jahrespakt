"use client";

import { useEffect } from "react";

// Registers /sw.js (production only: in development it would get in the way
// of hot reloading).
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch((error) => {
      console.error("service worker registration failed", error);
    });
  }, []);
  return null;
}
