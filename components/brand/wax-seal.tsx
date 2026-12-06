import { cn } from "@/lib/utils";

// Wax seal with an uneven, poured edge and an embossed inner ring.
// Decorative unless a label is given.

function sealPath(points: number, seed: number) {
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const coords = Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * Math.PI * 2;
    const radius = 46 + rand() * 4 - (i % 3 === 0 ? 1.5 : 0);
    return [50 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius];
  });
  // Smooth closed curve through the points (quadratic midpoints).
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = "";
  coords.forEach((point, i) => {
    const next = coords[(i + 1) % coords.length];
    const m = mid(point, next);
    d += i === 0 ? `M ${mid(coords[coords.length - 1], point).join(" ")} ` : "";
    d += `Q ${point[0].toFixed(2)} ${point[1].toFixed(2)} ${m[0].toFixed(2)} ${m[1].toFixed(2)} `;
  });
  return `${d}Z`;
}

const EDGE = sealPath(28, 7);

export function WaxSeal({
  text = "J",
  label,
  className,
  textClassName,
}: {
  text?: string;
  label?: string;
  className?: string;
  textClassName?: string;
}) {
  const id = `seal-${text.replace(/\W/g, "")}`;
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn("drop-shadow-[0_6px_14px_rgb(0_0_0/0.55)]", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <radialGradient id={`${id}-wax`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#c43a32" />
          <stop offset="45%" stopColor="#8e1b1b" />
          <stop offset="100%" stopColor="#4a0b0e" />
        </radialGradient>
        <radialGradient id={`${id}-shine`} cx="35%" cy="28%" r="40%">
          <stop offset="0%" stopColor="#ffd2b8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffd2b8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={EDGE} fill={`url(#${id}-wax)`} />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#3d070a" strokeOpacity="0.55" strokeWidth="2.2" />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#e0705f" strokeOpacity="0.35" strokeWidth="0.8" transform="translate(-0.6 -0.6)" />
      <circle cx="50" cy="50" r="27" fill="#6d1215" fillOpacity="0.35" />
      <text
        x="50"
        y="51"
        textAnchor="middle"
        dominantBaseline="central"
        className={cn("font-title", textClassName)}
        fontSize={text.length > 2 ? 22 : 34}
        fill="#ffe0c7"
        fillOpacity="0.95"
        style={{ paintOrder: "stroke" }}
        stroke="#3d070a"
        strokeOpacity="0.7"
        strokeWidth="1.6"
      >
        {text}
      </text>
      <path d={EDGE} fill={`url(#${id}-shine)`} />
    </svg>
  );
}
