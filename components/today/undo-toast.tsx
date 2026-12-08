"use client";

import { Button } from "@/components/ui/button";

import { JournalPrompt } from "./journal-prompt";

export type Toast = {
  id: number;
  message: string;
  onUndo?: () => void;
  // After "Woche geschafft": offer one line for the Gipfelbuch.
  journal?: { resolutionId: string; periodStart: string };
};

// Short confirmation at the bottom of the screen, optionally with undo
// and, after a reached stage, an optional Gipfelbuch line.
export function UndoToast({
  toast,
  onClose,
  onHold,
}: {
  toast: Toast | null;
  onClose: () => void;
  // Keeps the toast open while the user writes.
  onHold: (held: boolean) => void;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      {toast && (
        <div className="animate-rise pointer-events-auto flex w-full max-w-md flex-col gap-2 rounded-2xl border border-ink/10 bg-ink/95 px-4 py-3 text-snow shadow-[0_14px_30px_-12px_rgb(27_42_51/0.6)] backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <span className="flex-1 text-sm">{toast.message}</span>
            {toast.onUndo && (
              <Button
                type="button"
                variant="ghost"
                className="label-caps h-10 px-3 text-sign hover:bg-white/10 hover:text-sign"
                onClick={() => {
                  toast.onUndo?.();
                  onClose();
                }}
              >
                Rückgängig
              </Button>
            )}
          </div>
          {toast.journal && (
            <JournalPrompt key={toast.id} {...toast.journal} onHold={onHold} onDone={onClose} />
          )}
        </div>
      )}
    </div>
  );
}
