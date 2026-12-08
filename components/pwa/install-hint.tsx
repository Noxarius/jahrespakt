"use client";

import { useEffect, useState } from "react";
import { Download, Share, SquarePlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";

const STORAGE_KEY = "jahrespakt:install-hint";

// Chromium's install prompt event (not in the standard DOM types).
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Mode = { kind: "android"; event: InstallPromptEvent } | { kind: "ios" } | null;

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos() {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac with touch.
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

function alreadyShown() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return true;
  }
}

function remember() {
  try {
    localStorage.setItem(STORAGE_KEY, "shown");
  } catch {
    // Storage blocked: the hint simply may come again.
  }
}

// "Install as an app", shown once: Android/Chrome via the native prompt,
// iPhone/iPad with short instructions (Safari has no install API).
export function InstallHint() {
  const [mode, setMode] = useState<Mode>(null);

  useEffect(() => {
    if (isStandalone() || alreadyShown()) return;

    const show = (next: Mode) => {
      remember(); // counts as shown, even if not closed
      setMode(next);
    };
    const onPrompt = (event: Event) => {
      event.preventDefault();
      show({ kind: "android", event: event as InstallPromptEvent });
    };
    const onInstalled = () => setMode(null);

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (isIos()) timer = setTimeout(() => show({ kind: "ios" }), 1200);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!mode) return null;

  async function install() {
    if (mode?.kind !== "android") return;
    await mode.event.prompt();
    await mode.event.userChoice;
    setMode(null);
  }

  return (
    <aside
      aria-label="Jahrespakt als App installieren"
      className="glass animate-rise relative mb-6 flex flex-col gap-3 rounded-3xl p-4 pr-12"
    >
      <button
        type="button"
        onClick={() => setMode(null)}
        aria-label="Hinweis schliessen"
        className="absolute top-2 right-2 flex size-10 items-center justify-center rounded-full text-cream/60 outline-none hover:text-cream focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <X className="size-4" aria-hidden />
      </button>
      <p className="font-title text-xl leading-snug">Jahrespakt auf deinen Homescreen</p>
      {mode.kind === "android" ? (
        <>
          <p className="text-sm text-muted-foreground">
            Mit einem Tipp öffnen – wie eine App, ohne App-Store.
          </p>
          <Button type="button" onClick={install} className="h-11 self-start rounded-full px-5 font-semibold">
            <Download aria-hidden />
            Installieren
          </Button>
        </>
      ) : (
        <ol className="flex flex-col gap-2 text-sm text-cream/85">
          <li className="flex items-center gap-2">
            <span className="font-mono text-amber-glow">1</span>
            Tippe unten auf <Share className="size-4 text-amber-glow" aria-label="Teilen" />
            <span className="font-medium">Teilen</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="font-mono text-amber-glow">2</span>
            Wähle <SquarePlus className="size-4 text-amber-glow" aria-hidden />
            <span className="font-medium">«Zum Home-Bildschirm»</span>
          </li>
        </ol>
      )}
    </aside>
  );
}
