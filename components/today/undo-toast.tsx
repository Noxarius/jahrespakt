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
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      {toast && (
        <div className="animate-rise pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl border border-amber-glow/30 bg-night/90 px-4 py-3 text-cream shadow-[0_10px_40px_-10px_rgb(255_181_71/0.4)] backdrop-blur-xl">
          <span className="flex-1 text-sm">{toast.message}</span>
          {toast.onUndo && (
            <Button
              type="button"
              variant="ghost"
              className="label-caps h-10 px-3 text-amber-glow hover:bg-amber-glow/15 hover:text-amber-glow"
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
