import { requireUser } from "@/lib/auth";
import { shareableTitle } from "@/lib/brand/summit-card";
import { summitCardImage } from "@/lib/brand/summit-card-image";
import { overallAltitude } from "@/lib/checkins/altitude";
import { getYearData } from "@/lib/checkins/queries";
import { YEAR_START } from "@/lib/periods";
import { getStamps } from "@/lib/stamps/award";
import { ALL_STAMPS } from "@/lib/stamps/catalog";

// Shareable summit card for logged-in users only (proxy + requireUser).
// Shows the altitude and the number of stamps; resolution titles only
// with ?titel=1. Never amounts, the why, the plan or the Gipfelbuch.
export async function GET(request: Request) {
  await requireUser();
  const withTitles = new URL(request.url).searchParams.get("titel") === "1";
  const [{ today, resolutions, checkins, restarts, rest }, stamps] = await Promise.all([getYearData(), getStamps()]);

  const known = new Set(ALL_STAMPS.map((s) => s.code));
  return summitCardImage({
    altitude: overallAltitude(resolutions, checkins, today, restarts, rest),
    beforeStart: today < YEAR_START,
    stampCount: stamps.filter((s) => known.has(s.code)).length,
    titles: withTitles ? resolutions.slice(0, 6).map(shareableTitle) : [],
  });
}
