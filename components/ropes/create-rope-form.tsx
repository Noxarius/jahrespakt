"use client";

import { useActionState } from "react";
import { Users } from "lucide-react";

import { createRope } from "@/app/(app)/actions/ropes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROPE_NAME_MAX, type RopeFormState } from "@/lib/validation/ropes";

import { DisplayNameField } from "./display-name-field";

const initialState: RopeFormState = { status: "idle", message: "" };

export function CreateRopeForm({ displayName }: { displayName: string }) {
  const [state, formAction, pending] = useActionState(createRope, initialState);
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-2">
        <Label htmlFor="rope-name">Name der Seilschaft</Label>
        <Input
          id="rope-name"
          name="name"
          maxLength={ROPE_NAME_MAX}
          placeholder="z. B. Team Morgenrot"
          required
          className="h-12 text-base"
        />
      </div>
      <DisplayNameField defaultValue={displayName} />
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <Button type="submit" disabled={pending} className="h-12 text-base font-semibold">
        <Users aria-hidden />
        {pending ? "Wird gegründet …" : "Seilschaft gründen"}
      </Button>
    </form>
  );
}
