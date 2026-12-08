"use client";

import { useActionState, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { saveDeposit } from "@/app/(app)/actions/checkins";
import { CategoryIcon } from "@/components/resolutions/category-icon";
import { PlanLine } from "@/components/resolutions/plan-line";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { TodayItem } from "@/lib/checkins/queries";
import { formatChf } from "@/lib/format";
import { monthName } from "@/lib/periods";
import { crossedMilestone, savingsPlan } from "@/lib/resolutions/savings";
import { announceStamps } from "@/lib/stamps/events";
import { cn } from "@/lib/utils";
import type { DepositState } from "@/lib/validation/checkin";

import { DetailLink } from "./detail-link";
import { ProgressBar } from "./progress-bar";
import { Sparks, type Burst } from "./sparks";
import type { Toast } from "./undo-toast";

const initialState: DepositState = { status: "idle", message: "" };

const MILESTONE_TEXT: Record<number, (goal: number) => string> = {
  25: () => "🎉 Ein Viertel geschafft – weiter so!",
  50: () => "🎉 Halbzeit! Die Hälfte deines Sparziels ist im Kasten.",
  75: () => "🎉 Drei Viertel – der Endspurt läuft!",
  100: (goal) => `🏆 Sparziel erreicht: ${formatChf(goal)}! Stark gemacht.`,
};

// Each milestone is celebrated once per resolution (remembered on this device).
function claimMilestone(resolutionId: string, milestone: number) {
  try {
    const key = `jahrespakt:milestone:${resolutionId}`;
    if (Number(localStorage.getItem(key) ?? 0) >= milestone) return false;
    localStorage.setItem(key, String(milestone));
  } catch {
    // Storage blocked (private mode): celebrate anyway.
  }
  return true;
}

// Year progress (saved / goal) plus "Noch CHF X pro Monat bis Ende 2027".
// Tap opens a field for this month's deposit (one per month, can be changed).
export function SavingsCard({
  item,
  thisMonth,
  remainingMonths,
  inGoalYear,
  onSaved,
  onToast,
}: {
  item: TodayItem;
  thisMonth: number;
  remainingMonths: number;
  inGoalYear: boolean;
  onSaved: (amount: number) => void;
  onToast: (toast: Omit<Toast, "id">) => void;
}) {
  const { resolution, periodStart } = item;
  const goal = Number(resolution.savings_target_chf ?? 0);
  const savedBefore = item.savedTotal - item.amountChf;
  const planFor = (amount: number) =>
    savingsPlan({ goal, saved: savedBefore + amount, thisMonth: amount, months: remainingMonths, inGoalYear });
  const plan = planFor(thisMonth);
  const month = monthName(periodStart);
  const [open, setOpen] = useState(false);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const burstId = useRef(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  function celebrate() {
    const rect = cardRef.current?.getBoundingClientRect();
    const id = (burstId.current += 1);
    setBursts((b) => [...b, { id, x: (rect?.width ?? 300) / 2, y: 40, big: true }]);
    setTimeout(() => setBursts((b) => b.filter((burst) => burst.id !== id)), 1200);
    navigator.vibrate?.([12, 60, 24]);
  }

  const [state, formAction, pending] = useActionState(
    async (prev: DepositState, formData: FormData) => {
      const result = await saveDeposit(prev, formData);
      if (result.status === "success") announceStamps();
      if (result.status === "success" && result.amount !== undefined) {
        const milestone = crossedMilestone(plan.percent, planFor(result.amount).percent);
        onSaved(result.amount);
        setOpen(false);
        router.refresh();
        if (milestone && claimMilestone(resolution.id, milestone)) {
          celebrate();
          onToast({ message: MILESTONE_TEXT[milestone](goal) });
        } else {
          onToast({
            message:
              result.amount > 0
                ? `✓ ${formatChf(result.amount)} für ${month} gespeichert`
                : `Einzahlung für ${month} entfernt`,
          });
        }
      }
      if (result.status === "stale") router.refresh();
      return result;
    },
    initialState,
  );

  const reached = plan.remaining <= 0 && goal > 0;
  const done = reached || (thisMonth > 0 && thisMonth >= plan.monthStep);
  const inputId = `deposit-${resolution.id}`;
  const outlook = reached
    ? "Sparziel erreicht! 🏆"
    : plan.perMonth !== null
      ? `Noch ${formatChf(plan.perMonth)} pro Monat bis Ende 2027`
      : `Noch ${formatChf(plan.remaining)} bis Ende 2027`;

  return (
    <div
      ref={cardRef}
      className={cn(
        "relative overflow-hidden rounded-3xl backdrop-blur-xl transition-all duration-500",
        done ? "panel-done border" : "panel",
      )}
    >
      {open ? (
        <form action={formAction} className="flex flex-col gap-3 p-4 pr-14" noValidate>
          <input type="hidden" name="resolutionId" value={resolution.id} />
          <input type="hidden" name="periodStart" value={periodStart} />
          <input type="hidden" name="expectCurrent" value="1" />
          <Label htmlFor={inputId}>Einzahlung im {month} (CHF)</Label>
          <Input
            id={inputId}
            name="amount"
            inputMode="decimal"
            autoFocus
            defaultValue={thisMonth > 0 ? String(thisMonth) : ""}
            placeholder={plan.monthStep.toFixed(2)}
            aria-describedby={`${inputId}-hint`}
            className="h-12 bg-white px-4 text-base md:text-base"
          />
          <p
            id={`${inputId}-hint`}
            className={cn("text-sm", state.status === "error" ? "text-destructive" : "text-muted-foreground")}
          >
            {state.status === "error" || state.status === "stale"
              ? state.message
              : `Dein Plan für den ${month}: ${formatChf(plan.monthStep)}`}
          </p>
          <div className="flex gap-2">
            <Button type="submit" disabled={pending} className="h-12 flex-1 text-base">
              {pending ? "Speichert …" : "Speichern"}
            </Button>
            <Button type="button" variant="outline" className="h-12 text-base" onClick={() => setOpen(false)}>
              Abbrechen
            </Button>
          </div>
          {thisMonth > 0 && (
            <Button
              type="submit"
              name="intent"
              value="clear"
              variant="ghost"
              disabled={pending}
              className="h-11 self-start px-2 text-sm text-ink/70 hover:text-destructive"
            >
              Einzahlung entfernen
            </Button>
          )}
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`${resolution.title}: ${formatChf(plan.saved)} von ${formatChf(goal)} gespart, ${plan.percent} %. ${outlook}. Tippen, um die Einzahlung für ${month} einzutragen.`}
          className="flex min-h-28 w-full flex-col gap-3 rounded-2xl p-4 pr-14 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-summit/35 text-summit">
              <CategoryIcon category={resolution.category} className="size-5" />
            </span>
            <span className="font-title text-2xl leading-tight break-words">{resolution.title}</span>
          </span>
          {resolution.plan_text && <PlanLine plan={resolution.plan_text} />}
          <span className="relative block">
            <ProgressBar value={plan.saved} max={goal} label={`${plan.percent} % des Sparziels`} />
            {[25, 50, 75].map((m) => (
              <span
                key={m}
                aria-hidden
                className="absolute top-0 h-2.5 w-px bg-snow/70"
                style={{ left: `${m}%` }}
              />
            ))}
          </span>
          <span className="text-sm">
            <span className="font-semibold text-summit">{formatChf(plan.saved)}</span>
            <span className="text-muted-foreground">
              {" "}
              von {formatChf(goal)} · <span className="whitespace-nowrap">{plan.percent} %</span>
            </span>
          </span>
          <span className={cn("text-sm", reached ? "font-medium text-summit" : "text-ink/90")}>{outlook}</span>
          <span className="text-xs text-muted-foreground">
            {thisMonth > 0
              ? `Im ${month}: ${formatChf(thisMonth)} eingezahlt ✓`
              : `Im ${month} noch nichts eingetragen – tipp, um einzutragen`}
          </span>
        </button>
      )}
      <Sparks bursts={bursts} />
      <DetailLink id={resolution.id} title={resolution.title} />
    </div>
  );
}
