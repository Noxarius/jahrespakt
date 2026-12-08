import { getSiteUrl } from "@/lib/auth";
import { buildPlanIcs } from "@/lib/plans/ics";
import { readSchedule } from "@/lib/plans/schedule";
import { todayZurich } from "@/lib/periods";
import { getResolution } from "@/lib/resolutions/queries";

// The if-then plan as a recurring calendar event (.ics) until the end of
// 2027. Read with the user's session: RLS only returns their own rows.
export async function GET(_request: Request, { params }: RouteContext<"/vorsaetze/[id]/kalender">) {
  const { id } = await params;
  const resolution = await getResolution(id);
  if (!resolution?.plan_text || resolution.status !== "active") {
    return new Response("Kein Plan gefunden.", { status: 404 });
  }

  const today = todayZurich();
  const ics = buildPlanIcs({
    uid: `${resolution.id}@jahrespakt.ch`,
    title: resolution.title,
    plan: resolution.plan_text,
    schedule: readSchedule(resolution.plan_text, resolution.cadence, resolution.target_per_period),
    from: resolution.start_date > today ? resolution.start_date : today,
    url: `${getSiteUrl()}/heute`,
  });

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="jahrespakt-plan.ics"',
      "Cache-Control": "no-store",
    },
  });
}
