// Fixed morning landscape behind every page: drifting clouds, layered
// ranges and the summit of 2027 with a flag. A dotted trail climbs from the
// valley to the top. Static SVG, decorative only.

const TREES = [
  [70, 548, 1], [104, 556, 0.8], [132, 544, 1.2], [1250, 540, 1.1], [1290, 552, 0.85], [1330, 538, 1.25], [1372, 550, 0.9],
] as const;

function Tree({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <path
      d={`M${x} ${y - 34 * s} L${x + 11 * s} ${y - 12 * s} L${x + 6 * s} ${y - 12 * s} L${x + 14 * s} ${y} L${x - 14 * s} ${y} L${x - 6 * s} ${y - 12 * s} L${x - 11 * s} ${y - 12 * s} Z`}
      fill="#2f6b4f"
      fillOpacity="0.35"
    />
  );
}

export function MountainScape() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Contour lines like on a hiking map */}
      <svg className="absolute inset-x-0 top-0 h-[60vh] w-full opacity-[0.09]" preserveAspectRatio="none" viewBox="0 0 1440 600">
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            d={`M-20 ${60 + i * 58} C 240 ${20 + i * 58}, 420 ${110 + i * 58}, 720 ${60 + i * 58} S 1180 ${10 + i * 58}, 1460 ${70 + i * 58}`}
            fill="none"
            stroke="#1b2a33"
            strokeWidth={i % 4 === 0 ? 1.6 : 0.8}
          />
        ))}
      </svg>

      {/* Clouds */}
      {[
        { top: "9%", left: "8%", w: "16rem", duration: "70s", delay: "0s" },
        { top: "18%", left: "58%", w: "22rem", duration: "90s", delay: "-30s" },
      ].map((c, i) => (
        <div
          key={i}
          className="absolute h-14 rounded-full bg-white/70 blur-2xl"
          style={{
            top: c.top,
            left: c.left,
            width: c.w,
            animation: `cloud-drift ${c.duration} ease-in-out ${c.delay} infinite alternate`,
          }}
        />
      ))}

      <svg
        className="absolute inset-x-0 bottom-0 h-[48vh] min-h-72 w-full"
        viewBox="0 0 1440 600"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <linearGradient id="ms-summit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a7bcc8" />
            <stop offset="100%" stopColor="#d5e0e5" />
          </linearGradient>
          <linearGradient id="ms-meadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e7ebe4" />
            <stop offset="100%" stopColor="#f6f3ec" />
          </linearGradient>
        </defs>

        {/* Morning sun behind the range */}
        <circle cx="1130" cy="150" r="46" fill="#f6c48a" fillOpacity="0.45" />

        {/* Far range */}
        <path
          d="M0 330 L120 250 L210 290 L330 180 L430 260 L520 220 L640 300 L760 200 L860 260 L960 230 L1100 150 L1220 240 L1330 190 L1440 250 V600 H0 Z"
          fill="#dde7ec"
        />

        {/* The summit of 2027 */}
        <path d="M520 600 L760 330 L850 250 L960 90 L1040 200 L1100 180 L1240 330 L1440 470 V600 Z" fill="url(#ms-summit)" />
        <path d="M960 90 L1040 200 L1100 180 L1240 330 L1440 470 V600 H1010 Z" fill="#1b2a33" fillOpacity="0.05" />
        <path d="M902 172 L960 90 L1012 164 L992 176 L976 160 L956 184 L934 166 Z" fill="#ffffff" />
        <path d="M1078 196 L1100 180 L1128 214 L1110 210 L1096 222 Z" fill="#ffffff" fillOpacity="0.9" />

        {/* Mid range on the left */}
        <path d="M0 470 L120 380 L230 430 L360 340 L470 420 L560 390 L660 460 L760 600 H0 Z" fill="#cad8df" />
        <path d="M330 362 L360 340 L392 366 L374 372 L360 360 L346 374 Z" fill="#ffffff" fillOpacity="0.9" />

        {/* Trail from the valley to the top */}
        <path
          d="M300 600 C 430 540, 640 560, 700 470 S 800 380, 860 320 S 915 210, 958 98"
          fill="none"
          stroke="#b93a1e"
          strokeOpacity="0.55"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="0.5 14"
        />

        {/* Flag on the summit */}
        <line x1="960" y1="92" x2="960" y2="44" stroke="#1b2a33" strokeOpacity="0.7" strokeWidth="3" />
        <path className="animate-flag" d="M961 44 L1000 54 L961 64 Z" fill="#b93a1e" />
        <text x="1008" y="66" fill="#1b2a33" fillOpacity="0.55" fontSize="20" fontFamily="ui-monospace, monospace" letterSpacing="3">
          2027
        </text>

        {/* Meadow in front */}
        <path d="M0 520 C 240 470, 420 545, 700 505 S 1180 470, 1440 520 V600 H0 Z" fill="url(#ms-meadow)" />
        {TREES.map(([x, y, s], i) => (
          <Tree key={i} x={x} y={y} s={s} />
        ))}
      </svg>
    </div>
  );
}
