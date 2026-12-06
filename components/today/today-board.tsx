"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { TodayItem } from "@/lib/checkins/queries";
import { daysLeftInPeriod } from "@/lib/periods";
import { monthlySavingsAmount } from "@/lib/resolutions/savings";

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
  const nextId = useRef(0);

  const showToast = useCallback((next: Omit<Toast, "id">) => {
    nextId.current += 1;
    setToast({ ...next, id: nextId.current });
  }, []);

  // Each toast (and its undo) stays for 5 seconds.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const done = items.filter(({ resolution: r }) =>
    r.kind === "savings"
      ? (amounts[r.id] ?? 0) >= monthlySavingsAmount(Number(r.savings_target_chf ?? 0), remainingMonths)
      : (counts[r.id] ?? 0) >= (r.target_per_period ?? 1),
  ).length;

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
                  saved={amounts[id] ?? 0}
                  remainingMonths={remainingMonths}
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
      <UndoToast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
