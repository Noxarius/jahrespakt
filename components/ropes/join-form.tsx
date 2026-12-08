"use client";

import { useActionState } from "react";
import { Link2 } from "lucide-react";

import { joinRope } from "@/app/(app)/actions/ropes";
import { Button } from "@/components/ui/button";
import type { RopeFormState } from "@/lib/validation/ropes";

import { DisplayNameField } from "./display-name-field";

const initialState: RopeFormState = { status: "idle", message: "" };

export function JoinForm({ token, displayName }: { token: string; displayName: string }) {
  const [state, formAction, pending] = useActionState(joinRope, initialState);
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <DisplayNameField defaultValue={displayName} />
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <Button type="submit" disabled={pending} className="h-12 text-base font-semibold">
        <Link2 aria-hidden />
        {pending ? "Du wirst eingebunden …" : "Ins Seil einbinden"}
      </Button>
    </form>
  );
}
