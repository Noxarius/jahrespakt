"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";

import { saveDeposit } from "@/app/(app)/actions/checkins";
import { CategoryIcon } from "@/components/resolutions/category-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { TodayItem } from "@/lib/checkins/queries";
import { formatChf } from "@/lib/format";
import { monthName } from "@/lib/periods";
import { monthlySavingsAmount } from "@/lib/resolutions/savings";
import { cn } from "@/lib/utils";
import type { DepositState } from "@/lib/validation/checkin";

import { DetailLink } from "./detail-link";
import { ProgressBar } from "./progress-bar";
import type { Toast } from "./undo-toast";

const initialState: DepositState = { status: "idle", message: "" };

// Tap opens a field for this month's deposit (one per month, can be changed).
export function SavingsCard({
  item,
  saved,
  remainingMonths,
  onSaved,
  onToast,
}: {
  item: TodayItem;
  saved: number;
  remainingMonths: number;
  onSaved: (amount: number) => void;
  onToast: (toast: Omit<Toast, "id">) => void;
}) {
  const { resolution, periodStart } = item;
  const step = monthlySavingsAmount(Number(resolution.savings_target_chf ?? 0), remainingMonths);
  const month = monthName(periodStart);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const [state, formAction, pending] = useActionState(
    async (prev: DepositState, formData: FormData) => {
      const result = await saveDeposit(prev, formData);
      if (result.status === "success" && result.amount !== undefined) {
        onSaved(result.amount);
        setOpen(false);
        onToast({
          message:
            result.amount > 0
              ? `✓ ${formatChf(result.amount)} für ${month} gespeichert`
              : `Einzahlung für ${month} entfernt`,
        });
      }
      if (result.status === "stale") router.refresh();
      return result;
    },
    initialState,
  );

  const done = saved >= step && step > 0;
  const inputId = `deposit-${resolution.id}`;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl backdrop-blur-xl transition-all duration-500",
        done ? "glow-done border" : "glass",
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
            defaultValue={saved > 0 ? String(saved) : ""}
            placeholder={step.toFixed(2)}
            aria-describedby={`${inputId}-hint`}
            className="h-12 bg-night/60 px-4 text-base md:text-base"
          />
          <p
            id={`${inputId}-hint`}
            className={cn("text-sm", state.status === "error" ? "text-destructive" : "text-muted-foreground")}
          >
            {state.status === "error" || state.status === "stale"
              ? state.message
              : `Dein Monatsschritt: ${formatChf(step)}`}
          </p>
          <div className="flex gap-2">
            <Button type="submit" disabled={pending} className="h-12 flex-1 text-base">
              {pending ? "Speichert …" : "Speichern"}
            </Button>
            <Button type="button" variant="outline" className="h-12 text-base" onClick={() => setOpen(false)}>
              Abbrechen
            </Button>
          </div>
          {saved > 0 && (
            <Button
              type="submit"
              name="intent"
              value="clear"
              variant="ghost"
              disabled={pending}
              className="h-11 self-start px-2 text-sm text-cream/70 hover:text-destructive"
            >
              Einzahlung entfernen
            </Button>
          )}
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`${resolution.title}: ${formatChf(saved)} von ${formatChf(step)} im ${month}. Tippen, um die Einzahlung einzutragen.`}
          className="flex min-h-28 w-full flex-col gap-3 rounded-2xl p-4 pr-14 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-amber-glow/35 text-amber-glow">
              <CategoryIcon category={resolution.category} className="size-5" />
            </span>
            <span className="font-title text-2xl leading-tight break-words">{resolution.title}</span>
          </span>
          <ProgressBar value={saved} max={step} label={`${formatChf(saved)} von ${formatChf(step)}`} />
          <span className={cn("text-sm", done ? "font-medium text-amber-glow" : "text-muted-foreground")}>
            {done
              ? `${formatChf(saved)} im ${month} – Monatsschritt geschafft! 🎉`
              : saved > 0
                ? `${formatChf(saved)} von ${formatChf(step)} im ${month}`
                : `Im ${month}: ${formatChf(step)} – tipp, um einzutragen`}
          </span>
        </button>
      )}
      <DetailLink id={resolution.id} title={resolution.title} />
    </div>
  );
}
