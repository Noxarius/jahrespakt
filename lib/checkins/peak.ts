import { SUMMIT_M } from "./altitude";

// The altitude shown everywhere: never below the highest point reached.
// A new resolution or a changed goal can lower the calculated altitude,
// but not the one you see. Per-resolution progress bars stay unchanged.
export function displayedAltitude(calculated: number, peak: number) {
  return Math.min(SUMMIT_M, Math.max(calculated, peak, 0));
}

// The new peak to store, or null if nothing changes.
export function nextPeak(calculated: number, peak: number) {
  const value = Math.min(SUMMIT_M, Math.round(calculated));
  return value > peak ? value : null;
}
