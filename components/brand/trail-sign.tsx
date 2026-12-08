import { cn } from "@/lib/utils";

// Yellow hiking signpost pointing to the summit, e.g. "Gipfel 2027".
// Decorative: the text is repeated elsewhere for screen readers.
export function TrailSign({
  title,
  detail,
  className,
}: {
  title: string;
  detail?: string;
  className?: string;
}) {
  return (
    <div aria-hidden className={cn("flex flex-col items-center drop-shadow-[0_6px_10px_rgb(27_42_51/0.3)]", className)}>
      <div
        className="flex items-center gap-3 bg-sign py-1.5 pr-7 pl-3 text-ink"
        style={{ clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 0 100%)" }}
      >
        <span className="trail-marker h-6 w-2.5 shrink-0 rounded-[2px]" />
        <span className="flex flex-col leading-none">
          <span className="font-title text-xl tracking-wide whitespace-nowrap uppercase">{title}</span>
          {detail && <span className="label-caps mt-0.5 text-[0.6rem] whitespace-nowrap">{detail}</span>}
        </span>
      </div>
      <span className="h-5 w-1.5 rounded-b-sm bg-ink/60" />
    </div>
  );
}
