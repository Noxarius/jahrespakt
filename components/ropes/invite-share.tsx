"use client";

import { useState } from "react";
import { Copy, Share2 } from "lucide-react";

import { createInvite } from "@/app/(app)/actions/ropes";
import { Button } from "@/components/ui/button";

// Creates a single-use link (7 days) and shares it via the Web Share API,
// or copies it where sharing is not available.
export function InviteShare({ ropeId, ropeName }: { ropeId: string; ropeName: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function invite() {
    setBusy(true);
    setMessage("");
    try {
      let link = url;
      if (!link) {
        const result = await createInvite(ropeId);
        if (!result.ok) {
          setMessage(result.message);
          return;
        }
        link = result.url;
        setUrl(link);
      }
      const text = `Kommst du in meine Seilschaft «${ropeName}»? 2027 – packen wir's an.`;
      if (navigator.share) {
        await navigator.share({ title: "Jahrespakt Seilschaft", text, url: link });
      } else {
        await navigator.clipboard.writeText(link);
        setMessage("Link kopiert – schick ihn deiner Seilpartnerin oder deinem Seilpartner.");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setMessage("Teilen hat nicht geklappt. Kopier den Link unten von Hand.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link kopiert.");
    } catch {
      setMessage("Kopieren hat nicht geklappt. Markier den Link von Hand.");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Button type="button" onClick={invite} disabled={busy} className="h-12 text-base font-semibold">
        <Share2 aria-hidden />
        {busy ? "Einen Moment …" : "Einladungslink teilen"}
      </Button>
      {url && (
        <div className="flex items-center gap-2">
          <label htmlFor="invite-url" className="sr-only">
            Einladungslink
          </label>
          <input
            id="invite-url"
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-white px-3 font-mono text-xs"
          />
          <Button type="button" variant="outline" onClick={copy} className="h-11" aria-label="Link kopieren">
            <Copy aria-hidden />
          </Button>
        </div>
      )}
      <p className="text-sm text-muted-foreground">Der Link gilt 7 Tage und für eine Person.</p>
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
    </div>
  );
}
