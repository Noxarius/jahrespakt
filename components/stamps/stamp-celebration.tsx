"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

import { markStampsCelebrated, syncStamps } from "@/app/(app)/actions/stamps";
import { buttonVariants } from "@/components/ui/button";
import { stampByCode } from "@/lib/stamps/catalog";
import { STAMPS_EVENT } from "@/lib/stamps/events";

import { StampBadge } from "./stamp-badge";

// "Neuer Stempel im Tourenbuch": shown once per stamp (on any device).
// Checks on opening the app and after every action that may earn one.
export function StampCelebration() {
  const [queue, setQueue] = useState<string[]>([]);
  const busy = useRef(false);
  const shown = useRef(new Set<string>());

  const check = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const codes = (await syncStamps()).filter((c) => stampByCode(c) && !shown.current.has(c));
      if (codes.length > 0) setQueue((q) => [...q, ...codes.filter((c) => !q.includes(c))]);
    } catch {
      // Offline or signed out: try again with the next action.
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    // Checked once after the first paint, then on every announcement.
    const timer = setTimeout(check, 400);
    window.addEventListener(STAMPS_EVENT, check);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(STAMPS_EVENT, check);
    };
  }, [check]);

  const code = queue[0];
  const stamp = code ? stampByCode(code) : null;
  if (!stamp) return null;

  function close() {
    shown.current.add(code);
    void markStampsCelebrated([code]);
    setQueue((q) => q.slice(1));
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4">
      <section
        role="status"
        aria-live="polite"
        aria-label="Neuer Stempel im Tourenbuch"
        className="animate-rise pointer-events-auto relative flex w-full max-w-sm items-center gap-4 rounded-3xl border border-summit/30 bg-snow/95 p-4 pr-12 shadow-[0_20px_44px_-18px_rgb(27_42_51/0.55)] backdrop-blur-xl"
      >
        <StampBadge key={code} stamp={stamp} earned className="animate-stamp size-20" />
        <div className="flex flex-col gap-1">
          <span className="label-caps text-summit">Neuer Stempel im Tourenbuch</span>
          <span className="font-title text-2xl leading-tight">{stamp.title}</span>
          <Link href="/tourenbuch" onClick={close} className={buttonVariants({ variant: "link", className: "h-auto self-start p-0 text-sm" })}>
            Zum Tourenbuch
          </Link>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Schliessen"
          className="absolute top-2 right-2 flex size-11 items-center justify-center rounded-full text-ink/70 outline-none hover:bg-ink/10 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <X className="size-4" aria-hidden />
        </button>
      </section>
    </div>
  );
}
