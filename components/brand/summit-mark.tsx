import { cn } from "@/lib/utils";

// The Jahrespakt mark: a snowy summit with a red flag on a granite disc.
// Decorative unless a label is given.
export function SummitMark({ label, className }: { label?: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("shrink-0", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle cx="24" cy="24" r="24" fill="#1b2a33" />
      <path d="M2 36 L11 27 L16 31 L24 22 L33 30 L46 34 L46 40 L2 40 Z" fill="#4a6170" />
      <path d="M6 40 L21 17 L28 27 L32 22 L43 40 Z" fill="#8fa6b2" />
      <path d="M17.2 22.8 L21 17 L25.2 23.4 L23 24.6 L21 22.6 L19 24.4 Z" fill="#f6f3ec" />
      <path d="M30 25 L32 22 L34.8 26.4 L33 27 L31.6 25.8 Z" fill="#f6f3ec" />
      <path d="M2 40 H46 A24 24 0 0 1 2 40 Z" fill="#2f6b4f" />
      <line x1="21" y1="17.4" x2="21" y2="7.5" stroke="#f6f3ec" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M21.6 7.6 L29 9.8 L21.6 12 Z" fill="#e2502d" />
    </svg>
  );
}
