"use client";

import { Button } from "@/components/ui/button";

export type Toast = {
  id: number;
  message: string;
  onUndo?: () => void;
};

// Short confirmation at the bottom of the screen, optionally with undo.
export function UndoToast({ toast, onClose }: { toast: Toast | null; onClose: () => void }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      {toast && (
        <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl bg-foreground px-4 py-3 text-background shadow-lg">
          <span className="flex-1 text-sm">{toast.message}</span>
          {toast.onUndo && (
            <Button
              type="button"
              variant="ghost"
              className="h-10 px-3 text-sm font-semibold text-background hover:bg-background/15 hover:text-background"
              onClick={() => {
                toast.onUndo?.();
                onClose();
              }}
            >
              Rückgängig
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
