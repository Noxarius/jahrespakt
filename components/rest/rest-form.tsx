"use client";

import { useActionState, useState } from "react";
import { Tent } from "lucide-react";

import { addRestPeriod } from "@/app/(app)/actions/rest-periods";
import { ChoiceGroup } from "@/components/resolutions/choice-group";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { REST_REASON_LABELS, REST_REASONS, type RestReason } from "@/lib/checkins/rest";
import { announceStamps } from "@/lib/stamps/events";
import type { RestFormState } from "@/lib/validation/rest";

const initialState: RestFormState = { status: "idle", message: "" };
const REASON_OPTIONS = REST_REASONS.map((value) => ({ value, label: REST_REASON_LABELS[value] }));

export function RestForm({ today }: { today: string }) {
  const [state, formAction, pending] = useActionState(async (prev: RestFormState, formData: FormData) => {
    const result = await addRestPeriod(prev, formData);
    if (result.status === "success") announceStamps();
    return result;
  }, initialState);
  const [reason, setReason] = useState<RestReason>("ferien");
  const [startsOn, setStartsOn] = useState(today);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="rest-start">Von</Label>
          <Input
            id="rest-start"
            name="starts_on"
            type="date"
            required
            value={startsOn}
            onChange={(e) => setStartsOn(e.target.value)}
            className="h-12 bg-white px-3 text-base md:text-base"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="rest-end">Bis</Label>
          <Input
            id="rest-end"
            name="ends_on"
            type="date"
            required
            min={startsOn}
            defaultValue={startsOn}
            className="h-12 bg-white px-3 text-base md:text-base"
          />
        </div>
      </div>
      <ChoiceGroup legend="Grund (nur für dich)" name="reason" value={reason} options={REASON_OPTIONS} onChange={setReason} />
      {state.status !== "idle" && (
        <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "text-sm text-destructive" : "text-sm text-pine"}>
          {state.message}
        </p>
      )}
      <Button type="submit" disabled={pending} className="h-12 bg-pine text-base font-semibold text-white hover:bg-pine/85">
        <Tent aria-hidden />
        {pending ? "Wird eingetragen …" : "Rasttage eintragen"}
      </Button>
    </form>
  );
}
