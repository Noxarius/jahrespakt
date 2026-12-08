"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";

// "Gipfelkarte teilen": the card as a PNG via the Web Share API (with the
// file), or as a download where sharing files is not supported.
// Resolution titles only when the user switches them on.
export function ShareSummitCard() {
  const [withTitles, setWithTitles] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const src = `/tourenbuch/gipfelkarte${withTitles ? "?titel=1" : ""}`;

  async function share() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(src, { cache: "no-store" });
      if (!response.ok) throw new Error(String(response.status));
      const blob = await response.blob();
      const file = new File([blob], "jahrespakt-gipfelkarte.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Meine Gipfelkarte 2027" });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = file.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setMessage("Gipfelkarte heruntergeladen.");
      }
    } catch (error) {
      // Closing the share sheet is not an error.
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setMessage("Das hat nicht geklappt. Versuch es bitte nochmals.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="summit-card-heading" className="panel flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="Vorschau deiner Gipfelkarte"
        width={108}
        height={192}
        className="h-48 w-27 self-center rounded-xl border border-ink/10 bg-snow object-cover shadow-sm"
      />
      <div className="flex flex-1 flex-col gap-3">
        <h2 id="summit-card-heading" className="font-title text-2xl">
          Gipfelkarte
        </h2>
        <p className="text-sm text-muted-foreground">
          Deine Höhe und deine Stempel als Bild für die Story. Beträge, dein Warum und dein Gipfelbuch kommen nie
          drauf.
        </p>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={withTitles}
            onChange={(e) => setWithTitles(e.target.checked)}
            className="size-5 accent-summit"
          />
          Meine Vorsätze auf der Karte zeigen
        </label>
        <Button type="button" onClick={share} disabled={busy} className="h-12 text-base font-semibold">
          <Share2 aria-hidden />
          {busy ? "Karte wird gemacht …" : "Gipfelkarte teilen"}
        </Button>
        {message && (
          <p role="status" className="text-sm text-muted-foreground">
            {message}
          </p>
        )}
      </div>
    </section>
  );
}
