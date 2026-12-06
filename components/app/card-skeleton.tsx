// Loading placeholder shaped like the real cards (perceived performance).
export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label="Wird geladen">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="glass flex animate-pulse flex-col gap-3 rounded-3xl p-4">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-cream/10" />
            <div className="h-5 w-2/3 rounded-full bg-cream/10" />
          </div>
          <div className="h-2.5 w-full rounded-full bg-cream/10" />
          <div className="h-3 w-1/3 rounded-full bg-cream/10" />
        </div>
      ))}
    </div>
  );
}
