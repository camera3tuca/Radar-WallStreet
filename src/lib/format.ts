export function formatUsdCurrency(amount: number): string {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Keep alias for compatibility with existing callers
export const formatBrlCurrency = formatUsdCurrency;

export function formatInstrumentPrice(
  amount: number,
  currency: "USD" | "BRL" = "USD",
): string {
  void currency;
  return formatUsdCurrency(amount);
}

export function formatSignedPct(pct: number, decimals = 2): string {
  const abs = Math.abs(pct).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (pct > 0) return `+${abs}%`;
  if (pct < 0) return `-${abs}%`;
  return `${abs}%`;
}

export function formatDecimal(val: number, decimals = 2): string {
  return val.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCompactVolume(val: number): string {
  if (val >= 1_000_000_000) {
    return `$${(val / 1_000_000_000).toLocaleString("en-US", { maximumFractionDigits: 2 })}B`;
  }
  if (val >= 1_000_000) {
    return `$${(val / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 1 })}M`;
  }
  return formatUsdCurrency(val);
}
