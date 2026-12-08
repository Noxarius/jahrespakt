// The app icon: a granite summit with snow and a red flag in the morning
// sky. No text, so no font is needed to render it. One SVG for the favicon
// and all PNGs.

// `maskable`: the motif stays inside the 80 % safe zone (Android crops it).
export function appIconSvg({ maskable = false }: { maskable?: boolean } = {}) {
  const scale = maskable ? 0.78 : 1;
  const shift = (50 * (1 - scale)).toFixed(2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#CFE0E8"/>
      <stop offset="100%" stop-color="#F6DFC6"/>
    </linearGradient>
  </defs>
  <rect width="100" height="100" fill="url(#sky)"/>
  <g transform="translate(${shift} ${shift}) scale(${scale})">
    <circle cx="74" cy="34" r="9" fill="#F4B677" fill-opacity="0.8"/>
    <path d="M-60 84 L18 56 L30 64 L46 50 L62 60 L160 74 V160 H-60 Z" fill="#8FA6B2"/>
    <path d="M10 88 L44 30 L58 52 L66 44 L92 88 Z" fill="#1B2A33"/>
    <path d="M35.6 44.2 L44 30 L52.4 43.4 L48 46 L44 42 L40 46.4 Z" fill="#F6F3EC"/>
    <path d="M62.6 49.6 L66 44 L70.6 51.2 L67.6 52.4 L65.4 50.4 Z" fill="#F6F3EC"/>
    <line x1="44" y1="31" x2="44" y2="13" stroke="#1B2A33" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M45 13 L59 17 L45 21 Z" fill="#C8402A"/>
    <path d="M-60 86 C 20 78, 50 90, 160 80 V160 H-60 Z" fill="#2F6B4F"/>
  </g>
</svg>`;
}
