export type TierCode =
  | "essencial"
  | "swing_trader"
  | "quant_pro"
  | "institucional_desk";

export type SentinelModuleCode =
  | "oversold_reversion"
  | "fibonacci_golden"
  | "triple_screen"
  | "minervini_stage"
  | "order_flow"
  | "target_bands"
  | "b3_closing"
  | "dividend_radar"
  | "cvm_filings"
  | "macro_treasury";

const TIER_LEVEL_ORDER: Record<TierCode, number> = {
  essencial: 0,
  swing_trader: 1,
  quant_pro: 2,
  institucional_desk: 3,
};

export function isTierAuthorized(
  activeTier: TierCode,
  requiredTier: TierCode,
): boolean {
  return TIER_LEVEL_ORDER[activeTier] >= TIER_LEVEL_ORDER[requiredTier];
}

export interface SubscriptionTierSpec {
  id: TierCode;
  title: string;
  subtitle: string;
  maxInstruments: number;
  monthlyBrl: number;
  annualMonthlyBrl: number;
  badgeText: string;
  highlights: string[];
}

export const SUBSCRIPTION_TIERS: SubscriptionTierSpec[] = [
  {
    id: "essencial",
    title: "Starter",
    subtitle: "For investors starting to monitor US stocks via WhatsApp & Push",
    maxInstruments: 10,
    monthlyBrl: 0,
    annualMonthlyBrl: 0,
    badgeText: "Free Forever",
    highlights: [
      "Track up to 10 NYSE & NASDAQ tickers in real time",
      "Daily Wall Street closing bell ledger (S&P 500, NASDAQ, 10Y Yield)",
      "Quarterly dividend & REIT distribution schedule alerts",
      "Instant ticker quote queries via WhatsApp terminal",
    ],
  },
  {
    id: "swing_trader",
    title: "Swing Trader",
    subtitle: "For active traders needing price-target triggers & browser push alerts",
    maxInstruments: 30,
    monthlyBrl: 19,
    annualMonthlyBrl: 15,
    badgeText: "Most Popular",
    highlights: [
      "Monitor up to 30 US equities, ETFs, and ADRs simultaneously",
      "Real-time ceiling breakout & floor stop push notifications",
      "Custom intraday volatility surge alerts (±1.0% to ±5.0%)",
      "SEC EDGAR 8-K, 10-Q & earnings call dispatch summaries",
    ],
  },
  {
    id: "quant_pro",
    title: "Quant Pro",
    subtitle: "For multi-asset portfolios across stocks, REITs, crypto & US Treasuries",
    maxInstruments: 60,
    monthlyBrl: 39,
    annualMonthlyBrl: 29,
    badgeText: "Full Suite",
    highlights: [
      "Track up to 60 assets (US Equities, ETFs, REITs, ADRs & Crypto)",
      "Fibonacci 61.8% pullback & RSI oversold reversal scanner",
      "US Treasury yield curve tracker (2Y, 5Y, 10Y, 30Y & TIPS)",
      "Weekly portfolio performance & dividend calendar briefing",
    ],
  },
  {
    id: "institucional_desk",
    title: "Institutional Desk",
    subtitle: "For professional desks requiring hourly NYSE sweeps & order flow",
    maxInstruments: 120,
    monthlyBrl: 69,
    annualMonthlyBrl: 54,
    badgeText: "Unlimited Pro",
    highlights: [
      "Up to 120 monitored instruments with hourly trading session sweeps",
      "Unusual institutional volume & aggressive order flow radar",
      "Automated WhatsApp (Z-API Omni) & instant Web Push notifications",
      "Priority execution feed & multi-device cloud database sync",
    ],
  },
];

export function resolveTierSpec(id: TierCode): SubscriptionTierSpec {
  return SUBSCRIPTION_TIERS.find((t) => t.id === id) ?? SUBSCRIPTION_TIERS[0]!;
}

export interface SentinelModuleSpec {
  code: SentinelModuleCode;
  title: string;
  category:
    | "Price & Volatility Triggers"
    | "Dividends & SEC Filings"
    | "Macro & US Treasuries";
  description: string;
  requiredTier: TierCode;
  previewDispatch: string;
}

export const SENTINEL_MODULES: SentinelModuleSpec[] = [
  {
    code: "oversold_reversion",
    title: "Intraday Volatility Surge Alert (Gainers & Pullbacks)",
    category: "Price & Volatility Triggers",
    description:
      "Fires a WhatsApp and Push notification whenever a watched US stock moves beyond your calibrated percentage threshold.",
    requiredTier: "swing_trader",
    previewDispatch:
      "📈 *Intraday Move Alert · Radar Wall Street*\n• *NVDA*: $138.60 (+3.42%)\n• *AMD*: $137.40 (-2.84%)\nThese positions crossed your calibrated intraday volatility threshold.",
  },
  {
    code: "target_bands",
    title: "Custom Price-Target Triggers (Ceiling & Floor)",
    category: "Price & Volatility Triggers",
    description:
      "Sends an immediate push and WhatsApp alert the moment any asset breaches your upper breakout target or downside stop.",
    requiredTier: "swing_trader",
    previewDispatch:
      "🎯 *Price Trigger Hit · Radar Wall Street*\n*NVDA* reached *$142.00*, crossing the ceiling target configured in your portfolio.\nIntraday change: *+3.42%*.",
  },
  {
    code: "dividend_radar",
    title: "US Dividend & REIT Distribution Radar",
    category: "Dividends & SEC Filings",
    description:
      "Notifies you on confirmed cash dividends and monthly REIT distributions, including Ex-Dividend date and Pay date.",
    requiredTier: "essencial",
    previewDispatch:
      "💰 *Dividend Notice · Radar Wall Street*\n*AAPL* declared a *Cash Dividend* of *$0.25 per share*.\n• Ex-Dividend Date: Dec 15\n• Payment Date: Dec 29",
  },
  {
    code: "b3_closing",
    title: "Wall Street Closing Bell Daily Ledger (16:00 ET)",
    category: "Macro & US Treasuries",
    description:
      "Delivers an end-of-day briefing after the NYSE & NASDAQ close with your portfolio performance, S&P 500, NASDAQ 100, and 10Y Yield.",
    requiredTier: "essencial",
    previewDispatch:
      "📊 *Wall Street Closing Bell · Radar Wall Street*\nPortfolio Session Return: *+1.42%*\n• S&P 500: 6,085.40 pts (+0.68%)\n• NASDAQ 100: 21,540.20 pts (+1.14%)\n• Top Leader: *PLTR* (+5.42%)",
  },
  {
    code: "cvm_filings",
    title: "SEC EDGAR Filings & Earnings Call Wire (8-K / 10-Q)",
    category: "Dividends & SEC Filings",
    description:
      "Summarizes material corporate disclosures, quarterly earnings releases, and SEC filings for companies in your watchlist.",
    requiredTier: "swing_trader",
    previewDispatch:
      "📄 *SEC EDGAR 8-K Wire · Radar Wall Street*\n*NVDA* filed Form 10-Q reporting record data center revenue growth and updated quarterly guidance.",
  },
  {
    code: "macro_treasury",
    title: "US Treasury Yield Curve & Fed Rate Monitor",
    category: "Macro & US Treasuries",
    description:
      "Alerts on significant shifts across the US sovereign yield curve (2-Year, 10-Year, 30-Year Treasury Notes, and TIPS).",
    requiredTier: "quant_pro",
    previewDispatch:
      "🏦 *US Treasury Curve · Radar Wall Street*\nThe benchmark *10-Year US Treasury Note* is yielding *4.18% p.a.*, while the *30-Year Bond* stands at *4.36% p.a.*",
  },
  {
    code: "fibonacci_golden",
    title: "Fibonacci 61.8% Golden Zone Pullback Scanner",
    category: "Price & Volatility Triggers",
    description:
      "Detects when quality large-cap equities pull back into high-probability institutional Fibonacci support zones.",
    requiredTier: "quant_pro",
    previewDispatch:
      "💡 *Technical Pullback Setup · Radar Wall Street*\n*LLY* ($812.40) pulled back into its 61.8% Fibonacci retracement support zone with RSI-14 at 30.8.",
  },
  {
    code: "triple_screen",
    title: "Multi-Timeframe Trend Alignment (EMA 20 / 50 / 200)",
    category: "Price & Volatility Triggers",
    description:
      "Tracks short- and long-term moving average alignment to flag bullish breakouts or trend exhaustion.",
    requiredTier: "quant_pro",
    previewDispatch:
      "🧭 *Trend Alignment · Radar Wall Street*\n*MSFT* remains in a confirmed primary uptrend, trading above its rising 50-day and 200-day EMAs.",
  },
  {
    code: "minervini_stage",
    title: "Stage 2 Momentum & Relative Strength Leaders",
    category: "Price & Volatility Triggers",
    description:
      "Highlights which equities in your portfolio meet Stan Weinstein Stage 2 and Minervini SEPA momentum criteria.",
    requiredTier: "quant_pro",
    previewDispatch:
      "⭐ *Stage 2 Momentum Leader · Radar Wall Street*\n*PLTR* leads your watchlist in relative strength, fulfilling 8/8 SEPA trend template criteria.",
  },
  {
    code: "order_flow",
    title: "Institutional Volume Spike & Order Flow Radar",
    category: "Macro & US Treasuries",
    description:
      "Flags unusual institutional volume surges (>1.5x 20-day average) on NYSE and NASDAQ.",
    requiredTier: "institucional_desk",
    previewDispatch:
      "🔔 *Unusual Institutional Volume · Radar Wall Street*\n*TSLA* is trading at 1.84x its average daily volume with strong buyer aggression.",
  },
];

export const DEFAULT_ACTIVE_MODULES: Record<SentinelModuleCode, boolean> = {
  oversold_reversion: true,
  fibonacci_golden: true,
  target_bands: true,
  triple_screen: false,
  minervini_stage: false,
  order_flow: false,
  dividend_radar: true,
  b3_closing: true,
  cvm_filings: true,
  macro_treasury: false,
};

export function findModuleSpec(code: SentinelModuleCode): SentinelModuleSpec {
  return SENTINEL_MODULES.find((m) => m.code === code) ?? SENTINEL_MODULES[0]!;
}
