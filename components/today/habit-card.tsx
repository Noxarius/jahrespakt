"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { checkIn, undoCheckIn } from "@/app/(app)/actions/checkins";
import { CategoryIcon } from "@/components/resolutions/category-icon";
import type { TodayItem } from "@/lib/checkins/queries";
import { periodLabel } from "@/lib/periods";
import { cn } from "@/lib/utils";

import { EditLink } from "./edit-link";
import { Segments } from "./progress-bar";
import { Sparks, type Burst } from "./sparks";
import type { Toast } from "./undo-toast";

function statusText(count: number, target: number, label: string) {
  if (count >= target) {
    const bonus = count - target;
    return `Geschafft ${label}! 🎉${bonus > 0 ? ` +${bonus} Bonus` : ""}`;
  }
  if (count === 0) return `0 von ${target} ${label} – tipp für deinen Check-in`;
  return `${count} von ${target} ${label}`;
}

// One tap = +1 for the current period. The count updates immediately;
// server calls run one after another so an undo never overtakes its tap.
export function HabitCard({
  item,
  onToast,
}: {
  item: TodayItem;
  onToast: (toast: Omit<Toast, "id">) => void;
}) {
  const { resolution, periodStart } = item;
  const target = resolution.target_per_period ?? 1;
  const label = periodLabel(resolution.cadence);
  const [count, setCount] = useState(item.count);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const [bursts, setBursts] = useState<Burst[]>([]);
  const burstId = useRef(0);
  const router = useRouter();

  function enqueue(task: () => Promise<void>) {
    queue.current = queue.current.then(task, task);
  }

  function undo() {
    setCount((c) => Math.max(0, c - 1));
    enqueue(async () => {
      const result = await undoCheckIn(resolution.id, periodStart);
      if (result.status !== "ok") {
        setCount((c) => c + 1);
        onToast({ message: "Rückgängig hat nicht geklappt. Versuch es nochmals." });
      }
    });
  }

  function sparkle(event: React.MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    // Keyboard clicks have no pointer position: burst from the centre.
    const x = event.clientX ? event.clientX - rect.left : rect.width / 2;
    const y = event.clientY ? event.clientY - rect.top : rect.height / 2;
    const id = (burstId.current += 1);
    setBursts((b) => [...b, { id, x, y }]);
    setTimeout(() => setBursts((b) => b.filter((burst) => burst.id !== id)), 900);
  }

  function tap(event: React.MouseEvent<HTMLButtonElement>) {
    sparkle(event);
    const next = count + 1;
    setCount(next);
    navigator.vibrate?.(10);
    onToast({ message: `✓ ${statusText(next, target, label)}`, onUndo: undo });

    enqueue(async () => {
      const result = await checkIn(resolution.id, periodStart);
      if (result.status === "ok") return;
      setCount((c) => Math.max(0, c - 1));
      if (result.status === "stale") {
        onToast({ message: "Eine neue Periode hat begonnen – wir laden kurz neu." });
        router.refresh();
      } else {
        onToast({ message: "Check-in hat nicht geklappt. Versuch es nochmals." });
      }
    });
  }

  const done = count >= target;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl backdrop-blur-xl transition-all duration-500",
        done ? "glow-done border" : "glass",
      )}
    >
      <button
        type="button"
        onClick={tap}
        aria-label={`${resolution.title}: ${count} von ${target} ${label}. Tippen für Check-in.`}
        className="flex min-h-28 w-full flex-col gap-3 rounded-2xl p-4 pr-14 text-left outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] motion-safe:transition-transform"
      >
        <span className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-amber-glow/35 text-amber-glow">
            <CategoryIcon category={resolution.category} className="size-5" />
          </span>
          <span className="font-title text-2xl leading-tight break-words">{resolution.title}</span>
        </span>
        <Segments value={count} target={target} label={`${count} von ${target} ${label}`} />
        <span className={cn("text-sm", done ? "font-medium text-amber-glow" : "text-muted-foreground")}>
          {statusText(count, target, label)}
        </span>
      </button>
      <Sparks bursts={bursts} />
      <EditLink id={resolution.id} title={resolution.title} />
    </div>
  );
}
