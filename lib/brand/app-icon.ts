// The app icon: a wax seal with a golden star on the night sky. No text,
// so no font is needed to render it. One SVG for the favicon and all PNGs.

function sealPath(points: number, radius: number) {
  let seed = 7;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const coords = Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * Math.PI * 2;
    const r = radius + rand() * radius * 0.08 - (i % 3 === 0 ? radius * 0.03 : 0);
    return [50 + Math.cos(angle) * r, 50 + Math.sin(angle) * r];
  });
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = "";
  coords.forEach((point, i) => {
    const next = coords[(i + 1) % coords.length];
    const m = mid(point, next);
    if (i === 0) d += `M${mid(coords[coords.length - 1], point).join(",")}`;
    d += `Q${point.map((n) => n.toFixed(2)).join(",")} ${m.map((n) => n.toFixed(2)).join(",")}`;
  });
  return `${d}Z`;
}

// `maskable`: the seal stays inside the 80 % safe zone (Android crops it).
export function appIconSvg({ maskable = false }: { maskable?: boolean } = {}) {
  const scale = maskable ? 0.72 : 0.9;
  const r = 46 * scale;
  const star = 22 * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <radialGradient id="sky" cx="50%" cy="35%" r="75%">
      <stop offset="0%" stop-color="#1A2350"/>
      <stop offset="100%" stop-color="#0B1026"/>
    </radialGradient>
    <radialGradient id="wax" cx="38%" cy="32%" r="75%">
      <stop offset="0%" stop-color="#C0392B"/>
      <stop offset="55%" stop-color="#8E1B1B"/>
      <stop offset="100%" stop-color="#5A0F0F"/>
    </radialGradient>
    <radialGradient id="gold" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#FFE3A6"/>
      <stop offset="100%" stop-color="#FFB547"/>
    </radialGradient>
  </defs>
  <rect width="100" height="100" fill="url(#sky)"/>
  <path d="${sealPath(22, r)}" fill="url(#wax)"/>
  <circle cx="50" cy="50" r="${(r * 0.72).toFixed(2)}" fill="none" stroke="#F3E9D2" stroke-opacity="0.35" stroke-width="${(1.6 * scale).toFixed(2)}"/>
  <path transform="translate(${50 - star} ${50 - star}) scale(${((star * 2) / 24).toFixed(3)})" fill="url(#gold)" d="M12 1.5c.6 4.9 2.6 8.9 10.5 10.5-7.9 1.6-9.9 5.6-10.5 10.5C11.4 17.6 9.4 13.6 1.5 12 9.4 10.4 11.4 6.4 12 1.5Z"/>
</svg>`;
}
