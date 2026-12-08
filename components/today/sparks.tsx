"use client";

// Confetti in mountain colours at the tap position. Purely decorative.
const SPARKS = Array.from({ length: 14 }, (_, i) => ({
  angle: Math.round((360 / 14) * i + (i % 2 ? 9 : -6)),
  distance: 34 + ((i * 37) % 30),
  size: i % 3 === 0 ? 5 : 3,
  warm: i % 4 !== 0,
  delay: (i % 5) * 18,
}));

// Extra, wider ring when a period goal is reached.
const BIG_SPARKS = Array.from({ length: 18 }, (_, i) => ({
  angle: Math.round((360 / 18) * i + 10),
  distance: 70 + ((i * 29) % 40),
  size: i % 2 === 0 ? 4 : 6,
  warm: i % 3 !== 0,
  delay: 60 + (i % 6) * 25,
}));

const CONFETTI = ["#b93a1e", "#f2c230", "#2f6b4f", "#e9893b", "#7fa4b8"];

export type Burst = { id: number; x: number; y: number; big?: boolean };

export function Sparks({ bursts }: { bursts: Burst[] }) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {bursts.map((burst) => (
        <span key={burst.id} className="absolute" style={{ left: burst.x, top: burst.y }}>
          <span
            className="absolute size-16 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background: "radial-gradient(circle, rgb(233 137 59 / 30%), transparent 70%)",
              animation: "spark 0.6s ease-out both",
              ["--angle" as string]: "0deg",
              ["--distance" as string]: "0px",
            }}
          />
          {(burst.big ? [...SPARKS, ...BIG_SPARKS] : SPARKS).map((s, i) => (
            <span
              key={i}
              className={s.warm ? "absolute rounded-[1px]" : "absolute rounded-full"}
              style={{
                width: s.size,
                height: s.size,
                background: CONFETTI[(s.angle + i) % CONFETTI.length],
                animation: `spark ${burst.big ? "1s" : "0.75s"} cubic-bezier(0.15, 0.7, 0.3, 1) ${s.delay}ms both`,
                ["--angle" as string]: `${s.angle}deg`,
                ["--distance" as string]: `-${s.distance}px`,
              }}
            />
          ))}
        </span>
      ))}
    </span>
  );
}
