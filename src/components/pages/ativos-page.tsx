import { useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BellRing,
  Check,
  Plus,
  Search,
  SlidersHorizontal,
  Target,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { DialogModal, PriceDisplay } from "@/components/bits";
import { cn } from "@/lib/cn";
import { formatUsdCurrency } from "@/lib/format";
import {
  B3_UNIVERSE,
  computeTechnicalDiagnostic,
  getInstrumentSnapshot,
  getMacroBenchmarks,
  getMarketRevision,
  subscribeMarket,
  type B3Instrument,
} from "@/lib/market";
import { resolveTierSpec } from "@/lib/plans";
import { useSentinelStore } from "@/lib/store";

type SortMode = "portfolio" | "gainers" | "pullbacks" | "alphabetical";

const FALLBACK_BENCHMARKS = [
  {
    id: "spx",
    name: "S&P 500 (NYSE/NASDAQ)",
    value: "6,085.40",
    change: 0.68,
    closes: [6010, 5995, 6020, 6040, 6055, 6070, 6085],
  },
  {
    id: "ndx",
    name: "NASDAQ 100 (Tech & AI)",
    value: "21,540.20",
    change: 1.14,
    closes: [21080, 21150, 21240, 21310, 21420, 21490, 21540],
  },
  {
    id: "dji",
    name: "DOW JONES INDUSTRIAL",
    value: "44,720.80",
    change: 0.41,
    closes: [44140, 44210, 44350, 44420, 44560, 44640, 44720],
  },
];

export function AtivosPage() {
  const activeTier = useSentinelStore((state) => state.activeTier);
  const monitoredTickers = useSentinelStore((state) => state.monitoredTickers);
  const custodyMap = useSentinelStore((state) => state.custodyMap);
  const enrollInstrument = useSentinelStore((state) => state.enrollInstrument);
  const unenrollInstrument = useSentinelStore(
    (state) => state.unenrollInstrument,
  );
  const updateCustodyPosition = useSentinelStore(
    (state) => state.updateCustodyPosition,
  );
  const triggerPricePushEvaluation = useSentinelStore(
    (state) => state.triggerPricePushEvaluation,
  );
  const triggerUpgradePrompt = useSentinelStore(
    (state) => state.triggerUpgradePrompt,
  );

  const [sortMode, setSortMode] = useState<SortMode>("portfolio");
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [alertModalTicker, setAlertModalTicker] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState("");

  const revision = useSyncExternalStore(
    subscribeMarket,
    getMarketRevision,
    getMarketRevision,
  );

  const tierSpec = resolveTierSpec(activeTier);

  const topBenchmarks = useMemo(() => {
    void revision;
    const live = getMacroBenchmarks();
    return FALLBACK_BENCHMARKS.map((fb) => {
      const match = live.find((b) => b.id === fb.id);
      if (!match) return fb;
      return {
        id: fb.id,
        name: fb.name,
        value: match.value,
        change: match.change,
        closes:
          match.closes && match.closes.length >= 4 ? match.closes : fb.closes,
      };
    });
  }, [revision]);

  const instruments = useMemo(() => {
    void revision;
    const base = monitoredTickers.map(getInstrumentSnapshot);
    if (sortMode === "gainers") {
      return [...base].sort((a, b) => b.changePct - a.changePct);
    }
    if (sortMode === "pullbacks") {
      return [...base].sort((a, b) => a.changePct - b.changePct);
    }
    if (sortMode === "alphabetical") {
      return [...base].sort((a, b) => a.ticker.localeCompare(b.ticker));
    }
    return base;
  }, [monitoredTickers, sortMode, revision]);

  const filteredInstruments = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return instruments;
    return instruments.filter(
      (i) =>
        i.ticker.toLowerCase().includes(q) ||
        i.companyName.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.sector.toLowerCase().includes(q),
    );
  }, [instruments, searchFilter]);

  function handleAddTicker(ticker: string) {
    const outcome = enrollInstrument(ticker);
    if (outcome === "invalid_symbol") {
      toast.error("Enter a valid US ticker symbol (e.g., NVDA, AAPL, SPY, QQQ).");
      return;
    }
    if (outcome === "duplicate") {
      toast.message(`${ticker.toUpperCase()} is already in your watchlist.`);
      return;
    }
    if (outcome === "capacity_reached") {
      setAddModalOpen(false);
      triggerUpgradePrompt(
        `Capacity of ${tierSpec.maxInstruments} tickers reached`,
        `Your current plan allows monitoring up to ${tierSpec.maxInstruments} US instruments simultaneously.`,
      );
      return;
    }
    toast.success(
      `${ticker.toUpperCase()} added to your Radar Wall Street portfolio!`,
    );
  }

  function handleRemoveAsset(ticker: string) {
    unenrollInstrument(ticker);
    if (selectedTicker === ticker) setSelectedTicker(null);
    toast.message(`${ticker} removed from your monitored portfolio.`);
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Monitored Wall Street Portfolio Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-2 bg-surface p-5">
        <div>
          <p className="font-mono text-xs font-bold tracking-wider text-brand">
            Real-Time US Market &amp; Push Trigger Engine · ScienceBit Computer
          </p>
          <h1 className="mt-1 text-xl font-extrabold text-fg sm:text-2xl">
            My Wall Street Portfolio ({monitoredTickers.length}/
            {tierSpec.maxInstruments} tickers)
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-xs font-extrabold text-brand-ink hover:opacity-95 transition-opacity whitespace-nowrap"
        >
          <Plus className="size-4 stroke-[2.6]" />
          <span>Add US Stock / ETF</span>
        </button>
      </header>

      {/* 3 Headline Wall Street Benchmark Panels */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {topBenchmarks.map((idx) => {
          const positive = idx.change >= 0;
          return (
            <div
              key={idx.id}
              className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3.5"
            >
              <div>
                <p className="font-mono text-[11px] font-bold tracking-wider text-muted">
                  {idx.name}
                </p>
                <p className="mt-1 font-mono text-lg font-extrabold text-fg tabular-nums">
                  {idx.value}
                </p>
                <p
                  className={cn(
                    "mt-0.5 inline-flex items-center gap-0.5 font-mono text-xs font-bold tabular-nums",
                    positive ? "text-up" : "text-down",
                  )}
                >
                  {positive ? (
                    <ArrowUpRight className="size-3.5" />
                  ) : (
                    <ArrowDownRight className="size-3.5" />
                  )}
                  <span>
                    {positive ? "+" : ""}
                    {idx.change.toFixed(2)}%
                  </span>
                </p>
              </div>
              <MiniCandlestickBars points={idx.closes} positive={positive} />
            </div>
          );
        })}
      </section>

      {/* Search & Sort Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-3.5">
        <label className="flex h-9 min-w-60 flex-1 items-center gap-2 rounded-xl border border-border-2 bg-surface-2 px-3">
          <Search className="size-4 text-muted" />
          <input
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Filter ticker in your portfolio (e.g., NVDA, AAPL, MSFT, SPY, O...)"
            className="w-full bg-transparent text-xs text-fg outline-none"
          />
        </label>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-muted">
            <SlidersHorizontal className="size-3.5 text-brand" />
            <span>Sort by:</span>
          </span>
          {(
            [
              { code: "portfolio", label: "Watchlist Order" },
              { code: "gainers", label: "▲ Top Gainers" },
              { code: "pullbacks", label: "▼ Top Pullbacks" },
              { code: "alphabetical", label: "Ticker A-Z" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.code}
              type="button"
              onClick={() => setSortMode(tab.code)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap",
                sortMode === tab.code
                  ? "border-brand bg-brand/15 text-brand"
                  : "border-border-2 bg-surface-2 text-muted hover:text-fg",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column Grid of Monitored Wall Street Assets & Custom Price Triggers */}
      <section className="grid gap-3 sm:grid-cols-2">
        {filteredInstruments.map((asset) => {
          const positive = asset.changePct >= 0;
          const pos = custodyMap[asset.ticker];
          const diag = computeTechnicalDiagnostic(asset);
          const isCeilingBreached = Boolean(
            pos?.ceilingTarget && asset.price >= pos.ceilingTarget,
          );
          const isFloorBreached = Boolean(
            pos?.floorStop && asset.price <= pos.floorStop,
          );

          return (
            <article
              key={asset.ticker}
              className={cn(
                "flex flex-col justify-between rounded-2xl border bg-surface p-4 transition-colors",
                isCeilingBreached || isFloorBreached
                  ? "border-brand"
                  : "border-border-2 hover:border-brand/50",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-mono text-base font-extrabold text-fg">
                      {asset.ticker}
                    </span>
                    <span className="text-faint">·</span>
                    <span className="font-mono text-[11px] font-semibold text-muted">
                      {asset.exchange ?? "NASDAQ"}
                    </span>
                    <span className="text-faint">·</span>
                    <span className="font-mono text-[11px] font-bold text-brand">
                      {diag.setupTag}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {asset.companyName} · {asset.category}
                  </p>
                </div>

                <div className="text-right font-mono tabular-nums">
                  <p className="text-base font-extrabold text-fg">
                    <PriceDisplay
                      value={asset.price}
                      currency={asset.currency}
                    />
                  </p>
                  <p
                    className={cn(
                      "inline-flex items-center gap-0.5 text-xs font-bold",
                      positive ? "text-up" : "text-down",
                    )}
                  >
                    {positive ? (
                      <ArrowUpRight className="size-3.5" />
                    ) : (
                      <ArrowDownRight className="size-3.5" />
                    )}
                    <span>
                      {positive ? "+" : ""}
                      {asset.changePct.toFixed(2)}%
                    </span>
                  </p>
                </div>
              </div>

              {/* Technical & Trigger Band Bar */}
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-border bg-surface-2 px-3 py-2 font-mono text-[11px] tabular-nums">
                <div>
                  <span className="block font-sans text-[10px] text-muted">
                    Floor Trigger
                  </span>
                  <strong
                    className={cn(
                      isFloorBreached ? "text-down" : "text-fg",
                    )}
                  >
                    {pos?.floorStop
                      ? formatUsdCurrency(pos.floorStop)
                      : formatUsdCurrency(asset.price * 0.93)}
                  </strong>
                </div>
                <div>
                  <span className="block font-sans text-[10px] text-muted">
                    RSI-14 / Fib 61.8%
                  </span>
                  <strong className="text-fg">
                    {asset.rsi14.toFixed(1)} · {formatUsdCurrency(diag.fib618)}
                  </strong>
                </div>
                <div className="text-right">
                  <span className="block font-sans text-[10px] text-muted">
                    Ceiling Trigger
                  </span>
                  <strong
                    className={cn(
                      isCeilingBreached ? "text-up" : "text-fg",
                    )}
                  >
                    {pos?.ceilingTarget
                      ? formatUsdCurrency(pos.ceilingTarget)
                      : formatUsdCurrency(asset.price * 1.08)}
                  </strong>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between border-t border-border pt-3">
                <div className="flex items-center gap-1.5 text-[11px] font-mono">
                  {isCeilingBreached ? (
                    <span className="inline-flex items-center gap-1 font-bold text-up">
                      <BellRing className="size-3.5" />
                      Ceiling Trigger Fired
                    </span>
                  ) : isFloorBreached ? (
                    <span className="inline-flex items-center gap-1 font-bold text-down">
                      <BellRing className="size-3.5" />
                      Floor Support Fired
                    </span>
                  ) : (
                    <span className="text-muted">
                      Push &amp; WhatsApp trigger armed
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAlertModalTicker(asset.ticker)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-brand/40 bg-brand/10 px-2.5 text-xs font-bold text-brand hover:bg-brand/20 transition-colors whitespace-nowrap"
                  >
                    <Target className="size-3.5" />
                    <span>Set Price Trigger</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveAsset(asset.ticker)}
                    aria-label={`Remove ${asset.ticker}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-2 bg-surface-2 px-2.5 text-xs font-semibold text-muted hover:border-down hover:text-down transition-colors whitespace-nowrap"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Modal: Add US Stock / ETF to Portfolio */}
      <AddAssetModal
        open={addModalOpen}
        monitoredTickers={monitoredTickers}
        onClose={() => setAddModalOpen(false)}
        onAdd={(ticker) => handleAddTicker(ticker)}
      />

      {/* Modal: Configure Price-Target Trigger for Push & WhatsApp */}
      <TargetAlertModal
        ticker={alertModalTicker}
        onClose={() => setAlertModalTicker(null)}
        onSave={(ticker, ceiling, floor) => {
          updateCustodyPosition(ticker, {
            ceilingTarget: ceiling,
            floorStop: floor,
          });
          triggerPricePushEvaluation();
          setAlertModalTicker(null);
          toast.success(
            `Price trigger saved for ${ticker} — Push & WhatsApp alerts armed!`,
          );
        }}
      />
    </div>
  );
}

function MiniCandlestickBars({
  points,
  positive,
}: {
  points: readonly number[];
  positive: boolean;
}) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = Math.max(1, max - min);
  const stroke = positive ? "#10b981" : "#ef4444";

  return (
    <div className="flex h-9 items-end gap-1">
      {points.slice(-7).map((p, idx) => {
        const pct = Math.max(22, Math.round(((p - min) / range) * 100));
        return (
          <span
            key={idx}
            style={{
              height: `${pct}%`,
              backgroundColor: stroke,
              opacity: 0.35 + (idx / 7) * 0.65,
            }}
            className="w-1.5 rounded-t-xs"
          />
        );
      })}
    </div>
  );
}

function AddAssetModal({
  open,
  monitoredTickers,
  onClose,
  onAdd,
}: {
  open: boolean;
  monitoredTickers: string[];
  onClose: () => void;
  onAdd: (ticker: string) => void;
}) {
  const [query, setQuery] = useState("");

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return B3_UNIVERSE.filter((item) => {
      if (!q) return true;
      return (
        item.ticker.toLowerCase().includes(q) ||
        item.companyName.toLowerCase().includes(q) ||
        item.sector.toLowerCase().includes(q)
      );
    }).slice(0, 14);
  }, [query]);

  return (
    <DialogModal
      open={open}
      title="Add US Equity, ETF, or REIT · Radar Wall Street"
      onClose={onClose}
    >
      <div className="space-y-4">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!query.trim()) return;
            onAdd(query.trim().toUpperCase());
            setQuery("");
          }}
        >
          <label className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-border-2 bg-surface-2 px-3">
            <Search className="size-4 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search NYSE/NASDAQ symbol (e.g., NVDA, AAPL, COST, V, SPY...)"
              className="w-full bg-transparent text-sm text-fg outline-none"
            />
          </label>
          <button
            type="submit"
            className="h-11 rounded-xl bg-brand px-4 text-xs font-extrabold text-brand-ink whitespace-nowrap"
          >
            Add Ticker
          </button>
        </form>

        <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
          {suggestions.map((item: B3Instrument) => {
            const enrolled = monitoredTickers.includes(item.ticker);
            return (
              <div
                key={item.ticker}
                className="flex items-center justify-between rounded-xl border border-border bg-surface-2 px-3.5 py-2.5"
              >
                <div>
                  <p className="font-mono text-sm font-extrabold text-fg">
                    {item.ticker}{" "}
                    <span className="font-sans text-xs font-normal text-muted">
                      · {item.companyName}
                    </span>
                  </p>
                  <p className="text-[11px] text-faint">
                    {item.exchange ?? "NASDAQ"} · {item.category} ·{" "}
                    {item.sector}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={enrolled}
                  onClick={() => onAdd(item.ticker)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1 rounded-lg px-3 text-xs font-bold whitespace-nowrap",
                    enrolled
                      ? "border border-border text-muted"
                      : "bg-brand text-brand-ink",
                  )}
                >
                  {enrolled ? (
                    <>
                      <Check className="size-3.5" />
                      <span>Watching</span>
                    </>
                  ) : (
                    <>
                      <Plus className="size-3.5" />
                      <span>Add</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </DialogModal>
  );
}

function TargetAlertModal({
  ticker,
  onClose,
  onSave,
}: {
  ticker: string | null;
  onClose: () => void;
  onSave: (
    ticker: string,
    ceiling: number | undefined,
    floor: number | undefined,
  ) => void;
}) {
  const custodyMap = useSentinelStore((state) => state.custodyMap);
  const currentAsset = ticker ? getInstrumentSnapshot(ticker) : null;
  const existing = ticker ? custodyMap[ticker] : undefined;

  const [ceilingDraft, setCeilingDraft] = useState("");
  const [floorDraft, setFloorDraft] = useState("");

  const defaultCeiling = existing?.ceilingTarget
    ? String(existing.ceilingTarget)
    : currentAsset
      ? (currentAsset.price * 1.08).toFixed(2)
      : "";
  const defaultFloor = existing?.floorStop
    ? String(existing.floorStop)
    : currentAsset
      ? (currentAsset.price * 0.93).toFixed(2)
      : "";

  return (
    <DialogModal
      open={ticker != null}
      title={
        ticker
          ? `Custom Price-Target Trigger · ${ticker}`
          : "Price-Target Trigger"
      }
      onClose={onClose}
    >
      {currentAsset && ticker ? (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const cVal = Number(
              (ceilingDraft || defaultCeiling).replace(",", "."),
            );
            const fVal = Number((floorDraft || defaultFloor).replace(",", "."));
            onSave(
              ticker,
              Number.isFinite(cVal) && cVal > 0 ? cVal : undefined,
              Number.isFinite(fVal) && fVal > 0 ? fVal : undefined,
            );
          }}
        >
          <p className="text-xs leading-relaxed text-muted">
            Current market price for{" "}
            <strong className="text-fg">{ticker}</strong>:{" "}
            <strong className="font-mono text-fg">
              {formatUsdCurrency(currentAsset.price)}
            </strong>
            . Radar Wall Street fires an immediate Push Notification and WhatsApp alert whenever the stock crosses either threshold below.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="mb-1 block font-bold text-up">
                Ceiling Breakout Target (USD $)
              </span>
              <input
                defaultValue={defaultCeiling}
                onChange={(e) => setCeilingDraft(e.target.value)}
                inputMode="decimal"
                className="h-10 w-full rounded-lg border border-border-2 bg-surface-2 px-3 font-mono text-sm text-fg outline-none focus:border-brand"
              />
            </label>

            <label className="block text-xs">
              <span className="mb-1 block font-bold text-down">
                Floor Support Stop (USD $)
              </span>
              <input
                defaultValue={defaultFloor}
                onChange={(e) => setFloorDraft(e.target.value)}
                inputMode="decimal"
                className="h-10 w-full rounded-lg border border-border-2 bg-surface-2 px-3 font-mono text-sm text-fg outline-none focus:border-brand"
              />
            </label>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="h-11 flex-1 rounded-xl bg-brand text-xs font-extrabold text-brand-ink"
            >
              Save Price Trigger (Push &amp; WhatsApp)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-xl border border-border-2 px-4 text-xs font-semibold text-muted hover:text-fg"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </DialogModal>
  );
}
