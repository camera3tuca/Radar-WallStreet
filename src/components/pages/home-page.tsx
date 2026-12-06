import { Link } from "@tanstack/react-router";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  BellRing,
  Clock,
  DollarSign,
  FileText,
  Landmark,
  Megaphone,
  RefreshCw,
  Send,
  ShieldCheck,
  Target,
  Terminal,
  TrendingUp,
  UserCheck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { PriceDisplay, SignedPct } from "@/components/bits";
import { ScienceBitLogo } from "@/components/logo";
import { SentinelDispatchTerminal } from "@/components/phone";
import { cn } from "@/lib/cn";
import {
  compileSentinelEnvelopes,
  compileWhatsappDispatchText,
} from "@/lib/feed";
import { formatInstrumentPrice, formatUsdCurrency } from "@/lib/format";
import {
  evaluatePriceTriggers,
  getInstrumentSnapshot,
  getMacroBenchmarks,
  getMarketRevision,
  getMarketStatus,
  simulateIntradayMarketPulse,
  subscribeMarket,
} from "@/lib/market";
import { refreshLiveQuotesNow } from "@/lib/quotes";
import { useSentinelStore } from "@/lib/store";
import { sendWhatsapp } from "@/lib/whatsapp";

const US_TREASURY_CURVE = [
  { series: "US 2-Year Treasury Note", maturity: "Short-Term Fed Sensitive", rate: "4.12% p.a." },
  { series: "US 5-Year Treasury Note", maturity: "Medium-Term Benchmark", rate: "4.08% p.a." },
  {
    series: "US 10-Year Treasury Note",
    maturity: "Wall Street Core Benchmark",
    rate: "4.18% p.a.",
  },
  { series: "US 20-Year Treasury Bond", maturity: "Long Duration Sovereign", rate: "4.45% p.a." },
  { series: "US 30-Year Long Bond", maturity: "Ultra-Long Maturity", rate: "4.36% p.a." },
  {
    series: "US 10-Year TIPS (Real Yield)",
    maturity: "Inflation-Protected Treasury",
    rate: "CPI + 1.92%",
  },
] as const;

const FALLBACK_INDEX_SERIES: Record<
  "S&P 500" | "NASDAQ 100" | "DOW JONES",
  {
    id: "spx" | "ndx" | "dji";
    value: string;
    changePct: number;
    closes: number[];
    dateLabels: string[];
  }
> = {
  "S&P 500": {
    id: "spx",
    value: "6,085.40",
    changePct: 0.68,
    closes: [
      5920, 5940, 5965, 5950, 5985, 6010, 5995, 6020, 6040, 6032, 6055, 6070,
      6062, 6078, 6085,
    ],
    dateLabels: ["Nov 04", "Nov 10", "Nov 16", "Nov 23", "Nov 29", "Live"],
  },
  "NASDAQ 100": {
    id: "ndx",
    value: "21,540.20",
    changePct: 1.14,
    closes: [
      20640, 20710, 20850, 20790, 20940, 21080, 21010, 21150, 21240, 21190,
      21310, 21420, 21380, 21490, 21540,
    ],
    dateLabels: ["Nov 04", "Nov 10", "Nov 16", "Nov 23", "Nov 29", "Live"],
  },
  "DOW JONES": {
    id: "dji",
    value: "44,720.80",
    changePct: 0.41,
    closes: [
      43620, 43710, 43850, 43920, 44010, 44140, 44080, 44210, 44350, 44290,
      44420, 44560, 44510, 44640, 44720,
    ],
    dateLabels: ["Nov 04", "Nov 10", "Nov 16", "Nov 23", "Nov 29", "Live"],
  },
};

export function HomePage() {
  const investorName = useSentinelStore((state) => state.investorName);
  const monitoredTickers = useSentinelStore((state) => state.monitoredTickers);
  const custodyMap = useSentinelStore((state) => state.custodyMap);
  const activeModules = useSentinelStore((state) => state.activeModules);
  const activeTier = useSentinelStore((state) => state.activeTier);
  const swingThresholdPct = useSentinelStore(
    (state) => state.swingThresholdPct,
  );
  const whatsappNumber = useSentinelStore((state) => state.whatsappNumber);
  const hourlyB3DispatchEnabled = useSentinelStore(
    (state) => state.hourlyB3DispatchEnabled,
  );
  const pushAlertHistory = useSentinelStore((state) => state.pushAlertHistory);
  const triggerPricePushEvaluation = useSentinelStore(
    (state) => state.triggerPricePushEvaluation,
  );
  const markAllPushAlertsRead = useSentinelStore(
    (state) => state.markAllPushAlertsRead,
  );
  const terminalHistory = useSentinelStore((state) => state.terminalHistory);
  const dispatchTerminalCommand = useSentinelStore(
    (state) => state.dispatchTerminalCommand,
  );
  const openOnboardingModal = useSentinelStore(
    (state) => state.openOnboardingModal,
  );

  const [dividendFilter, setDividendFilter] = useState<"agenda" | "carteira">(
    "carteira",
  );
  const [selectedIndex, setSelectedIndex] = useState<
    "S&P 500" | "NASDAQ 100" | "DOW JONES"
  >("S&P 500");
  const [refreshingLive, setRefreshingLive] = useState(false);
  const [sendingClosing, setSendingClosing] = useState(false);

  const revision = useSyncExternalStore(
    subscribeMarket,
    getMarketRevision,
    getMarketRevision,
  );

  const marketStatus = useMemo(() => {
    void revision;
    return getMarketStatus();
  }, [revision]);

  const liveBenchmarks = useMemo(() => {
    void revision;
    return getMacroBenchmarks();
  }, [revision]);

  const envelopes = useMemo(() => {
    void revision;
    return compileSentinelEnvelopes({
      monitoredTickers,
      custodyMap,
      activeModules,
      tier: activeTier,
      swingThresholdPct,
      investorName,
    });
  }, [
    monitoredTickers,
    custodyMap,
    activeModules,
    activeTier,
    swingThresholdPct,
    investorName,
    revision,
  ]);

  const assets = useMemo(() => {
    void revision;
    return monitoredTickers.map(getInstrumentSnapshot);
  }, [monitoredTickers, revision]);

  const activeBreaches = useMemo(() => {
    void revision;
    return evaluatePriceTriggers({
      monitoredTickers,
      custodyMap,
      swingThresholdPct,
    });
  }, [monitoredTickers, custodyMap, swingThresholdPct, revision]);

  const sortedByChange = useMemo(
    () => [...assets].sort((a, b) => b.changePct - a.changePct),
    [assets],
  );
  const topHighs = useMemo(
    () => sortedByChange.filter((a) => a.changePct >= 0).slice(0, 3),
    [sortedByChange],
  );
  const topLows = useMemo(
    () =>
      [...sortedByChange]
        .reverse()
        .filter((a) => a.changePct < 0)
        .slice(0, 3),
    [sortedByChange],
  );

  const radarMovements = useMemo(() => {
    const movers = [...assets]
      .sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct))
      .slice(0, 6);

    return movers.map((asset, idx) => {
      const isUp = asset.changePct >= 0;
      const strength = Math.min(
        100,
        Math.max(14, Math.round(Math.abs(asset.changePct) * 14)),
      );
      return {
        id: `${asset.ticker}-${idx}`,
        ticker: asset.ticker,
        companyName: asset.companyName,
        category: asset.category,
        exchange: asset.exchange ?? "NASDAQ",
        priceText: formatInstrumentPrice(asset.price, asset.currency),
        changePct: asset.changePct,
        isUp,
        strength,
        badge: isUp ? "NYSE/NASDAQ GAIN" : "US PULLBACK",
      };
    });
  }, [assets]);

  const dividendAssets = useMemo(() => {
    const allPayers = assets.filter((a) => Boolean(a.dividendEvent));
    if (dividendFilter === "agenda") return allPayers.slice(0, 4);
    return allPayers;
  }, [assets, dividendFilter]);

  async function handleRefreshLiveQuotes() {
    setRefreshingLive(true);
    try {
      const res = await refreshLiveQuotesNow(monitoredTickers);
      if (res.ok) {
        const pushed = triggerPricePushEvaluation();
        toast.success(
          `Live Wall Street quotes synced (${res.updatedCount} US tickers) · ${pushed.length} price triggers evaluated!`,
        );
      } else {
        const sim = simulateIntradayMarketPulse(monitoredTickers);
        const pushed = triggerPricePushEvaluation();
        toast.success(
          `Wall Street pulse updated (${sim.updatedCount} tickers · top move ${sim.highlightTicker}) · ${pushed.length} push triggers fired!`,
        );
      }
    } finally {
      setRefreshingLive(false);
    }
  }

  function handleSimulatePriceTriggerPush() {
    const sim = simulateIntradayMarketPulse(monitoredTickers);
    const pushed = triggerPricePushEvaluation();
    if (pushed.length > 0) {
      toast.success(
        `Push Notification Fired: ${pushed[0]!.title} (${sim.highlightTicker} ${sim.highlightChangePct >= 0 ? "+" : ""}${sim.highlightChangePct.toFixed(2)}%)`,
      );
    } else {
      toast.success(
        `Market tick simulated across ${sim.updatedCount} US equities.`,
      );
    }
  }

  async function handleSendClosingWhatsapp() {
    const targetPhone = whatsappNumber ?? "+55 62 94263-2021";
    setSendingClosing(true);
    try {
      await refreshLiveQuotesNow(monitoredTickers).catch(() => null);
      const res = await sendWhatsapp({
        data: {
          phone: targetPhone,
          text: compileWhatsappDispatchText({
            investorName,
            monitoredTickers,
            swingThresholdPct,
            custodyMap,
          }),
        },
      });
      if (res.ok) {
        toast.success(res.detail);
      } else {
        toast.error(res.detail);
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to dispatch Wall Street closing ledger to WhatsApp.",
      );
    } finally {
      setSendingClosing(false);
    }
  }

  const activeIndexData = useMemo(() => {
    const fallback = FALLBACK_INDEX_SERIES[selectedIndex];
    const liveMatch = liveBenchmarks.find((b) => b.id === fallback.id);
    const closes =
      liveMatch?.closes && liveMatch.closes.length >= 4
        ? liveMatch.closes
        : fallback.closes;
    const minVal = Math.min(...closes);
    const maxVal = Math.max(...closes);
    const span = Math.max(1, maxVal - minVal);

    const normalizedPoints = closes.map((c) =>
      Math.round(((c - minVal) / span) * 100),
    );

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
      const val = maxVal - ratio * span;
      return val.toLocaleString("en-US", { maximumFractionDigits: 0 });
    });

    let dateLabels = fallback.dateLabels;
    if (liveMatch?.sessionTimes && liveMatch.sessionTimes.length >= 6) {
      const times = liveMatch.sessionTimes;
      const step = Math.max(1, Math.floor((times.length - 1) / 5));
      dateLabels = [0, 1, 2, 3, 4, 5].map((i) => {
        const idx = Math.min(times.length - 1, i * step);
        return new Date(times[idx]!)
          .toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            timeZone: "America/New_York",
          })
          .replace(".", "");
      });
    }

    const changeVal = liveMatch ? liveMatch.change : fallback.changePct;
    return {
      value: liveMatch ? liveMatch.value : fallback.value,
      minFormatted: minVal.toLocaleString("en-US", { maximumFractionDigits: 0 }),
      maxFormatted: maxVal.toLocaleString("en-US", { maximumFractionDigits: 0 }),
      changePctText: `${changeVal >= 0 ? "+" : ""}${changeVal.toFixed(2)}%`,
      positive: changeVal >= 0,
      yTicks,
      points: normalizedPoints,
      dateLabels,
    };
  }, [selectedIndex, liveBenchmarks]);

  const lastUpdatedLabel = marketStatus.fetchedAt
    ? new Date(marketStatus.fetchedAt).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: "America/New_York",
      }) + " ET"
    : "Live Stream";

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
      {/* Primary Column — Radar Wall Street · ScienceBit Computer */}
      <div className="min-w-0 space-y-5">
        {/* Header — Radar Wall Street */}
        <header className="rounded-2xl border border-border-2 bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold tracking-wider text-brand">
                NYSE &amp; NASDAQ Real-Time Feed · Synced {lastUpdatedLabel}
              </p>
              <h1 className="mt-1.5 text-xl font-extrabold tracking-tight text-fg sm:text-2xl">
                Radar Wall Street Desk · {investorName}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openOnboardingModal}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-2 bg-surface-2 px-3 text-xs font-bold text-fg hover:border-brand transition-colors whitespace-nowrap"
              >
                <UserCheck className="size-3.5 text-brand" />
                <span>Portfolio &amp; WhatsApp Setup</span>
              </button>
              <button
                type="button"
                onClick={handleSimulatePriceTriggerPush}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-brand/50 bg-brand/15 px-3 text-xs font-extrabold text-brand hover:bg-brand/25 transition-colors whitespace-nowrap"
              >
                <BellRing className="size-3.5" />
                <span>Test Price Trigger Push</span>
              </button>
              <button
                type="button"
                disabled={sendingClosing}
                onClick={() => void handleSendClosingWhatsapp()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-2 bg-surface-2 px-3 text-xs font-extrabold text-fg hover:border-brand transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                <Send className="size-3.5 text-brand" />
                <span>
                  {sendingClosing
                    ? "Dispatching to WhatsApp…"
                    : "Dispatch WhatsApp Ledger"}
                </span>
              </button>
              <button
                type="button"
                disabled={refreshingLive}
                onClick={() => void handleRefreshLiveQuotes()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-extrabold text-brand-ink hover:opacity-95 transition-opacity disabled:opacity-60 whitespace-nowrap"
              >
                <RefreshCw
                  className={cn("size-3.5", refreshingLive && "animate-spin")}
                />
                <span>
                  {refreshingLive
                    ? "Syncing Wall Street…"
                    : "Sync Live US Quotes"}
                </span>
              </button>
            </div>
          </div>

          {/* 4 Operational KPI Cards */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-border pt-4 sm:grid-cols-4">
            <div className="rounded-xl border border-border bg-surface-2 px-3.5 py-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-muted">
                <span>Monitored US Assets</span>
                <BarChart3 className="size-3.5 text-brand" />
              </div>
              <p className="mt-1 font-mono text-xl font-extrabold text-fg tabular-nums">
                {monitoredTickers.length} tickers
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface-2 px-3.5 py-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-muted">
                <span>Volatility Trigger</span>
                <Activity className="size-3.5 text-brand" />
              </div>
              <p className="mt-1 font-mono text-xl font-extrabold text-brand tabular-nums">
                ±{swingThresholdPct.toFixed(1)}%
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface-2 px-3.5 py-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-muted">
                <span>Fired Price Triggers</span>
                <Bell className="size-3.5 text-brand" />
              </div>
              <p className="mt-1 font-mono text-xl font-extrabold text-fg tabular-nums">
                {activeBreaches.length} active
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface-2 px-3.5 py-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-muted">
                <span>ScienceBit License</span>
                <ShieldCheck className="size-3.5 text-brand" />
              </div>
              <p className="mt-1 text-base font-extrabold text-brand">
                Institutional Desk
              </p>
            </div>
          </div>
        </header>

        {/* Real-Time Push Notification & Price Trigger Feed */}
        <section className="rounded-2xl border border-border bg-surface p-5">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand/15 text-brand">
                <BellRing className="size-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-fg">
                  Real-Time Push Notifications &amp; Price Triggers
                </h2>
                <p className="text-xs text-muted">
                  Instant alerts fired when US equities cross your custom ceiling targets, floor stops, or volatility bands
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={markAllPushAlertsRead}
                className="rounded-lg border border-border-2 bg-surface-2 px-2.5 py-1 text-xs font-semibold text-muted hover:text-fg"
              >
                Mark all read
              </button>
              <Link
                to="/ativos"
                className="text-xs font-bold text-brand hover:underline"
              >
                Edit price triggers →
              </Link>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            {pushAlertHistory.slice(0, 3).map((alert) => {
              const isBull =
                alert.direction === "CEILING_BREAKOUT" || alert.changePct >= 0;
              return (
                <article
                  key={alert.id}
                  className={cn(
                    "flex flex-col justify-between rounded-xl border p-3.5",
                    !alert.read
                      ? "border-brand/50 bg-surface-2"
                      : "border-border bg-surface-2/70",
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-fg">
                        {alert.ticker}
                      </span>
                      <span
                        className={cn(
                          "font-mono text-[11px] font-bold tabular-nums",
                          isBull ? "text-up" : "text-down",
                        )}
                      >
                        {formatUsdCurrency(alert.price)} (
                        {alert.changePct >= 0 ? "+" : ""}
                        {alert.changePct.toFixed(2)}%)
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-fg">
                      {alert.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">
                      {alert.body}
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between border-t border-border/60 pt-2 font-mono text-[10px] text-faint">
                    <span>Push + WhatsApp Relay</span>
                    <span>{alert.timestamp}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Interactive WhatsApp Terminal Quick Prompt Bar */}
        <div className="flex items-center gap-3 rounded-xl border border-border-2 bg-surface px-4 py-3 text-xs text-muted">
          <Terminal className="size-4 shrink-0 text-brand" />
          <p>
            <strong className="text-fg">Interactive Radar Wall Street Terminal:</strong>{" "}
            send <code className="font-mono text-brand">portfolio</code>,{" "}
            <code className="font-mono text-brand">NVDA</code>,{" "}
            <code className="font-mono text-brand">triggers</code>,{" "}
            <code className="font-mono text-brand">dividends</code>, or{" "}
            <code className="font-mono text-brand">treasury</code> via WhatsApp
            to query real-time US market metrics.
          </p>
        </div>

        {/* Wall Street Session Movers Radar (2-Column Grid with Relative Strength Bars) */}
        <section className="rounded-2xl border border-border bg-surface p-5">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-fg">
                Wall Street Intraday Movers Radar
              </h2>
              <p className="text-xs text-muted">
                Highest-amplitude price movements captured in real time across your US portfolio
              </p>
            </div>
            <Link
              to="/ativos"
              className="text-xs font-bold text-brand hover:underline"
            >
              Manage portfolio →
            </Link>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {radarMovements.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-border-2 bg-surface-2 p-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono text-sm font-extrabold text-fg">
                        {item.ticker}
                      </span>
                      <span className="text-faint">·</span>
                      <span
                        className={cn(
                          "font-mono text-[11px] font-bold",
                          item.isUp ? "text-up" : "text-down",
                        )}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {item.companyName} · {item.exchange}
                    </p>
                  </div>

                  <div className="shrink-0 text-right font-mono tabular-nums">
                    <p className="text-sm font-extrabold text-fg">
                      {item.priceText}
                    </p>
                    <p
                      className={cn(
                        "inline-flex items-center gap-0.5 text-xs font-bold",
                        item.isUp ? "text-up" : "text-down",
                      )}
                    >
                      {item.isUp ? (
                        <ArrowUpRight className="size-3.5" />
                      ) : (
                        <ArrowDownRight className="size-3.5" />
                      )}
                      <span>
                        {item.isUp ? "+" : ""}
                        {item.changePct.toFixed(2)}%
                      </span>
                    </p>
                  </div>
                </div>

                {/* Intraday Amplitude Bar */}
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        item.isUp ? "bg-up" : "bg-down",
                      )}
                      style={{ width: `${item.strength}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-faint">
                    Session amplitude
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Portfolio Session Thermometer (Top Gainers vs. Top Pullbacks) */}
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="mb-3.5 text-base font-extrabold text-fg">
            Portfolio Session Thermometer (Buying vs. Selling Pressure)
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Bullish Leaders */}
            <div className="rounded-xl border border-up/25 bg-surface-2 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-extrabold text-up">
                  ▲ Bullish Momentum · Top Gainers
                </p>
                <span className="font-mono text-[11px] text-muted">Top 3</span>
              </div>
              {topHighs.length === 0 ? (
                <p className="text-xs text-muted">
                  No positions currently trading in positive territory.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {topHighs.map((asset) => {
                    const barWidth = Math.min(
                      100,
                      Math.max(18, Math.round(asset.changePct * 16)),
                    );
                    return (
                      <li key={asset.ticker} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div>
                            <strong className="font-mono text-fg">
                              {asset.ticker}
                            </strong>{" "}
                            <span className="text-muted">
                              ·{" "}
                              <PriceDisplay
                                value={asset.price}
                                currency={asset.currency}
                              />
                            </span>
                          </div>
                          <SignedPct
                            value={asset.changePct}
                            className="text-xs font-bold"
                          />
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
                          <div
                            className="h-full rounded-full bg-up"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Pullback Watch */}
            <div className="rounded-xl border border-down/25 bg-surface-2 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-extrabold text-down">
                  ▼ Pullback Watch · Session Decliners
                </p>
                <span className="font-mono text-[11px] text-muted">Top 3</span>
              </div>
              {topLows.length === 0 ? (
                <p className="text-xs text-muted">
                  No positions currently trading in negative territory.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {topLows.map((asset) => {
                    const barWidth = Math.min(
                      100,
                      Math.max(18, Math.round(Math.abs(asset.changePct) * 14)),
                    );
                    return (
                      <li key={asset.ticker} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div>
                            <strong className="font-mono text-fg">
                              {asset.ticker}
                            </strong>{" "}
                            <span className="text-muted">
                              ·{" "}
                              <PriceDisplay
                                value={asset.price}
                                currency={asset.currency}
                              />
                            </span>
                          </div>
                          <SignedPct
                            value={asset.changePct}
                            className="text-xs font-bold"
                          />
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
                          <div
                            className="h-full rounded-full bg-down"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* Wall Street Benchmarks (30-Session Candlestick + Trend Curve) */}
        <section className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-fg">
                Wall Street Major Benchmarks (30 Trading Sessions)
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Historical daily closing levels and session amplitude for US headline indices
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-border-2 bg-surface-2 p-1 text-xs">
              {(["S&P 500", "NASDAQ 100", "DOW JONES"] as const).map(
                (idxName) => (
                  <button
                    key={idxName}
                    type="button"
                    onClick={() => setSelectedIndex(idxName)}
                    className={cn(
                      "rounded-lg px-3 py-1 font-mono font-bold transition-colors whitespace-nowrap",
                      selectedIndex === idxName
                        ? "bg-brand text-brand-ink"
                        : "text-muted hover:text-fg",
                    )}
                  >
                    {idxName}
                  </button>
                ),
              )}
            </div>
          </div>

          {/* 3 Mini-Metrics for Selected Benchmark */}
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-border bg-surface-2 px-3 py-2">
              <span className="block text-[10px] font-bold text-muted">
                Current Level ({selectedIndex})
              </span>
              <div className="mt-0.5 flex items-baseline gap-2">
                <strong className="font-mono text-base font-extrabold text-fg tabular-nums sm:text-lg">
                  {activeIndexData.value}
                </strong>
                <span
                  className={cn(
                    "font-mono text-xs font-bold",
                    activeIndexData.positive ? "text-up" : "text-down",
                  )}
                >
                  {activeIndexData.changePctText}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-surface-2 px-3 py-2">
              <span className="block text-[10px] font-bold text-muted">
                30-Session Low
              </span>
              <strong className="mt-0.5 block font-mono text-base font-extrabold text-fg tabular-nums sm:text-lg">
                {activeIndexData.minFormatted} pts
              </strong>
            </div>
            <div className="rounded-xl border border-border bg-surface-2 px-3 py-2">
              <span className="block text-[10px] font-bold text-muted">
                30-Session High
              </span>
              <strong className="mt-0.5 block font-mono text-base font-extrabold text-fg tabular-nums sm:text-lg">
                {activeIndexData.maxFormatted} pts
              </strong>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-[4rem_1fr] items-center gap-2">
            <div className="flex h-44 flex-col justify-between font-mono text-[11px] text-muted tabular-nums">
              {activeIndexData.yTicks.map((tick, idx) => (
                <span key={`${tick}-${idx}`}>{tick}</span>
              ))}
            </div>
            <BenchmarkCandlestickCurveChart points={activeIndexData.points} />
          </div>

          <div className="mt-2 flex justify-between pl-16 font-mono text-[11px] text-muted">
            {activeIndexData.dateLabels.map((lbl, idx) => (
              <span key={`${lbl}-${idx}`}>{lbl}</span>
            ))}
          </div>
        </section>

        {/* Active WhatsApp & Push Sentinel Modules (2-Column Grid) */}
        <section className="rounded-2xl border border-border bg-surface p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-fg">
                Active WhatsApp &amp; Push Sentinel Modules
              </h2>
              <p className="text-xs text-muted">
                Automated monitoring engines linked to your mobile channel and browser push
              </p>
            </div>
            <Link
              to="/configuracao"
              className="text-xs font-bold text-brand hover:underline"
            >
              Configure triggers →
            </Link>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <SentinelModuleTile
              icon={TrendingUp}
              label="Intraday Volatility Monitor"
              badge={`±${swingThresholdPct.toFixed(1)}%`}
              active={
                activeModules.oversold_reversion || activeModules.target_bands
              }
            />
            <SentinelModuleTile
              icon={FileText}
              label="Wall Street Closing Bell Ledger"
              active={activeModules.b3_closing}
            />
            <SentinelModuleTile
              icon={DollarSign}
              label="US Dividend & REIT Radar"
              active={activeModules.dividend_radar}
            />
            <SentinelModuleTile
              icon={Megaphone}
              label="SEC EDGAR Filings & Earnings"
              active={activeModules.cvm_filings}
            />
            <SentinelModuleTile
              icon={Clock}
              label="Hourly NYSE/NASDAQ Sweep"
              badge="1h"
              active={hourlyB3DispatchEnabled}
            />
            <SentinelModuleTile
              icon={Landmark}
              label="US Treasury Yield Curve"
              active={activeModules.macro_treasury}
            />
            <SentinelModuleTile
              icon={Target}
              label="Custom Price-Target Triggers"
              badge={`${monitoredTickers.length} tickers`}
              active={activeModules.target_bands}
            />
            <SentinelModuleTile
              icon={Zap}
              label="Web Push Instant Notifications"
              active={true}
            />
          </div>
        </section>

        {/* US Treasury Sovereign Yield Curve (2-Column Grid) */}
        <section className="rounded-2xl border border-border bg-surface p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-fg">
                US Treasury Sovereign Yield Curve &amp; TIPS
              </h2>
              <p className="text-xs text-muted">
                Annualized yields across key US Treasury maturities and inflation-protected securities
              </p>
            </div>
            <span className="font-mono text-xs text-muted">
              Synced {lastUpdatedLabel}
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {US_TREASURY_CURVE.map((item) => (
              <div
                key={`${item.series}-${item.maturity}`}
                className="flex items-center justify-between rounded-xl border border-border bg-surface-2 px-3.5 py-2.5"
              >
                <div>
                  <p className="text-xs font-extrabold text-fg">{item.series}</p>
                  <p className="text-[11px] text-muted">{item.maturity}</p>
                </div>
                <span className="font-mono text-xs font-extrabold text-brand tabular-nums">
                  {item.rate}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Confirmed US Dividends & REIT Distributions + SEC EDGAR Filings */}
        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-2xl border border-border bg-surface p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-fg">
                US Dividend &amp; REIT Schedule
              </h2>
              <div className="inline-flex rounded-lg border border-border-2 bg-surface-2 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setDividendFilter("carteira")}
                  className={cn(
                    "rounded-md px-2.5 py-1 font-semibold transition-colors whitespace-nowrap",
                    dividendFilter === "carteira"
                      ? "bg-brand text-brand-ink"
                      : "text-muted hover:text-fg",
                  )}
                >
                  My Watchlist
                </button>
                <button
                  type="button"
                  onClick={() => setDividendFilter("agenda")}
                  className={cn(
                    "rounded-md px-2.5 py-1 font-semibold transition-colors whitespace-nowrap",
                    dividendFilter === "agenda"
                      ? "bg-brand text-brand-ink"
                      : "text-muted hover:text-fg",
                  )}
                >
                  Next Payouts
                </button>
              </div>
            </div>

            {dividendAssets.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <DollarSign className="size-6 text-faint" />
                <p className="mt-2 text-xs text-muted">
                  No upcoming dividend events for the selected filter
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {dividendAssets.map((asset) => {
                  const ev = asset.dividendEvent!;
                  return (
                    <li
                      key={asset.ticker}
                      className="flex items-center justify-between gap-2 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-fg">
                          {asset.ticker}{" "}
                          <span className="text-xs font-normal text-muted">
                            · {ev.type}
                          </span>
                        </p>
                        <p className="text-xs text-muted">
                          Ex-Date {ev.exDate} · Pay Date {ev.paymentDate}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold text-up tabular-nums">
                        <PriceDisplay
                          value={ev.amountPerShare}
                          currency={asset.currency}
                        />
                        /sh
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="mb-3 text-base font-extrabold text-fg">
              SEC EDGAR Filings &amp; Earnings Wire
            </h2>
            <div className="space-y-2.5">
              <div className="rounded-xl border border-border bg-surface-2 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-extrabold text-brand">
                    NVDA · Form 10-Q / Earnings Release
                  </span>
                  <span className="font-mono text-[11px] text-faint">
                    SEC EDGAR
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Record data center AI cluster shipments, Blackwell architecture ramp, and quarterly cash dividend declaration.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-2 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-extrabold text-brand">
                    AAPL · Form 8-K Material Disclosure
                  </span>
                  <span className="font-mono text-[11px] text-faint">
                    SEC EDGAR
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Updated capital return program authorization, share repurchase schedule, and quarterly cash payout of $0.25/share.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Right Column: Interactive WhatsApp & Push Simulator Terminal */}
      <aside className="lg:sticky lg:top-6">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <p className="text-xs font-bold tracking-tight text-muted">
              WhatsApp Terminal
            </p>
            <span className="font-mono text-xs font-extrabold text-fg">
              · Radar <span className="text-brand">Wall Street</span>
            </span>
          </div>
          <ScienceBitLogo className="h-5" />
        </div>
        <SentinelDispatchTerminal
          envelopes={envelopes}
          history={terminalHistory}
          connected={Boolean(whatsappNumber)}
          phone={whatsappNumber}
          onDispatchCommand={dispatchTerminalCommand}
        />
      </aside>
    </div>
  );
}

function SentinelModuleTile({
  icon: Icon,
  label,
  badge,
  active,
}: {
  icon: typeof TrendingUp;
  label: string;
  badge?: string;
  active: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-2 px-3.5 py-2.5">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-3 text-brand">
          <Icon className="size-4" />
        </span>
        <span className="truncate text-xs font-bold text-fg">{label}</span>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {badge ? (
          <span className="font-mono text-[11px] font-bold text-brand">
            {badge}
          </span>
        ) : null}
        <span
          className={cn(
            "text-xs font-semibold",
            active ? "text-up" : "text-muted",
          )}
        >
          {active ? "Enabled" : "Paused"}
        </span>
      </div>
    </div>
  );
}

function BenchmarkCandlestickCurveChart({ points }: { points: number[] }) {
  const width = 560;
  const height = 176;
  const padX = 12;
  const padY = 14;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;

  const coords = points.map((pt, idx) => {
    const x = padX + (idx / Math.max(1, points.length - 1)) * usableW;
    const y = padY + (1 - pt / 100) * usableH;
    return { x, y, pt };
  });

  const linePath = coords
    .map(
      (c, idx) => `${idx === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`,
    )
    .join(" ");

  const areaPath = `${linePath} L${coords[coords.length - 1]!.x.toFixed(1)},${height} L${coords[0]!.x.toFixed(1)},${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-44 w-full overflow-visible"
      role="img"
      aria-label="30-session candlestick volume and trend chart for Wall Street benchmark"
    >
      <defs>
        <linearGradient id="radarWsAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
        </linearGradient>
      </defs>

      {[0, 0.25, 0.5, 0.75, 1].map((g) => {
        const y = padY + g * usableH;
        return (
          <line
            key={g}
            x1={0}
            y1={y}
            x2={width}
            y2={y}
            stroke="rgba(255,255,255,0.06)"
            strokeDasharray="3 3"
          />
        );
      })}

      {/* Vertical Candlestick Amplitude Bars */}
      {coords.map((c, idx) => {
        const prevY = idx > 0 ? coords[idx - 1]!.y : c.y;
        const isBull = c.y <= prevY;
        const barHeight = Math.max(10, height - padY - c.y);
        return (
          <rect
            key={idx}
            x={c.x - 3.5}
            y={c.y}
            width={7}
            height={barHeight}
            rx={2}
            fill={isBull ? "rgba(16,185,129,0.28)" : "rgba(239,68,68,0.25)"}
          />
        );
      })}

      <path d={areaPath} fill="url(#radarWsAreaGrad)" />
      <path
        d={linePath}
        fill="none"
        stroke="#10b981"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {coords.map((c, idx) => (
        <circle
          key={`pt-${idx}`}
          cx={c.x}
          cy={c.y}
          r="2.8"
          fill="#041122"
          stroke="#10b981"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}
