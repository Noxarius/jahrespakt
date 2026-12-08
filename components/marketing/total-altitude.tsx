import { MountainSnow } from "lucide-react";

import { formatMeters } from "@/lib/format";
import { getTotalAltitude, TOTAL_ALTITUDE_MIN } from "@/lib/stats/total-altitude";

// "Zusammen schon 48'210 Höhenmeter" – hidden below 5'000 m.
export async function TotalAltitude({ className = "" }: { className?: string }) {
  const total = await getTotalAltitude();
  if (total < TOTAL_ALTITUDE_MIN) return null;
  return (
    <p className={`flex items-center justify-center gap-2 text-center ${className}`}>
      <MountainSnow className="size-5 shrink-0 text-summit" aria-hidden />
      <span>
        Zusammen schon <strong className="font-title text-2xl text-summit">{formatMeters(total).replace(" m", "")}</strong>{" "}
        Höhenmeter
      </span>
    </p>
  );
}
