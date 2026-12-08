"use client";

import { useActionState, useState } from "react";
import { Pencil } from "lucide-react";

import { saveDeposit } from "@/app/(app)/actions/checkins";
import { announceStamps } from "@/lib/stamps/events";
import { ProgressBar } from "@/components/today/progress-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatChf } from "@/lib/format";
import { periodTitle } from "@/lib/periods";
import type { DepositState } from "@/lib/validation/checkin";

type Row = { start: string; amount: number };

const initialState: DepositState = { status: "idle", message: "" };

function MonthRow({
  resolutionId,
  row,
  isCurrent,
  onSaved,
}: {
  resolutionId: string;
  row: Row;
  isCurrent: boolean;
  onSaved: (amount: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const label = periodTitle(row.start, "monthly");
  const inputId = `deposit-${row.start}`;
  const [state, formAction, pending] = useActionState(async (prev: DepositState, formData: FormData) => {
    const result = await saveDeposit(prev, formData);
    if (result.status === "success") announceStamps();
    if (result.status === "success" && result.amount !== undefined) {
      onSaved(result.amount);
      setOpen(false);
    }
    return result;
  }, initialState);

  if (!open) {
    return (
      <li className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-ink/[0.03] px-4 py-3">
        <span className="flex-1 text-sm font-medium">
          {label}
          {isCurrent && <span className="label-caps ml-2 text-summit">jetzt</span>}
        </span>
        <span className={row.amount > 0 ? "text-sm text-summit" : "text-sm text-muted-foreground"}>
          {row.amount > 0 ? formatChf(row.amount) : "–"}
        </span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Einzahlung ${label} ${row.amount > 0 ? "ändern" : "eintragen"}`}
          className="flex size-11 items-center justify-center rounded-full border border-ink/15 text-ink/80 outline-none hover:border-summit/60 hover:text-summit focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Pencil className="size-4" aria-hidden />
        </button>
      </li>
    );
  }

  return (
    <li className="rounded-2xl border border-summit/40 bg-summit/[0.07] px-4 py-3">
      <form action={formAction} className="flex flex-col gap-2" noValidate>
        <input type="hidden" name="resolutionId" value={resolutionId} />
        <input type="hidden" name="periodStart" value={row.start} />
        <Label htmlFor={inputId}>Einzahlung {label} (CHF)</Label>
        <Input
          id={inputId}
          name="amount"
          inputMode="decimal"
          autoFocus
          defaultValue={row.amount > 0 ? String(row.amount) : ""}
          className="h-12 bg-white px-4 text-base md:text-base"
        />
        {state.status === "error" && <p className="text-sm text-destructive">{state.message}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending} className="h-11 flex-1 font-semibold">
            Speichern
          </Button>
          {row.amount > 0 && (
            <Button type="submit" name="intent" value="clear" variant="outline" disabled={pending} className="h-11">
              Entfernen
            </Button>
          )}
          <Button type="button" variant="ghost" className="h-11" onClick={() => setOpen(false)}>
            Abbrechen
          </Button>
        </div>
      </form>
    </li>
  );
}

// All months since the start, newest first; every deposit can be changed.
export function SavingsHistory({
  resolutionId,
  goal,
  earlierSaved,
  current,
  rows,
}: {
  resolutionId: string;
  goal: number;
  // Deposits outside the listed months (e.g. the warm-up in December).
  earlierSaved: number;
  current: string;
  rows: Row[];
}) {
  const [amounts, setAmounts] = useState(() => Object.fromEntries(rows.map((r) => [r.start, r.amount])));
  const saved = earlierSaved + Object.values(amounts).reduce((sum, n) => sum + n, 0);
  const percent = goal > 0 ? Math.round((saved / goal) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="panel flex flex-col gap-3 rounded-3xl p-5" aria-live="polite">
        <span className="label-caps text-summit">Bisher gespart</span>
        <span className="font-title text-4xl">{formatChf(saved)}</span>
        <ProgressBar value={saved} max={goal} label={`${percent} % des Sparziels`} />
        <span className="text-sm text-muted-foreground">
          {percent} % von {formatChf(goal)}
        </span>
      </div>
      <ul className="flex flex-col gap-2">
        {rows.map((row) => (
          <MonthRow
            key={row.start}
            resolutionId={resolutionId}
            row={{ ...row, amount: amounts[row.start] ?? 0 }}
            isCurrent={row.start === current}
            onSaved={(amount) => setAmounts((a) => ({ ...a, [row.start]: amount }))}
          />
        ))}
      </ul>
    </div>
  );
}
