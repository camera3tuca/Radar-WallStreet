import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatInstrumentPrice, formatSignedPct } from "@/lib/format";
import type { Currency } from "@/lib/market";

export function SignedPct({ value, className }: { value: number; className?: string }) {
  const tone = value > 0 ? "text-up" : value < 0 ? "text-down" : "text-muted";
  return (
    <span className={cn("font-mono tabular-nums font-semibold", tone, className)}>
      {formatSignedPct(value)}
    </span>
  );
}

export function PriceDisplay({
  value,
  currency = "USD",
  className,
}: {
  value: number;
  currency?: Currency;
  className?: string;
}) {
  if (!value) return <span className={cn("font-mono text-faint", className)}>—</span>;
  return (
    <span className={cn("font-mono tabular-nums", className)}>
      {formatInstrumentPrice(value, currency)}
    </span>
  );
}

export function ComparativeEquityChart({
  portfolioValues,
  benchmarkValues,
}: {
  portfolioValues: number[];
  benchmarkValues: number[];
}) {
  const all = [...portfolioValues, ...benchmarkValues];
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  const w = 480;
  const h = 112;

  function toPath(series: number[]) {
    const pts = series.map((val, idx) => {
      const x = (idx / Math.max(series.length - 1, 1)) * w;
      const y = h - ((val - min) / span) * (h - 18) - 9;
      return [x, y] as const;
    });
    return pts
      .map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`)
      .join(" ");
  }

  const mainLine = toPath(portfolioValues);
  const benchLine = toPath(benchmarkValues);
  const isPositive =
    (portfolioValues[portfolioValues.length - 1] ?? 0) >= (portfolioValues[0] ?? 0);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-28 w-full"
      role="img"
      aria-label="Radar Wall Street comparative portfolio curve versus S&P 500"
    >
      <path
        d={`${mainLine} L${w},${h} L0,${h} Z`}
        className={isPositive ? "fill-brand/12" : "fill-down/12"}
      />
      <path
        d={benchLine}
        fill="none"
        strokeWidth="1.6"
        strokeDasharray="4 4"
        className="stroke-faint"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d={mainLine}
        fill="none"
        strokeWidth="2.5"
        className={isPositive ? "stroke-brand" : "stroke-down"}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DialogModal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-bg/80 backdrop-blur-xs"
        aria-label="Close modal"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-xl border border-border-2 bg-surface p-6 sm:rounded-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold tracking-tight text-fg">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
            aria-label="Close window"
          >
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
