// Switchback trail up the panorama mountain (viewBox 360 × 240). The y of
// the points falls strictly, so every altitude maps to exactly one point.
export const BASE_Y = 232;
export const TOP_Y = 32;

export const ROUTE: [number, number][] = [
  [24, 232], [196, 214], [92, 190], [222, 170], [122, 148],
  [236, 128], [176, 106], [244, 86], [222, 64], [250, 32],
];

const lengths = ROUTE.slice(1).map(([x, y], i) => Math.hypot(x - ROUTE[i][0], y - ROUTE[i][1]));
const TOTAL = lengths.reduce((a, b) => a + b, 0);

export const ROUTE_D = ROUTE.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

export function altitudeY(share: number) {
  return BASE_Y - Math.min(1, Math.max(0, share)) * (BASE_Y - TOP_Y);
}

// Point on the trail at a share of the climb (0 = valley, 1 = summit) and
// the share of the trail's length walked to get there.
export function pointAt(share: number) {
  const y = altitudeY(share);
  let walked = 0;
  for (let i = 1; i < ROUTE.length; i++) {
    const [x0, y0] = ROUTE[i - 1];
    const [x1, y1] = ROUTE[i];
    if (y >= y1) {
      const t = y0 === y1 ? 0 : (y0 - y) / (y0 - y1);
      return { x: x0 + (x1 - x0) * t, y, walked: (walked + lengths[i - 1] * t) / TOTAL };
    }
    walked += lengths[i - 1];
  }
  const [x, last] = ROUTE[ROUTE.length - 1];
  return { x, y: last, walked: 1 };
}
