import type { SpecialMotif } from "@/lib/stamps/catalog";

// Line drawings for the special stamps (viewBox 0 0 100 100, centre area).
// Stroke colour comes from the parent (currentColor).
export function SpecialMotifArt({ motif }: { motif: SpecialMotif }) {
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 3.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  switch (motif) {
    case "pact":
      return (
        <g {...line}>
          <path d="M28 70 L50 38 L72 70 Z" />
          <path d="M50 38 V22" />
          <path d="M50 22 L64 27 L50 32" fill="currentColor" />
        </g>
      );
    case "step":
      return (
        <g fill="currentColor">
          <ellipse cx="40" cy="58" rx="8" ry="13" transform="rotate(-12 40 58)" />
          <circle cx="36" cy="38" r="3.4" />
          <ellipse cx="61" cy="46" rx="8" ry="13" transform="rotate(12 61 46)" />
          <circle cx="65" cy="26" r="3.4" />
        </g>
      );
    case "restart":
      return (
        <g {...line}>
          <path d="M50 74 V42" />
          <path d="M50 52 C36 52 30 42 30 32 C42 32 50 38 50 52 Z" />
          <path d="M50 46 C62 46 70 36 70 26 C58 26 50 32 50 46 Z" />
          <path d="M34 74 H66" />
        </g>
      );
    case "rest":
      return (
        <g {...line}>
          <path d="M24 72 L50 30 L76 72 Z" />
          <path d="M50 30 V72 M42 72 L50 54 L58 72" />
          <path d="M70 26 l3 -6 l3 6" strokeWidth="2.4" />
        </g>
      );
    case "backfill":
      return (
        <g {...line}>
          <path d="M30 70 L34 56 L62 28 L72 38 L44 66 Z" />
          <path d="M56 34 L66 44 M30 70 L44 66" />
          <path d="M28 78 H72" strokeDasharray="2 6" />
        </g>
      );
    case "piggy":
      return (
        <g {...line}>
          <ellipse cx="50" cy="54" rx="22" ry="16" />
          <path d="M38 42 L36 32 L46 39" />
          <path d="M72 52 H78 M40 69 V76 M60 69 V76" />
          <path d="M45 36 H55" strokeWidth="4" />
          <circle cx="60" cy="50" r="1.8" fill="currentColor" />
        </g>
      );
    case "letter":
      return (
        <g {...line}>
          <rect x="24" y="32" width="52" height="36" rx="3" />
          <path d="M24 34 L50 54 L76 34" />
          <circle cx="50" cy="56" r="7" fill="currentColor" />
        </g>
      );
    case "quitters":
      return (
        <g {...line}>
          <rect x="26" y="28" width="48" height="46" rx="4" />
          <path d="M26 40 H74 M38 22 V32 M62 22 V32" />
          <path d="M38 57 L47 66 L63 49" strokeWidth="4" />
        </g>
      );
    case "january":
      return (
        <g {...line}>
          {[0, 60, 120].map((a) => (
            <g key={a} transform={`rotate(${a} 50 50)`}>
              <path d="M50 24 V76" />
              <path d="M43 31 L50 38 L57 31 M43 69 L50 62 L57 69" />
            </g>
          ))}
        </g>
      );
    case "journal":
      return (
        <g {...line}>
          <path d="M50 34 C42 28 32 28 24 30 V70 C32 68 42 68 50 74 C58 68 68 68 76 70 V30 C68 28 58 28 50 34 Z" />
          <path d="M50 34 V74" />
          <path d="M31 42 H43 M31 50 H43 M57 42 H69" strokeWidth="2.2" />
        </g>
      );
  }
}
