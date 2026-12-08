import { MountainMotion } from "./mountain-motion";

// Fixed morning landscape behind every page: contour lines, drifting
// clouds, layered ranges in morning haze and the summit of 2027 glowing in
// the first light. A dotted trail climbs to the flag. Each layer moves with
// the pointer at its own depth (parallax); snow swirls around the cursor.
// Decorative only.

const TREES = [
  [70, 548, 1], [104, 556, 0.8], [132, 544, 1.2], [180, 556, 0.7],
  [1210, 552, 0.75], [1250, 540, 1.1], [1290, 552, 0.85], [1330, 538, 1.25], [1372, 550, 0.9],
] as const;

// Parallax offset of a layer; --mx / --my run from -1 to 1 (set by MountainMotion).
function depth(factor: number): React.CSSProperties {
  return {
    transform: `translate(calc(var(--mx, 0) * ${-14 * factor}px), calc(var(--my, 0) * ${-6 * factor}px))`,
    willChange: "transform",
  };
}

function Tree({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <path
      d={`M${x} ${y - 34 * s} L${x + 11 * s} ${y - 12 * s} L${x + 6 * s} ${y - 12 * s} L${x + 14 * s} ${y} L${x - 14 * s} ${y} L${x - 6 * s} ${y - 12 * s} L${x - 11 * s} ${y - 12 * s} Z`}
      fill="#2f6b4f"
      fillOpacity="0.42"
    />
  );
}

export function MountainScape() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Contour lines like on a hiking map */}
      <div className="absolute inset-x-[-4%] top-0 h-[60vh]" style={depth(0.25)}>
        <svg className="h-full w-full opacity-[0.09]" preserveAspectRatio="none" viewBox="0 0 1440 600">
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
      </div>

      {/* Clouds */}
      <div className="absolute inset-0" style={depth(0.6)}>
        {[
          { top: "9%", left: "8%", w: "16rem", duration: "70s", delay: "0s" },
          { top: "18%", left: "58%", w: "22rem", duration: "90s", delay: "-30s" },
          { top: "30%", left: "30%", w: "12rem", duration: "80s", delay: "-50s" },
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
      </div>

      <svg
        className="absolute inset-x-[-3%] bottom-0 h-[48vh] min-h-72 w-[106%]"
        viewBox="0 0 1440 600"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <linearGradient id="ms-summit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a3b9c6" />
            <stop offset="100%" stopColor="#d3dfe5" />
          </linearGradient>
          <linearGradient id="ms-glow" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f3a077" stopOpacity="0.55" />
            <stop offset="60%" stopColor="#f3b98f" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#f3b98f" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ms-haze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ms-meadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e5eae2" />
            <stop offset="100%" stopColor="#f6f3ec" />
          </linearGradient>
          <radialGradient id="ms-sun">
            <stop offset="0%" stopColor="#ffd9a8" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#f6c48a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#f6c48a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Morning sun with a soft halo */}
        <g style={depth(0.35)}>
          <circle cx="1130" cy="150" r="120" fill="url(#ms-sun)" />
          <circle cx="1130" cy="150" r="40" fill="#f9cf98" fillOpacity="0.8" />
        </g>

        {/* Far range in morning haze */}
        <g style={depth(0.7)}>
          <path
            d="M-60 330 L120 250 L210 290 L330 180 L430 260 L520 220 L640 300 L760 200 L860 260 L960 230 L1100 150 L1220 240 L1330 190 L1500 250 V600 H-60 Z"
            fill="#dce6eb"
          />
          <path d="M300 204 L330 180 L356 200 L340 206 L330 198 L318 210 Z M740 216 L760 200 L784 220 L770 222 Z M1080 166 L1100 150 L1124 172 L1108 174 Z" fill="#ffffff" fillOpacity="0.85" />
          <rect x="-60" y="230" width="1560" height="200" fill="url(#ms-haze)" />
        </g>

        {/* The summit of 2027, first light on its eastern face */}
        <g style={depth(1.1)}>
          <path d="M520 600 L760 330 L850 250 L960 90 L1040 200 L1100 180 L1240 330 L1500 490 V600 Z" fill="url(#ms-summit)" />
          <path d="M960 90 L1040 200 L1100 180 L1240 330 L1500 490 V600 H1010 Z" fill="url(#ms-glow)" />
          <path d="M960 90 L900 330 L830 600 H520 L760 330 L850 250 Z" fill="#1b2a33" fillOpacity="0.06" />
          <path d="M902 172 L960 90 L1012 164 L992 176 L976 160 L956 184 L934 166 Z" fill="#ffffff" />
          <path d="M1078 196 L1100 180 L1128 214 L1110 210 L1096 222 Z" fill="#ffffff" fillOpacity="0.9" />
          <path d="M960 90 L1040 200 L1100 180 L1240 330" fill="none" stroke="#fff6ec" strokeOpacity="0.8" strokeWidth="2" strokeLinejoin="round" />

          {/* Trail from the valley to the top */}
          <path
            d="M300 600 C 430 540, 640 560, 700 470 S 800 380, 860 320 S 915 210, 958 98"
            fill="none"
            stroke="#b93a1e"
            strokeOpacity="0.6"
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
          <rect x="400" y="380" width="1100" height="160" fill="url(#ms-haze)" opacity="0.6" />
        </g>

        {/* Mid range on the left */}
        <g style={depth(1.7)}>
          <path d="M-60 470 L120 380 L230 430 L360 340 L470 420 L560 390 L660 460 L760 640 H-60 Z" fill="#c6d5dc" />
          <path d="M360 340 L470 420 L560 390 L660 460 L700 560 L520 470 Z" fill="#f3b98f" fillOpacity="0.12" />
          <path d="M330 362 L360 340 L392 366 L374 372 L360 360 L346 374 Z" fill="#ffffff" fillOpacity="0.9" />
          <path d="M120 380 L230 430 L360 340 L470 420" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.5" />
        </g>

        {/* Meadow in front */}
        <g style={depth(2.6)}>
          <path d="M-60 520 C 240 470, 420 545, 700 505 S 1180 470, 1500 520 V640 H-60 Z" fill="url(#ms-meadow)" />
          {TREES.map(([x, y, s], i) => (
            <Tree key={i} x={x} y={y} s={s} />
          ))}
        </g>
      </svg>

      <MountainMotion />
    </div>
  );
}
