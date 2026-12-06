import { daysUntil, formatLongDate, isoWeek, YEAR_START } from "@/lib/periods";

function greeting(hour: number) {
  if (hour < 5) return "Gute Nacht";
  if (hour < 11) return "Guten Morgen";
  if (hour < 17) return "Hallo";
  if (hour < 22) return "Guten Abend";
  return "Gute Nacht";
}

// Greeting, date and – before New Year – a countdown to 2027.
export function TodayHeader({ today, hour }: { today: string; hour: number }) {
  const daysTo2027 = daysUntil(today, YEAR_START);
  return (
    <div className="flex flex-col gap-1">
      <p className="label-caps text-amber-glow">
        {formatLongDate(today)} · KW {isoWeek(today)}
      </p>
      <h1 className="animate-rise font-title text-5xl">{greeting(hour)}</h1>
      {daysTo2027 > 0 ? (
        <p className="text-muted-foreground">
          Noch <span className="font-semibold text-cream">{daysTo2027} {daysTo2027 === 1 ? "Tag" : "Tage"}</span>{" "}
          bis 2027 – nutz die Aufwärmrunde, um die Check-ins auszuprobieren.
        </p>
      ) : (
        <p className="text-muted-foreground">Tipp auf einen Vorsatz, wenn du ihn gemacht hast.</p>
      )}
    </div>
  );
}
