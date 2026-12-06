import { cn } from "@/lib/utils";

// Neutral track, green fill. Never red: missing progress is just "not yet".
export function ProgressBar({
  value,
  max,
  label,
  className,
}: {
  value: number;
  max: number;
  label: string;
  className?: string;
}) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn("h-2.5 w-full overflow-hidden rounded-full bg-cream/10", className)}
    >
      <div className="bar-gold h-full rounded-full transition-all duration-700" style={{ width: `${percent}%` }} />
    </div>
  );
}

// One segment per check-in of the period (falls back to a bar above 10).
export function Segments({ value, target, label }: { value: number; target: number; label: string }) {
  if (target > 10) return <ProgressBar value={value} max={target} label={label} />;
  return (
    <div role="img" aria-label={label} className="flex w-full gap-1.5">
      {Array.from({ length: target }, (_, i) => (
        <span
          key={i}
          className={cn(
            "h-2.5 flex-1 rounded-full transition-colors",
            i < value ? "bar-gold" : "bg-cream/10",
          )}
        />
      ))}
    </div>
  );
}
