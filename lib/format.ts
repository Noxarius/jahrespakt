// Swiss number formats with a straight apostrophe as thousands separator,
// e.g. CHF 1'250.00 (Intl would use a typographic ’ instead).

function groupThousands(integerPart: string) {
  return integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
}

export function formatChf(amount: number) {
  const [integerPart, decimals] = Math.abs(amount).toFixed(2).split(".");
  const sign = amount < 0 ? "-" : "";
  return `CHF ${sign}${groupThousands(integerPart)}.${decimals}`;
}

// Whole francs without decimals, e.g. CHF 5'000 (for titles).
export function formatChfShort(amount: number) {
  return `CHF ${groupThousands(Math.round(amount).toString())}`;
}

// Altitude on the way to the summit, e.g. 1'240 m.
export function formatMeters(metres: number) {
  return `${groupThousands(Math.round(metres).toString())} m`;
}
