import {
  formatInstrumentPrice,
  formatSignedPct,
  formatUsdCurrency,
} from "@/lib/format";
import {
  computeAveragePortfolioChange,
  computeTechnicalDiagnostic,
  evaluatePriceTriggers,
  getInstrumentSnapshot,
  getMacroBenchmarks,
  getMarketStatus,
  type B3Instrument,
  type Currency,
} from "@/lib/market";
import {
  findModuleSpec,
  isTierAuthorized,
  type SentinelModuleCode,
  type TierCode,
} from "@/lib/plans";

export interface CustodyAllocation {
  quantity: number;
  avgPrice: number;
  ceilingTarget?: number;
  floorStop?: number;
  notes?: string;
}

export interface CompactInstrumentLine {
  ticker: string;
  companyName: string;
  changePct: number;
  price: number;
  currency: Currency;
  setupTag: string;
  rsi14: number;
}

export type SentinelEnvelope =
  | {
      id: string;
      timestamp: string;
      kind: "system_ready";
      investorName: string;
      tierTitle: string;
      monitoredCount: number;
    }
  | {
      id: string;
      timestamp: string;
      kind: "quant_scanner";
      sessionLabel: string;
      signals: Array<{
        ticker: string;
        price: number;
        currency: Currency;
        changePct: number;
        rsi14: number;
        stochK: number;
        fib618: number;
        setupTag: string;
      }>;
    }
  | {
      id: string;
      timestamp: string;
      kind: "triple_screen_alert";
      asset: B3Instrument;
      buyStopPrice: number;
      stopLossPrice: number;
      weinsteinStage: string;
      sepaScore: number;
    }
  | {
      id: string;
      timestamp: string;
      kind: "band_breach";
      asset: B3Instrument;
      triggerReason: string;
      positionPnlBrl: number | null;
    }
  | {
      id: string;
      timestamp: string;
      kind: "dividend_provision";
      ticker: string;
      eventType: string;
      perShareBrl: number;
      quantity: number;
      estimatedTotalBrl: number;
      exDate: string;
      paymentDate: string;
    }
  | {
      id: string;
      timestamp: string;
      kind: "closing_ledger";
      dateLabel: string;
      portfolioChangePct: number;
      items: CompactInstrumentLine[];
    };

function resolveClockLabel(fallback: string): string {
  const asOf = getMarketStatus().asOf;
  if (!asOf) return fallback;
  return new Date(asOf).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/New_York",
  });
}

function resolveDateLabel(): string {
  const asOf = getMarketStatus().asOf;
  return new Date(asOf ?? Date.now()).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "America/New_York",
  });
}

export function compileSentinelEnvelopes(params: {
  monitoredTickers: string[];
  custodyMap: Record<string, CustodyAllocation>;
  activeModules: Record<SentinelModuleCode, boolean>;
  tier: TierCode;
  swingThresholdPct: number;
  investorName: string;
}): SentinelEnvelope[] {
  const instruments = params.monitoredTickers.map(getInstrumentSnapshot);
  const isModuleOn = (code: SentinelModuleCode) =>
    Boolean(params.activeModules[code]) &&
    isTierAuthorized(params.tier, findModuleSpec(code).requiredTier);

  const envelopes: SentinelEnvelope[] = [];

  // 1. Individual Top Breakout & Pullback Signal (Radar Wall Street · ScienceBit Computer)
  if (isModuleOn("oversold_reversion") || isModuleOn("target_bands")) {
    const sorted = [...instruments].sort((a, b) => b.changePct - a.changePct);
    const topRising = sorted.find((a) => a.changePct > 0);
    const topFalling = [...sorted].reverse().find((a) => a.changePct < 0);

    if (topRising) {
      envelopes.push({
        id: `high-${topRising.ticker}`,
        timestamp: resolveClockLabel("10:42"),
        kind: "band_breach",
        asset: topRising,
        triggerReason: "BULLISH BREAKOUT",
        positionPnlBrl: null,
      });
    }

    if (topFalling) {
      envelopes.push({
        id: `low-${topFalling.ticker}`,
        timestamp: resolveClockLabel("13:18"),
        kind: "band_breach",
        asset: topFalling,
        triggerReason: "PULLBACK ALERT",
        positionPnlBrl: null,
      });
    }
  }

  // 2. Intraday Volatility Scanner (tickers exceeding user threshold)
  if (isModuleOn("oversold_reversion") || isModuleOn("fibonacci_golden")) {
    const signals = instruments
      .map((asset) => {
        const diag = computeTechnicalDiagnostic(asset);
        return { asset, diag };
      })
      .filter(
        ({ asset }) => Math.abs(asset.changePct) >= params.swingThresholdPct,
      )
      .sort((a, b) => Math.abs(b.asset.changePct) - Math.abs(a.asset.changePct))
      .slice(0, 6)
      .map(({ asset, diag }) => ({
        ticker: asset.ticker,
        price: asset.price,
        currency: asset.currency,
        changePct: asset.changePct,
        rsi14: asset.rsi14,
        stochK: asset.stochK,
        fib618: diag.fib618,
        setupTag: asset.changePct >= 0 ? "Rally" : "Dip",
      }));

    if (signals.length > 0) {
      envelopes.push({
        id: "quant-scanner",
        timestamp: resolveClockLabel("14:35"),
        kind: "quant_scanner",
        sessionLabel: "Intraday Volatility Sweep",
        signals,
      });
    }
  }

  // 3. Dividend & REIT Distribution Notice
  if (isModuleOn("dividend_radar")) {
    const payer = instruments.find((asset) => Boolean(asset.dividendEvent));
    if (payer?.dividendEvent) {
      const pos = params.custodyMap[payer.ticker];
      const quantity = pos?.quantity && pos.quantity > 0 ? pos.quantity : 100;
      const estimatedTotalBrl = Number(
        (quantity * payer.dividendEvent.amountPerShare).toFixed(2),
      );
      envelopes.push({
        id: `div-${payer.ticker}`,
        timestamp: "15:10",
        kind: "dividend_provision",
        ticker: payer.ticker,
        eventType: payer.dividendEvent.type,
        perShareBrl: payer.dividendEvent.amountPerShare,
        quantity,
        estimatedTotalBrl,
        exDate: payer.dividendEvent.exDate,
        paymentDate: payer.dividendEvent.paymentDate,
      });
    }
  }

  // 4. Wall Street Closing Bell Ledger (16:00 ET)
  if (isModuleOn("b3_closing") && instruments.length > 0) {
    const items: CompactInstrumentLine[] = [...instruments]
      .sort((a, b) => b.changePct - a.changePct)
      .map((asset) => ({
        ticker: asset.ticker,
        companyName: asset.companyName,
        changePct: asset.changePct,
        price: asset.price,
        currency: asset.currency,
        setupTag: asset.category,
        rsi14: asset.rsi14,
      }));

    envelopes.push({
      id: "closing-ledger",
      timestamp: resolveClockLabel("16:05"),
      kind: "closing_ledger",
      dateLabel: resolveDateLabel(),
      portfolioChangePct: computeAveragePortfolioChange(params.monitoredTickers),
      items,
    });
  }

  return envelopes;
}

export function compileWhatsappDispatchText(params: {
  investorName: string;
  monitoredTickers: string[];
  swingThresholdPct: number;
  custodyMap?: Record<string, CustodyAllocation>;
}): string {
  const instruments = params.monitoredTickers.map(getInstrumentSnapshot);
  const sorted = [...instruments].sort((a, b) => b.changePct - a.changePct);
  const dateLabel = resolveDateLabel();
  const benchmarks = getMacroBenchmarks();
  const findBm = (id: string) => benchmarks.find((b) => b.id === id);
  const spx = findBm("spx");
  const ndx = findBm("ndx");
  const dji = findBm("dji");
  const us10y = findBm("us10y");
  const btc = findBm("btc");

  const listLines = sorted.slice(0, 12).map((asset) => {
    const arrow = asset.changePct >= 0 ? "▲" : "▼";
    const pct = formatSignedPct(asset.changePct);
    const price = formatInstrumentPrice(asset.price, asset.currency);
    return `${arrow} *${asset.ticker}*: ${price} (${pct})`;
  });

  const triggerBreaches = params.custodyMap
    ? evaluatePriceTriggers({
        monitoredTickers: params.monitoredTickers,
        custodyMap: params.custodyMap,
        swingThresholdPct: params.swingThresholdPct,
      }).slice(0, 3)
    : [];

  const triggerLines =
    triggerBreaches.length > 0
      ? [
          "",
          "🎯 *Active Price & Volatility Triggers*",
          ...triggerBreaches.map((b) => `• *${b.headline}*`),
        ]
      : [];

  return [
    `🐂 *RADAR WALL STREET · US MARKET CLOSING LEDGER*`,
    `📅 Session: ${dateLabel} · ScienceBit Computer`,
    "",
    "🌐 *Wall Street Macro & Benchmarks*",
    `• *S&P 500*: ${spx?.value ?? "6,085.40"} pts (${formatSignedPct(spx?.change ?? 0.68)})`,
    `• *NASDAQ 100*: ${ndx?.value ?? "21,540.20"} pts (${formatSignedPct(ndx?.change ?? 1.14)})`,
    `• *Dow Jones*: ${dji?.value ?? "44,720.80"} pts (${formatSignedPct(dji?.change ?? 0.41)})`,
    `• *US 10Y Treasury Yield*: ${us10y?.value ?? "4.18%"} (${formatSignedPct(us10y?.change ?? -0.65)})`,
    `• *Bitcoin (USD)*: ${btc?.value ?? "$98.4K"} (${formatSignedPct(btc?.change ?? 3.15)})`,
    ...triggerLines,
    "",
    "📊 *Your Wall Street Portfolio Performance*",
    ...listLines,
    "",
    "ℹ️ _Radar Wall Street · ScienceBit Computer — Public US market data (NYSE/NASDAQ/SEC). For informational purposes only; not investment advice._",
  ].join("\n");
}

export function buildSingleInstrumentRaioX(rawTicker: string): string {
  const asset = getInstrumentSnapshot(rawTicker);
  const diag = computeTechnicalDiagnostic(asset);
  const isUp = asset.changePct >= 0;
  const header = isUp
    ? "🐂 *RADAR WALL STREET · BULLISH SESSION SIGNAL*"
    : "🔻 *RADAR WALL STREET · INTRADAY PULLBACK SIGNAL*";
  const directionLabel = isUp ? "Intraday advance" : "Intraday pullback";

  return [
    header,
    `Ticker: *${asset.ticker}* (${asset.companyName} · ${asset.exchange ?? "US"})`,
    "",
    `• *Live Price*: ${formatUsdCurrency(asset.price)}`,
    `• *Session Change*: ${formatSignedPct(asset.changePct)} (${directionLabel})`,
    `• *Technical Setup*: ${diag.setupTag} (RSI-14: ${asset.rsi14.toFixed(1)} | Fib 61.8%: ${formatUsdCurrency(diag.fib618)})`,
    `• *52-Week Range*: ${formatUsdCurrency(asset.low52w)} – ${formatUsdCurrency(asset.high52w)}`,
    "",
    "ℹ️ _Radar Wall Street · ScienceBit Computer — Market intelligence data (not financial advice)._",
  ].join("\n");
}

export { computeAveragePortfolioChange, getMacroBenchmarks };
