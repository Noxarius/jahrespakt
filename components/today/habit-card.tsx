"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Minus } from "lucide-react";

import { adjustCheckin } from "@/app/(app)/actions/checkins";
import { TrailSign } from "@/components/brand/trail-sign";
import { CategoryIcon } from "@/components/resolutions/category-icon";
import { PlanLine } from "@/components/resolutions/plan-line";
import { stageGain } from "@/lib/checkins/altitude";
import type { TodayItem } from "@/lib/checkins/queries";
import { periodLabel } from "@/lib/periods";
import { announceStamps } from "@/lib/stamps/events";
import { cn } from "@/lib/utils";

import { DetailLink } from "./detail-link";
import { RestartPrompt } from "./restart-prompt";
import { Segments } from "./progress-bar";
import { Sparks, type Burst } from "./sparks";
import type { Toast } from "./undo-toast";

function statusText(count: number, target: number, label: string, daysLeft: number) {
  if (count >= target) {
    const bonus = count - target;
    return `Geschafft ${label}! 🎉${bonus > 0 ? ` +${bonus} Bonus` : ""}`;
  }
  const left = daysLeft === 1 ? "letzter Tag" : `noch ${daysLeft} Tage`;
  return `${count} von ${target} ${label} · ${left}`;
}

// One tap = +1, the minus button = −1. Counts update at once; server calls
// run in order so a correction never overtakes the tap before it.
export function HabitCard({
  item,
  count,
  daysLeft,
  onCount,
  onToast,
}: {
  item: TodayItem;
  count: number;
  daysLeft: number;
  onCount: (delta: number) => void;
  onToast: (toast: Omit<Toast, "id">) => void;
}) {
  const { resolution, periodStart } = item;
  const [newTarget, setNewTarget] = useState<number | null>(null);
  const [paused, setPaused] = useState(item.paused);
  const [stamp, setStamp] = useState(false);
  const target = newTarget ?? resolution.target_per_period ?? 1;
  const label = periodLabel(resolution.cadence);
  const unit = resolution.cadence === "weekly" ? "Woche" : "Monat";
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const [bursts, setBursts] = useState<Burst[]>([]);
  const burstId = useRef(0);
  const router = useRouter();
  const [gains, setGains] = useState<number[]>([]);
  const gain = stageGain(resolution.cadence);

  // `refresh` re-renders the expedition panorama when a stage is gained or lost.
  function send(delta: 1 | -1, refresh = false) {
    onCount(delta);
    const task = async () => {
      const result = await adjustCheckin(resolution.id, periodStart, delta, true);
      if (result.status === "ok") {
        announceStamps();
        if (refresh) router.refresh();
        return;
      }
      onCount(-delta);
      if (result.status === "stale") {
        onToast({ message: "Eine neue Periode hat begonnen – wir laden kurz neu." });
        router.refresh();
      } else {
        onToast({ message: "Das hat nicht geklappt. Versuch es bitte nochmals." });
      }
    };
    queue.current = queue.current.then(task, task);
  }

  function sparkle(event: React.MouseEvent<HTMLElement>, big: boolean) {
    const rect = event.currentTarget.getBoundingClientRect();
    // Keyboard clicks have no pointer position: burst from the centre.
    const x = event.clientX ? event.clientX - rect.left : rect.width / 2;
    const y = event.clientY ? event.clientY - rect.top : rect.height / 2;
    const id = (burstId.current += 1);
    setBursts((b) => [...b, { id, x, y, big }]);
    setTimeout(() => setBursts((b) => b.filter((burst) => burst.id !== id)), 1100);
  }

  function add(event: React.MouseEvent<HTMLButtonElement>) {
    const next = count + 1;
    const reached = next === target;
    sparkle(event, reached);
    if (reached) climb();
    navigator.vibrate?.(reached ? [12, 60, 24] : 10);
    send(1, reached);
    onToast({
      message: reached
        ? `🎉 ${unit} geschafft: ${resolution.title} · +${gain} m`
        : `✓ ${next} von ${target} ${label}`,
      onUndo: () => send(-1, reached),
      journal: reached ? { resolutionId: resolution.id, periodStart } : undefined,
    });
  }

  // "+39 m" rises from the card: the stage brings you higher.
  function climb() {
    const id = (burstId.current += 1);
    setGains((g) => [...g, id]);
    setTimeout(() => setGains((g) => g.filter((x) => x !== id)), 1700);
  }

  function remove() {
    if (count <= 0) return;
    const lost = count === target;
    send(-1, lost);
    onToast({ message: `−1 · jetzt ${count - 1} von ${target} ${label}`, onUndo: () => send(1, lost) });
  }

  function restarted(goal: number) {
    setNewTarget(goal);
    setPaused(false);
    setStamp(true);
    setTimeout(() => setStamp(false), 1600);
    navigator.vibrate?.([10, 40, 10]);
    announceStamps();
    onToast({ message: `🌱 Neustart! Ab jetzt ${goal}× ${resolution.cadence === "weekly" ? "pro Woche" : "pro Monat"} – du schaffst das.` });
    router.refresh();
  }

  const done = count >= target;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl backdrop-blur-xl transition-all duration-500",
        done ? "panel-done border" : "panel",
      )}
    >
      <div className="relative">
      <button
        type="button"
        onClick={add}
        aria-label={`${resolution.title}: ${count} von ${target} ${label}. Tippen für einen Check-in.`}
        className="flex min-h-28 w-full flex-col gap-3 rounded-3xl p-4 pr-14 pb-5 text-left outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] motion-safe:transition-transform"
      >
        <span className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-summit/35 text-summit">
            <CategoryIcon category={resolution.category} className="size-5" />
          </span>
          <span className="font-title text-2xl leading-tight break-words">{resolution.title}</span>
        </span>
        {resolution.plan_text && <PlanLine plan={resolution.plan_text} />}
        <Segments value={count} target={target} label={`${count} von ${target} ${label}`} />
        <span className={cn("pr-10 text-sm", done ? "font-medium text-summit" : "text-muted-foreground")}>
          {item.resting && !done
            ? `🏕 Rast ${label} – zählt nicht, erhol dich gut.`
            : paused && !done
              ? `${count} von ${target} ${label}`
              : statusText(count, target, label, daysLeft)}
        </span>
      </button>
      {count > 0 && (
        <button
          type="button"
          onClick={remove}
          aria-label={`Einen Check-in bei «${resolution.title}» entfernen`}
          className="absolute right-2 bottom-2 flex size-11 items-center justify-center rounded-full text-ink/70 transition-colors outline-none hover:bg-ink/10 hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Minus className="size-4" aria-hidden />
        </button>
      )}
      </div>
      {paused && (
        <RestartPrompt
          resolutionId={resolution.id}
          title={resolution.title}
          cadence={resolution.cadence}
          target={target}
          why={resolution.why_text}
          onRestarted={restarted}
          onError={() => onToast({ message: "Das hat nicht geklappt. Versuch es bitte nochmals." })}
        />
      )}
      {stamp && (
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <TrailSign title="Neustart" detail="Neuer Weg, gleiches Ziel" className="animate-sign" />
        </div>
      )}
      <Sparks bursts={bursts} />
      {gains.map((id) => (
        <span
          key={id}
          aria-hidden
          className="animate-gain pointer-events-none absolute top-6 left-1/2 rounded-full bg-ink px-3 py-1 font-title text-2xl text-sign shadow-lg"
        >
          +{gain} m
        </span>
      ))}
      <DetailLink id={resolution.id} title={resolution.title} />
    </div>
  );
}
