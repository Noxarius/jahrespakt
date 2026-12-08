"use client";

import { useActionState, useState } from "react";
import { TriangleAlert } from "lucide-react";

import { deleteAccount, type DeleteAccountState } from "@/app/(app)/actions/account";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: DeleteAccountState = { status: "idle", message: "" };
const WORD = "LÖSCHEN";

// Removes this app's data from the browser (e.g. celebrated milestones).
function clearLocalData() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith("jahrespakt:"))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // Storage blocked: nothing stored.
  }
}

export function DeleteAccountForm() {
  const [state, formAction, pending] = useActionState(deleteAccount, initialState);
  const [value, setValue] = useState("");
  const confirmed = value.trim() === WORD;

  return (
    <form action={formAction} onSubmit={() => confirmed && clearLocalData()} className="flex flex-col gap-3" noValidate>
      <p className="flex items-start gap-2 text-sm text-cream/85">
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
        Dein Konto, alle Vorsätze, Check-ins und Neustarts werden endgültig gelöscht. Das lässt sich nicht
        rückgängig machen. Tipp: Exportiere vorher deine Daten.
      </p>
      <Label htmlFor="confirm-delete">
        Tippe <span className="font-mono font-semibold text-cream">{WORD}</span> ein, um zu bestätigen
      </Label>
      <Input
        id="confirm-delete"
        name="confirm"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        aria-describedby={state.status === "error" ? "delete-error" : undefined}
        className="h-12 bg-night/60 px-4 font-mono text-base tracking-widest md:text-base"
      />
      {state.status === "error" && (
        <p id="delete-error" role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <Button
        type="submit"
        variant="destructive"
        disabled={!confirmed || pending}
        className="h-12 text-base font-semibold"
      >
        {pending ? "Wird gelöscht …" : "Konto endgültig löschen"}
      </Button>
    </form>
  );
}
