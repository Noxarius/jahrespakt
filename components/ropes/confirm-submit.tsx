"use client";

import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

// Two-step submit for leaving, removing and dissolving: no browser dialog.
export function ConfirmSubmit({
  action,
  fields,
  label,
  confirmText,
  confirmLabel,
  icon,
}: {
  action: (formData: FormData) => Promise<void>;
  fields: Record<string, string>;
  label: string;
  confirmText: string;
  confirmLabel: string;
  icon?: ReactNode;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <Button type="button" variant="outline" onClick={() => setAsking(true)} className="h-11 self-start rounded-full px-4">
        {icon}
        {label}
      </Button>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 p-3">
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <p role="alert" className="text-sm">
        {confirmText}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="destructive" className="h-11 px-4">
          {confirmLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setAsking(false)} className="h-11 px-4">
          Abbrechen
        </Button>
      </div>
    </form>
  );
}
