import { InteractiveStars } from "./interactive-stars";

// Fixed New Year's Eve sky behind every page: stars, moon, shooting stars,
// a warm horizon and film grain. Pure CSS/SVG, deterministic (no hydration
// mismatch), decorative only.

type Star = { x: number; y: number; r: number; warm: boolean; delay: number; duration: number; max: number };

// Small seeded PRNG so the sky looks the same on server and client.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeStars(count: number): Star[] {
  const rand = mulberry32(2027);
  return Array.from({ length: count }, () => {
    const big = rand() > 0.9;
    return {
      x: Math.round(rand() * 1000) / 10,
      y: Math.round(rand() ** 1.4 * 1000) / 10, // denser towards the top
      r: big ? 1.3 + rand() * 1.1 : 0.4 + rand() * 0.8,
      warm: rand() > 0.84,
      delay: Math.round(rand() * 80) / 10,
      duration: 2.5 + Math.round(rand() * 50) / 10,
      max: 0.55 + rand() * 0.45,
    };
  });
}

const STARS = makeStars(110);

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.85  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

export function NightSky() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Moon: big, almost transparent, top right */}
      <div
        className="absolute -top-24 -right-28 size-[22rem] rounded-full sm:-top-32 sm:-right-24 sm:size-[30rem]"
        style={{
          background:
            "radial-gradient(circle at 38% 38%, rgb(255 246 225 / 16%), rgb(243 233 210 / 7%) 45%, rgb(243 233 210 / 2%) 68%, transparent 70%)",
          boxShadow: "0 0 120px 40px rgb(243 233 210 / 5%), inset -30px -20px 80px rgb(11 16 38 / 35%)",
          animation: "moon-breathe 12s ease-in-out infinite",
        }}
      >
        <div className="absolute top-[30%] left-[52%] size-12 rounded-full bg-cream/[0.035]" />
        <div className="absolute top-[55%] left-[30%] size-8 rounded-full bg-cream/[0.03]" />
        <div className="absolute top-[42%] left-[66%] size-5 rounded-full bg-cream/[0.03]" />
      </div>

      {/* Stars */}
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <defs>
          <radialGradient id="star-glow">
            <stop offset="0%" stopColor="#fff8e8" />
            <stop offset="100%" stopColor="#fff8e8" stopOpacity="0" />
          </radialGradient>
        </defs>
        {STARS.map((star, i) => (
          <circle
            key={i}
            cx={`${star.x}%`}
            cy={`${star.y}%`}
            r={star.r}
            fill={star.warm ? "#ffb547" : "#f3e9d2"}
            className="motion-reduce:!animate-none"
            style={
              {
                "--star-max": star.max,
                "--star-min": star.max * 0.3,
                opacity: star.max * 0.8,
                transformOrigin: `${star.x}% ${star.y}%`,
                transformBox: "fill-box",
                animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
                filter: star.r > 1.2 ? `drop-shadow(0 0 3px ${star.warm ? "#ffb547" : "#fff8e8"})` : undefined,
              } as React.CSSProperties
            }
          />
        ))}
      </svg>

      {/* Stars that react to the pointer */}
      <InteractiveStars />

      {/* Shooting stars */}
      {[
        { top: "8%", left: "92%", delay: "4s", duration: "14s" },
        { top: "22%", left: "70%", delay: "11s", duration: "19s" },
      ].map((s, i) => (
        <span
          key={i}
          className="absolute h-px w-28 rounded-full"
          style={{
            top: s.top,
            left: s.left,
            background: "linear-gradient(90deg, #fff8e8, rgb(255 181 71 / 60%) 30%, transparent)",
            boxShadow: "0 0 6px rgb(255 248 232 / 80%)",
            opacity: 0,
            animation: `shooting-star ${s.duration} linear ${s.delay} infinite`,
          }}
        />
      ))}

      {/* Warm horizon, like distant fireworks over the lake */}
      <div
        className="absolute inset-x-0 bottom-0 h-[38vh]"
        style={{
          background:
            "radial-gradient(70% 100% at 20% 100%, rgb(255 138 61 / 14%), transparent 70%), radial-gradient(60% 90% at 85% 100%, rgb(255 181 71 / 10%), transparent 70%)",
        }}
      />

      {/* Film grain for warmth */}
      <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
    </div>
  );
}
