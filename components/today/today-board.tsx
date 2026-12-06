"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { TodayItem } from "@/lib/checkins/queries";

import { HabitCard } from "./habit-card";
import { SavingsCard } from "./savings-card";
import { UndoToast, type Toast } from "./undo-toast";

const TOAST_MS = 5000;

export function TodayBoard({
  items,
  remainingMonths,
}: {
  items: TodayItem[];
  remainingMonths: number;
}) {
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

  return (
    <>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li key={item.resolution.id}>
            {item.resolution.kind === "savings" ? (
              <SavingsCard item={item} remainingMonths={remainingMonths} onToast={showToast} />
            ) : (
              <HabitCard item={item} onToast={showToast} />
            )}
          </li>
        ))}
      </ul>
      <UndoToast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
