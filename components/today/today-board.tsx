"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { TodayItem } from "@/lib/checkins/queries";
import { daysLeftInPeriod, YEAR_START } from "@/lib/periods";
import { savingsPlan } from "@/lib/resolutions/savings";

import { HabitCard } from "./habit-card";
import { SavingsCard } from "./savings-card";
import { TodaySummary } from "./today-summary";
import { UndoToast, type Toast } from "./undo-toast";

const TOAST_MS = 5000;

export function TodayBoard({
  items,
  today,
  remainingMonths,
}: {
  items: TodayItem[];
  today: string;
  remainingMonths: number;
}) {
  const [counts, setCounts] = useState(() =>
    Object.fromEntries(items.map((i) => [i.resolution.id, i.count])),
  );
  const [amounts, setAmounts] = useState(() =>
    Object.fromEntries(items.map((i) => [i.resolution.id, i.amountChf])),
  );
  const [toast, setToast] = useState<Toast | null>(null);
  const [held, setHeld] = useState(false);
  const nextId = useRef(0);

  const showToast = useCallback((next: Omit<Toast, "id">) => {
    nextId.current += 1;
    setHeld(false);
    setToast({ ...next, id: nextId.current });
  }, []);

  // Each toast (and its undo) stays for 5 seconds – a reached stage a bit
  // longer for the Gipfelbuch offer, and as long as the user writes.
  useEffect(() => {
    if (!toast || held) return;
    const timer = setTimeout(() => setToast(null), toast.journal ? TOAST_MS * 2 : TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast, held]);

  const inGoalYear = today >= YEAR_START;

  // Savings count as done for this month when the month's plan is paid in
  // (or the whole goal is reached).
  const done = items.filter((item) => {
    const r = item.resolution;
    if (r.kind !== "savings") return (counts[r.id] ?? 0) >= (r.target_per_period ?? 1);
    const thisMonth = amounts[r.id] ?? 0;
    const plan = savingsPlan({
      goal: Number(r.savings_target_chf ?? 0),
      saved: item.savedTotal - item.amountChf + thisMonth,
      thisMonth,
      months: remainingMonths,
      inGoalYear,
    });
    return plan.remaining <= 0 || (thisMonth > 0 && thisMonth >= plan.monthStep);
  }).length;

  return (
    <>
      <TodaySummary done={done} total={items.length} />
      <ul className="flex flex-col gap-3">
        {items.map((item) => {
          const id = item.resolution.id;
          return (
            <li key={id}>
              {item.resolution.kind === "savings" ? (
                <SavingsCard
                  item={item}
                  thisMonth={amounts[id] ?? 0}
                  remainingMonths={remainingMonths}
                  inGoalYear={inGoalYear}
                  onSaved={(amount) => setAmounts((a) => ({ ...a, [id]: amount }))}
                  onToast={showToast}
                />
              ) : (
                <HabitCard
                  item={item}
                  count={counts[id] ?? 0}
                  daysLeft={daysLeftInPeriod(today, item.resolution.cadence)}
                  onCount={(delta) =>
                    setCounts((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + delta) }))
                  }
                  onToast={showToast}
                />
              )}
            </li>
          );
        })}
      </ul>
      <UndoToast
        toast={toast}
        onClose={() => {
          setHeld(false);
          setToast(null);
        }}
        onHold={setHeld}
      />
    </>
  );
}
