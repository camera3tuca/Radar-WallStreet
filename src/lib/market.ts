export type Currency = "USD" | "BRL";

export type AssetCategory =
  | "US Equities"
  | "ETFs"
  | "REITs"
  | "ADRs"
  | "Crypto"
  | "US Treasuries";

export type WallStreetSector =
  | "Technology & AI"
  | "Semiconductors"
  | "Financials & Banking"
  | "Healthcare & Biotech"
  | "Consumer & Retail"
  | "Energy & Industrials"
  | "Real Estate (REITs)"
  | "Macro & Index ETFs"
  | "Digital Assets"
  | "US Sovereign Debt";

export type B3Sector = WallStreetSector;

export interface DividendEventSpec {
  type: "Cash Dividend" | "REIT Distribution" | "Quarterly Payout";
  amountPerShare: number;
  exDate: string;
  paymentDate: string;
}

export interface B3Instrument {
  ticker: string;
  companyName: string;
  category: AssetCategory;
  sector: WallStreetSector;
  exchange?: "NASDAQ" | "NYSE" | "CBOE" | "CRYPTO" | "TREASURY";
  price: number;
  changePct: number;
  currency: Currency;
  // Technical metrics (Radar Wall Street quantitative engine)
  rsi14: number;
  stochK: number;
  ema20: number;
  ema50: number;
  ema200: number;
  swingHigh: number;
  swingLow: number;
  high52w: number;
  low52w: number;
  volRatio: number;
  buyAggression: number; // 0 to 1
  // Fundamental metrics
  dividendYield: number;
  peRatio?: number;
  pbRatio?: number;
  lpa?: number; // EPS
  vpa?: number; // BVPS
  dividendEvent?: DividendEventSpec;
}

export interface TechnicalDiagnostic {
  fib382: number;
  fib500: number;
  fib618: number;
  fibonacciZone:
    | "GOLDEN_ZONE_618"
    | "SUPPORT_500"
    | "SUPPORT_382"
    | "BREAKOUT_HIGH"
    | "NEUTRAL";
  distToFib618Pct: number;
  isOversoldReversion: boolean;
  isOverboughtWarning: boolean;
  tripleScreen: {
    tide: "BULLISH" | "BEARISH" | "NEUTRAL";
    wave: "OVERSOLD" | "OVERBOUGHT" | "NEUTRAL";
    trigger: "BUY_STOP" | "SELL_STOP" | "HOLD";
    buyStopPrice: number;
    stopLossPrice: number;
    score: number; // 0 to 3
  };
  weinstein: {
    stage: 1 | 2 | 3 | 4;
    stageLabel: string;
    criteriaMet: number;
    sepaScore: number;
  };
  flowSignal: "BUYING_PRESSURE" | "NEUTRAL" | "SELLING_PRESSURE";
  grahamFairPrice: number | null;
  marginOfSafetyPct: number | null;
  setupTag:
    | "OVERSOLD REVERSAL"
    | "FIB 61.8% GOLDEN ZONE"
    | "TRIPLE SCREEN BUY"
    | "STAGE 2 BREAKOUT"
    | "INSTITUTIONAL FLOW"
    | "OVERBOUGHT TRIM"
    | "MONITORING";
  setupPriority: number;
}

export interface QuotePatch {
  ticker: string;
  price: number;
  change: number;
  currency: Currency;
  name?: string;
  closes?: number[];
  sessionTimes?: number[];
  time?: number;
}

export interface IndexCard {
  id: string;
  name: string;
  value: string;
  change: number;
  rawPrice?: number;
  closes?: number[];
  sessionTimes?: number[];
}

export interface MarketStatus {
  state: "idle" | "loading" | "live" | "error";
  fetchedAt: number | null;
  asOf: number | null;
}

export interface TriggerBreachEvaluation {
  ticker: string;
  companyName: string;
  price: number;
  changePct: number;
  direction: "CEILING_BREAKOUT" | "FLOOR_BREAKDOWN" | "VOLATILITY_SURGE";
  targetPrice?: number;
  thresholdPct?: number;
  headline: string;
  detail: string;
}

export const B3_UNIVERSE: B3Instrument[] = [
  {
    ticker: "NVDA",
    companyName: "NVIDIA Corporation",
    category: "US Equities",
    sector: "Semiconductors",
    exchange: "NASDAQ",
    price: 138.6,
    changePct: 3.42,
    currency: "USD",
    rsi14: 61.8,
    stochK: 66.4,
    ema20: 134.5,
    ema50: 128.9,
    ema200: 112.4,
    swingHigh: 143.8,
    swingLow: 126.2,
    high52w: 149.76,
    low52w: 75.6,
    volRatio: 1.74,
    buyAggression: 0.79,
    dividendYield: 0.03,
    peRatio: 52.4,
    pbRatio: 41.2,
    lpa: 2.95,
    vpa: 3.4,
    dividendEvent: {
      type: "Quarterly Payout",
      amountPerShare: 0.01,
      exDate: "Dec 12",
      paymentDate: "Dec 27",
    },
  },
  {
    ticker: "AAPL",
    companyName: "Apple Inc.",
    category: "US Equities",
    sector: "Technology & AI",
    exchange: "NASDAQ",
    price: 234.8,
    changePct: 1.28,
    currency: "USD",
    rsi14: 54.2,
    stochK: 51.0,
    ema20: 231.4,
    ema50: 227.8,
    ema200: 211.5,
    swingHigh: 237.2,
    swingLow: 223.0,
    high52w: 237.49,
    low52w: 164.08,
    volRatio: 1.28,
    buyAggression: 0.66,
    dividendYield: 0.44,
    peRatio: 35.6,
    pbRatio: 48.2,
    lpa: 6.59,
    vpa: 4.87,
    dividendEvent: {
      type: "Cash Dividend",
      amountPerShare: 0.25,
      exDate: "Dec 15",
      paymentDate: "Dec 29",
    },
  },
  {
    ticker: "MSFT",
    companyName: "Microsoft Corporation",
    category: "US Equities",
    sector: "Technology & AI",
    exchange: "NASDAQ",
    price: 428.5,
    changePct: 0.94,
    currency: "USD",
    rsi14: 49.5,
    stochK: 44.2,
    ema20: 425.1,
    ema50: 421.8,
    ema200: 406.2,
    swingHigh: 441.0,
    swingLow: 412.5,
    high52w: 468.35,
    low52w: 385.58,
    volRatio: 1.19,
    buyAggression: 0.63,
    dividendYield: 0.78,
    peRatio: 36.1,
    pbRatio: 11.8,
    lpa: 11.86,
    vpa: 36.3,
    dividendEvent: {
      type: "Cash Dividend",
      amountPerShare: 0.83,
      exDate: "Dec 19",
      paymentDate: "Jan 11",
    },
  },
  {
    ticker: "AMZN",
    companyName: "Amazon.com, Inc.",
    category: "US Equities",
    sector: "Consumer & Retail",
    exchange: "NASDAQ",
    price: 214.9,
    changePct: 2.15,
    currency: "USD",
    rsi14: 59.4,
    stochK: 63.1,
    ema20: 209.8,
    ema50: 202.4,
    ema200: 186.7,
    swingHigh: 218.4,
    swingLow: 197.2,
    high52w: 218.9,
    low52w: 151.61,
    volRatio: 1.48,
    buyAggression: 0.74,
    dividendYield: 0,
    peRatio: 44.2,
    pbRatio: 8.6,
    lpa: 4.86,
    vpa: 24.98,
  },
  {
    ticker: "GOOGL",
    companyName: "Alphabet Inc. Class A",
    category: "US Equities",
    sector: "Technology & AI",
    exchange: "NASDAQ",
    price: 179.4,
    changePct: -0.76,
    currency: "USD",
    rsi14: 43.8,
    stochK: 38.9,
    ema20: 180.5,
    ema50: 176.9,
    ema200: 166.4,
    swingHigh: 187.2,
    swingLow: 171.4,
    high52w: 191.75,
    low52w: 130.67,
    volRatio: 1.16,
    buyAggression: 0.54,
    dividendYield: 0.45,
    peRatio: 24.8,
    pbRatio: 7.1,
    lpa: 7.23,
    vpa: 25.26,
    dividendEvent: {
      type: "Cash Dividend",
      amountPerShare: 0.2,
      exDate: "Dec 16",
      paymentDate: "Dec 23",
    },
  },
  {
    ticker: "META",
    companyName: "Meta Platforms, Inc.",
    category: "US Equities",
    sector: "Technology & AI",
    exchange: "NASDAQ",
    price: 604.2,
    changePct: 2.48,
    currency: "USD",
    rsi14: 62.1,
    stochK: 69.5,
    ema20: 591.0,
    ema50: 574.2,
    ema200: 518.6,
    swingHigh: 612.0,
    swingLow: 562.4,
    high52w: 614.5,
    low52w: 390.42,
    volRatio: 1.52,
    buyAggression: 0.76,
    dividendYield: 0.34,
    peRatio: 28.4,
    pbRatio: 9.2,
    lpa: 21.27,
    vpa: 65.67,
    dividendEvent: {
      type: "Cash Dividend",
      amountPerShare: 0.5,
      exDate: "Dec 16",
      paymentDate: "Dec 28",
    },
  },
  {
    ticker: "TSLA",
    companyName: "Tesla, Inc.",
    category: "US Equities",
    sector: "Consumer & Retail",
    exchange: "NASDAQ",
    price: 352.4,
    changePct: 4.18,
    currency: "USD",
    rsi14: 66.2,
    stochK: 73.0,
    ema20: 336.5,
    ema50: 304.2,
    ema200: 246.8,
    swingHigh: 361.8,
    swingLow: 312.0,
    high52w: 364.5,
    low52w: 138.8,
    volRatio: 1.84,
    buyAggression: 0.81,
    dividendYield: 0,
    peRatio: 88.5,
    pbRatio: 16.4,
    lpa: 3.98,
    vpa: 21.48,
  },
  {
    ticker: "AVGO",
    companyName: "Broadcom Inc.",
    category: "US Equities",
    sector: "Semiconductors",
    exchange: "NASDAQ",
    price: 178.9,
    changePct: 1.92,
    currency: "USD",
    rsi14: 57.6,
    stochK: 61.2,
    ema20: 174.2,
    ema50: 169.4,
    ema200: 152.1,
    swingHigh: 185.0,
    swingLow: 164.8,
    high52w: 186.42,
    low52w: 118.4,
    volRatio: 1.41,
    buyAggression: 0.71,
    dividendYield: 1.24,
    peRatio: 38.2,
    pbRatio: 12.6,
    lpa: 4.68,
    vpa: 14.2,
    dividendEvent: {
      type: "Cash Dividend",
      amountPerShare: 0.59,
      exDate: "Dec 20",
      paymentDate: "Dec 31",
    },
  },
  {
    ticker: "AMD",
    companyName: "Advanced Micro Devices, Inc.",
    category: "US Equities",
    sector: "Semiconductors",
    exchange: "NASDAQ",
    price: 137.4,
    changePct: -2.84,
    currency: "USD",
    rsi14: 28.4,
    stochK: 21.2,
    ema20: 142.8,
    ema50: 148.6,
    ema200: 151.2,
    swingHigh: 162.4,
    swingLow: 133.5,
    high52w: 227.3,
    low52w: 131.12,
    volRatio: 1.63,
    buyAggression: 0.41,
    dividendYield: 0,
    peRatio: 41.2,
    pbRatio: 3.9,
    lpa: 3.33,
    vpa: 35.23,
  },
  {
    ticker: "NFLX",
    companyName: "Netflix, Inc.",
    category: "US Equities",
    sector: "Consumer & Retail",
    exchange: "NASDAQ",
    price: 896.5,
    changePct: 1.64,
    currency: "USD",
    rsi14: 63.4,
    stochK: 68.2,
    ema20: 874.0,
    ema50: 832.5,
    ema200: 718.0,
    swingHigh: 912.0,
    swingLow: 824.0,
    high52w: 916.8,
    low52w: 542.0,
    volRatio: 1.38,
    buyAggression: 0.73,
    dividendYield: 0,
    peRatio: 46.8,
    pbRatio: 16.9,
    lpa: 19.15,
    vpa: 53.04,
  },
  {
    ticker: "JPM",
    companyName: "JPMorgan Chase & Co.",
    category: "US Equities",
    sector: "Financials & Banking",
    exchange: "NYSE",
    price: 244.6,
    changePct: 1.15,
    currency: "USD",
    rsi14: 56.8,
    stochK: 59.0,
    ema20: 241.2,
    ema50: 232.8,
    ema200: 210.4,
    swingHigh: 249.2,
    swingLow: 228.5,
    high52w: 251.4,
    low52w: 168.2,
    volRatio: 1.29,
    buyAggression: 0.68,
    dividendYield: 2.08,
    peRatio: 13.6,
    pbRatio: 2.12,
    lpa: 17.98,
    vpa: 115.37,
    dividendEvent: {
      type: "Cash Dividend",
      amountPerShare: 1.25,
      exDate: "Jan 06",
      paymentDate: "Jan 31",
    },
  },
  {
    ticker: "BRK.B",
    companyName: "Berkshire Hathaway Inc. Class B",
    category: "US Equities",
    sector: "Financials & Banking",
    exchange: "NYSE",
    price: 462.3,
    changePct: 0.54,
    currency: "USD",
    rsi14: 51.4,
    stochK: 48.6,
    ema20: 459.0,
    ema50: 452.4,
    ema200: 428.0,
    swingHigh: 471.5,
    swingLow: 446.0,
    high52w: 484.8,
    low52w: 358.2,
    volRatio: 1.11,
    buyAggression: 0.61,
    dividendYield: 0,
    peRatio: 21.4,
    pbRatio: 1.62,
    lpa: 21.6,
    vpa: 285.37,
  },
  {
    ticker: "V",
    companyName: "Visa Inc.",
    category: "US Equities",
    sector: "Financials & Banking",
    exchange: "NYSE",
    price: 311.8,
    changePct: 0.82,
    currency: "USD",
    rsi14: 55.2,
    stochK: 57.4,
    ema20: 308.4,
    ema50: 301.2,
    ema200: 284.6,
    swingHigh: 316.5,
    swingLow: 296.0,
    high52w: 317.4,
    low52w: 252.7,
    volRatio: 1.17,
    buyAggression: 0.64,
    dividendYield: 0.76,
    peRatio: 31.4,
    pbRatio: 15.2,
    lpa: 9.93,
    vpa: 20.51,
  },
  {
    ticker: "LLY",
    companyName: "Eli Lilly and Company",
    category: "US Equities",
    sector: "Healthcare & Biotech",
    exchange: "NYSE",
    price: 812.4,
    changePct: -1.94,
    currency: "USD",
    rsi14: 30.8,
    stochK: 24.5,
    ema20: 829.0,
    ema50: 851.0,
    ema200: 804.0,
    swingHigh: 896.0,
    swingLow: 784.0,
    high52w: 972.53,
    low52w: 580.0,
    volRatio: 1.56,
    buyAggression: 0.46,
    dividendYield: 0.64,
    peRatio: 64.2,
    pbRatio: 48.0,
    lpa: 12.65,
    vpa: 16.92,
    dividendEvent: {
      type: "Cash Dividend",
      amountPerShare: 1.3,
      exDate: "Dec 14",
      paymentDate: "Jan 10",
    },
  },
  {
    ticker: "UNH",
    companyName: "UnitedHealth Group Inc.",
    category: "US Equities",
    sector: "Healthcare & Biotech",
    exchange: "NYSE",
    price: 564.2,
    changePct: -1.42,
    currency: "USD",
    rsi14: 34.6,
    stochK: 29.8,
    ema20: 576.0,
    ema50: 582.5,
    ema200: 554.0,
    swingHigh: 612.0,
    swingLow: 548.0,
    high52w: 630.7,
    low52w: 436.38,
    volRatio: 1.35,
    buyAggression: 0.48,
    dividendYield: 1.48,
    peRatio: 22.8,
    pbRatio: 5.4,
    lpa: 24.74,
    vpa: 104.48,
  },
  {
    ticker: "JNJ",
    companyName: "Johnson & Johnson",
    category: "US Equities",
    sector: "Healthcare & Biotech",
    exchange: "NYSE",
    price: 151.8,
    changePct: -0.62,
    currency: "USD",
    rsi14: 31.2,
    stochK: 25.4,
    ema20: 153.6,
    ema50: 156.4,
    ema200: 157.8,
    swingHigh: 164.0,
    swingLow: 148.5,
    high52w: 168.85,
    low52w: 143.13,
    volRatio: 1.22,
    buyAggression: 0.51,
    dividendYield: 3.26,
    peRatio: 15.4,
    pbRatio: 5.1,
    lpa: 9.85,
    vpa: 29.76,
    dividendEvent: {
      type: "Cash Dividend",
      amountPerShare: 1.24,
      exDate: "Dec 18",
      paymentDate: "Jan 08",
    },
  },
  {
    ticker: "WMT",
    companyName: "Walmart Inc.",
    category: "US Equities",
    sector: "Consumer & Retail",
    exchange: "NYSE",
    price: 92.8,
    changePct: 1.38,
    currency: "USD",
    rsi14: 61.5,
    stochK: 65.2,
    ema20: 90.4,
    ema50: 86.8,
    ema200: 75.4,
    swingHigh: 94.2,
    swingLow: 84.5,
    high52w: 94.8,
    low52w: 51.2,
    volRatio: 1.36,
    buyAggression: 0.72,
    dividendYield: 0.91,
    peRatio: 37.8,
    pbRatio: 8.4,
    lpa: 2.45,
    vpa: 11.04,
    dividendEvent: {
      type: "Cash Dividend",
      amountPerShare: 0.21,
      exDate: "Dec 13",
      paymentDate: "Jan 02",
    },
  },
  {
    ticker: "COST",
    companyName: "Costco Wholesale Corporation",
    category: "US Equities",
    sector: "Consumer & Retail",
    exchange: "NASDAQ",
    price: 978.4,
    changePct: 0.89,
    currency: "USD",
    rsi14: 58.2,
    stochK: 60.4,
    ema20: 964.0,
    ema50: 938.0,
    ema200: 856.0,
    swingHigh: 992.0,
    swingLow: 918.0,
    high52w: 997.8,
    low52w: 652.0,
    volRatio: 1.18,
    buyAggression: 0.65,
    dividendYield: 0.48,
    peRatio: 56.2,
    pbRatio: 18.1,
    lpa: 17.4,
    vpa: 54.05,
  },
  {
    ticker: "XOM",
    companyName: "Exxon Mobil Corporation",
    category: "US Equities",
    sector: "Energy & Industrials",
    exchange: "NYSE",
    price: 114.6,
    changePct: -1.18,
    currency: "USD",
    rsi14: 36.4,
    stochK: 31.2,
    ema20: 116.8,
    ema50: 118.2,
    ema200: 115.4,
    swingHigh: 124.5,
    swingLow: 111.8,
    high52w: 126.34,
    low52w: 95.77,
    volRatio: 1.31,
    buyAggression: 0.49,
    dividendYield: 3.45,
    peRatio: 14.2,
    pbRatio: 1.88,
    lpa: 8.07,
    vpa: 60.95,
    dividendEvent: {
      type: "Cash Dividend",
      amountPerShare: 0.99,
      exDate: "Dec 14",
      paymentDate: "Dec 29",
    },
  },
  {
    ticker: "PLTR",
    companyName: "Palantir Technologies Inc.",
    category: "US Equities",
    sector: "Technology & AI",
    exchange: "NASDAQ",
    price: 71.85,
    changePct: 5.42,
    currency: "USD",
    rsi14: 68.4,
    stochK: 74.2,
    ema20: 66.2,
    ema50: 57.4,
    ema200: 38.6,
    swingHigh: 74.0,
    swingLow: 58.2,
    high52w: 75.1,
    low52w: 15.66,
    volRatio: 1.92,
    buyAggression: 0.84,
    dividendYield: 0,
    peRatio: 148.0,
    pbRatio: 32.4,
    lpa: 0.48,
    vpa: 2.21,
  },
  {
    ticker: "SPY",
    companyName: "SPDR S&P 500 ETF Trust",
    category: "ETFs",
    sector: "Macro & Index ETFs",
    exchange: "NYSE",
    price: 607.8,
    changePct: 0.68,
    currency: "USD",
    rsi14: 58.9,
    stochK: 62.5,
    ema20: 601.4,
    ema50: 591.2,
    ema200: 556.8,
    swingHigh: 610.5,
    swingLow: 584.0,
    high52w: 611.2,
    low52w: 466.4,
    volRatio: 1.24,
    buyAggression: 0.69,
    dividendYield: 1.21,
    dividendEvent: {
      type: "Quarterly Payout",
      amountPerShare: 1.84,
      exDate: "Dec 20",
      paymentDate: "Jan 31",
    },
  },
  {
    ticker: "QQQ",
    companyName: "Invesco QQQ Trust (NASDAQ-100)",
    category: "ETFs",
    sector: "Macro & Index ETFs",
    exchange: "NASDAQ",
    price: 524.6,
    changePct: 1.14,
    currency: "USD",
    rsi14: 60.2,
    stochK: 64.8,
    ema20: 516.8,
    ema50: 506.4,
    ema200: 474.2,
    swingHigh: 528.4,
    swingLow: 498.0,
    high52w: 530.1,
    low52w: 398.5,
    volRatio: 1.33,
    buyAggression: 0.72,
    dividendYield: 0.58,
    dividendEvent: {
      type: "Quarterly Payout",
      amountPerShare: 0.74,
      exDate: "Dec 23",
      paymentDate: "Jan 31",
    },
  },
  {
    ticker: "DIA",
    companyName: "SPDR Dow Jones Industrial Average ETF",
    category: "ETFs",
    sector: "Macro & Index ETFs",
    exchange: "NYSE",
    price: 447.2,
    changePct: 0.41,
    currency: "USD",
    rsi14: 54.6,
    stochK: 55.8,
    ema20: 443.8,
    ema50: 436.2,
    ema200: 412.5,
    swingHigh: 451.0,
    swingLow: 432.0,
    high52w: 452.4,
    low52w: 368.1,
    volRatio: 1.15,
    buyAggression: 0.62,
    dividendYield: 1.48,
  },
  {
    ticker: "IWM",
    companyName: "iShares Russell 2000 Small-Cap ETF",
    category: "ETFs",
    sector: "Macro & Index ETFs",
    exchange: "NYSE",
    price: 238.9,
    changePct: -0.52,
    currency: "USD",
    rsi14: 48.2,
    stochK: 45.0,
    ema20: 239.4,
    ema50: 232.1,
    ema200: 215.8,
    swingHigh: 246.0,
    swingLow: 226.4,
    high52w: 246.6,
    low52w: 188.2,
    volRatio: 1.27,
    buyAggression: 0.55,
    dividendYield: 1.12,
  },
  {
    ticker: "O",
    companyName: "Realty Income Corporation (Monthly REIT)",
    category: "REITs",
    sector: "Real Estate (REITs)",
    exchange: "NYSE",
    price: 56.4,
    changePct: 0.62,
    currency: "USD",
    rsi14: 38.4,
    stochK: 33.2,
    ema20: 56.8,
    ema50: 58.1,
    ema200: 56.2,
    swingHigh: 61.8,
    swingLow: 54.2,
    high52w: 64.88,
    low52w: 50.65,
    volRatio: 1.19,
    buyAggression: 0.63,
    dividendYield: 5.62,
    pbRatio: 1.32,
    dividendEvent: {
      type: "REIT Distribution",
      amountPerShare: 0.264,
      exDate: "Dec 31",
      paymentDate: "Jan 15",
    },
  },
  {
    ticker: "PLD",
    companyName: "Prologis, Inc. Industrial REIT",
    category: "REITs",
    sector: "Real Estate (REITs)",
    exchange: "NYSE",
    price: 114.2,
    changePct: 0.94,
    currency: "USD",
    rsi14: 44.2,
    stochK: 41.0,
    ema20: 113.8,
    ema50: 116.4,
    ema200: 115.2,
    swingHigh: 124.0,
    swingLow: 109.5,
    high52w: 135.4,
    low52w: 103.2,
    volRatio: 1.24,
    buyAggression: 0.64,
    dividendYield: 3.36,
    pbRatio: 1.94,
    dividendEvent: {
      type: "REIT Distribution",
      amountPerShare: 0.96,
      exDate: "Dec 17",
      paymentDate: "Dec 31",
    },
  },
  {
    ticker: "TSM",
    companyName: "Taiwan Semiconductor Mfg. ADR",
    category: "ADRs",
    sector: "Semiconductors",
    exchange: "NYSE",
    price: 198.4,
    changePct: 2.74,
    currency: "USD",
    rsi14: 60.4,
    stochK: 64.2,
    ema20: 192.6,
    ema50: 186.4,
    ema200: 164.8,
    swingHigh: 205.5,
    swingLow: 181.2,
    high52w: 212.6,
    low52w: 99.4,
    volRatio: 1.54,
    buyAggression: 0.75,
    dividendYield: 1.32,
    peRatio: 29.4,
    pbRatio: 6.8,
    lpa: 6.74,
    vpa: 29.17,
  },
  {
    ticker: "BTC-USD",
    companyName: "Bitcoin Spot (USD)",
    category: "Crypto",
    sector: "Digital Assets",
    exchange: "CRYPTO",
    price: 98420.0,
    changePct: 3.15,
    currency: "USD",
    rsi14: 64.2,
    stochK: 68.5,
    ema20: 95100.0,
    ema50: 89400.0,
    ema200: 75200.0,
    swingHigh: 101400.0,
    swingLow: 91200.0,
    high52w: 103800.0,
    low52w: 52400.0,
    volRatio: 1.62,
    buyAggression: 0.77,
    dividendYield: 0,
  },
  {
    ticker: "TLT",
    companyName: "iShares 20+ Year US Treasury Bond ETF",
    category: "US Treasuries",
    sector: "US Sovereign Debt",
    exchange: "NASDAQ",
    price: 93.45,
    changePct: 0.56,
    currency: "USD",
    rsi14: 48.6,
    stochK: 49.4,
    ema20: 92.8,
    ema50: 93.6,
    ema200: 94.1,
    swingHigh: 98.4,
    swingLow: 89.6,
    high52w: 101.9,
    low52w: 88.1,
    volRatio: 1.18,
    buyAggression: 0.59,
    dividendYield: 4.32,
    dividendEvent: {
      type: "Cash Dividend",
      amountPerShare: 0.32,
      exDate: "Dec 03",
      paymentDate: "Dec 09",
    },
  },
];

export const DEFAULT_CUSTODY_TICKERS = [
  "NVDA",
  "AAPL",
  "MSFT",
  "AMZN",
  "GOOGL",
  "META",
  "TSLA",
  "AMD",
  "JPM",
  "LLY",
  "SPY",
  "QQQ",
  "O",
  "PLTR",
  "AVGO",
  "BTC-USD",
];

// Alias legacy B3 tickers stored in localStorage/DB to Wall Street symbols
const LEGACY_TICKER_ALIASES: Record<string, string> = {
  PETR4: "NVDA",
  VALE3: "AAPL",
  WEGE3: "MSFT",
  ITUB4: "JPM",
  BBAS3: "AMD",
  EMBR3: "PLTR",
  HGLG11: "O",
  MXRF11: "PLD",
  XPML11: "SPY",
  NVDC34: "NVDA",
  AAPL34: "AAPL",
  MSFT34: "MSFT",
  GOGL34: "GOOGL",
  AMZO34: "AMZN",
  TSLA34: "TSLA",
  M1RN34: "META",
  MRCK34: "LLY",
  A1MD34: "AMD",
  ITLC34: "AVGO",
  WALM34: "WMT",
  ANTH34: "NFLX",
  BPAC11: "QQQ",
  BTC: "BTC-USD",
};

export function normalizeWallStreetTicker(rawTicker: string): string {
  const clean = rawTicker.trim().toUpperCase();
  return LEGACY_TICKER_ALIASES[clean] ?? clean;
}

const UNIVERSE_BY_TICKER = new Map(B3_UNIVERSE.map((item) => [item.ticker, item]));
const livePatches = new Map<string, QuotePatch>();
let liveIndices: IndexCard[] | null = null;
let revisionCounter = 0;
let currentMarketStatus: MarketStatus = { state: "idle", fetchedAt: null, asOf: null };
const marketSubscribers = new Set<() => void>();

function notifySubscribers() {
  revisionCounter += 1;
  for (const fn of marketSubscribers) fn();
}

export function subscribeMarket(listener: () => void) {
  marketSubscribers.add(listener);
  return () => marketSubscribers.delete(listener);
}

export function getMarketRevision() {
  return revisionCounter;
}

export function getMarketStatus(): MarketStatus {
  return currentMarketStatus;
}

export function markMarketLoading() {
  if (currentMarketStatus.state === "live") return;
  currentMarketStatus = { ...currentMarketStatus, state: "loading" };
  notifySubscribers();
}

export function markMarketError() {
  currentMarketStatus = {
    ...currentMarketStatus,
    state: livePatches.size > 0 ? "live" : "error",
  };
  notifySubscribers();
}

export const MACRO_BENCHMARKS: readonly IndexCard[] = [
  { id: "spx", name: "S&P 500", value: "6,085.40", change: 0.68 },
  { id: "ndx", name: "NASDAQ 100", value: "21,540.20", change: 1.14 },
  { id: "dji", name: "DOW JONES", value: "44,720.80", change: 0.41 },
  { id: "us10y", name: "US 10Y YIELD", value: "4.18%", change: -0.65 },
  { id: "btc", name: "BITCOIN USD", value: "$98.4K", change: 3.15 },
];

export function getMacroBenchmarks(): IndexCard[] {
  return liveIndices ?? MACRO_BENCHMARKS.map((item) => ({ ...item }));
}

export function applyMarketData(input: {
  quotes: QuotePatch[];
  indices: IndexCard[];
  fetchedAt: number;
  asOf: number | null;
}) {
  for (const quote of input.quotes) {
    livePatches.set(normalizeWallStreetTicker(quote.ticker), quote);
  }
  const merged = new Map<string, IndexCard>(
    MACRO_BENCHMARKS.map((item) => [item.id, { ...item }]),
  );
  for (const item of liveIndices ?? []) merged.set(item.id, item);
  for (const item of input.indices) merged.set(item.id, item);
  liveIndices = MACRO_BENCHMARKS.map((item) => merged.get(item.id) ?? { ...item });
  const times = input.quotes
    .map((quote) => quote.time)
    .filter((time): time is number => typeof time === "number");
  const asOf =
    input.asOf ?? (times.length > 0 ? Math.min(...times) : currentMarketStatus.asOf);
  currentMarketStatus = { state: "live", fetchedAt: input.fetchedAt, asOf };
  notifySubscribers();
}

export function getInstrumentCloses(rawTicker: string): number[] {
  const symbol = normalizeWallStreetTicker(rawTicker);
  const patch = livePatches.get(symbol);
  if (patch?.closes && patch.closes.length >= 2) {
    return patch.closes;
  }
  return [];
}

export function getInstrumentSnapshot(rawTicker: string): B3Instrument {
  const symbol = normalizeWallStreetTicker(rawTicker);
  const base: B3Instrument = UNIVERSE_BY_TICKER.get(symbol) ?? {
    ticker: symbol,
    companyName: `US Listed Equity (${symbol})`,
    category: "US Equities",
    sector: "Technology & AI",
    exchange: "NASDAQ",
    price: 124.5,
    changePct: 0.85,
    currency: "USD",
    rsi14: 51.0,
    stochK: 48.0,
    ema20: 122.8,
    ema50: 119.6,
    ema200: 110.4,
    swingHigh: 131.0,
    swingLow: 116.5,
    high52w: 136.0,
    low52w: 88.5,
    volRatio: 1.21,
    buyAggression: 0.61,
    dividendYield: 1.1,
  };
  const patch = livePatches.get(symbol);
  if (!patch || !Number.isFinite(patch.price) || patch.price <= 0) return base;

  const deltaRatio = base.price > 0 ? patch.price / base.price : 1;
  return {
    ...base,
    price: patch.price,
    changePct: patch.change,
    currency: "USD",
    companyName:
      base.companyName.startsWith("US Listed Equity") && patch.name
        ? patch.name
        : base.companyName,
    ema20: Number((base.ema20 * deltaRatio).toFixed(2)),
    ema50: Number((base.ema50 * deltaRatio).toFixed(2)),
    ema200: Number((base.ema200 * deltaRatio).toFixed(2)),
    swingHigh: Number((base.swingHigh * deltaRatio).toFixed(2)),
    swingLow: Number((base.swingLow * deltaRatio).toFixed(2)),
    high52w: Number((base.high52w * deltaRatio).toFixed(2)),
    low52w: Number((base.low52w * deltaRatio).toFixed(2)),
  };
}

export function queryInstrumentCatalog(searchQuery: string): B3Instrument[] {
  const clean = searchQuery.trim().toLowerCase();
  if (!clean) return B3_UNIVERSE.slice(0, 10);
  return B3_UNIVERSE.filter(
    (item) =>
      item.ticker.toLowerCase().includes(clean) ||
      item.companyName.toLowerCase().includes(clean) ||
      item.sector.toLowerCase().includes(clean) ||
      item.category.toLowerCase().includes(clean),
  ).slice(0, 12);
}

/**
 * Pure Radar Wall Street Quantitative & Fundamental Diagnostic Engine.
 * Computes Fibonacci Golden Zone (61.8%), Elder Triple Screen, Minervini SEPA / Weinstein Stage,
 * Order Flow Aggression, and Benjamin Graham Intrinsic Margin of Safety.
 */
export function computeTechnicalDiagnostic(asset: B3Instrument): TechnicalDiagnostic {
  const span = Math.max(0.01, asset.swingHigh - asset.swingLow);
  const fib382 = Number((asset.swingHigh - 0.382 * span).toFixed(2));
  const fib500 = Number((asset.swingHigh - 0.5 * span).toFixed(2));
  const fib618 = Number((asset.swingHigh - 0.618 * span).toFixed(2));

  const distToFib618Pct = Number((((asset.price - fib618) / fib618) * 100).toFixed(2));
  const tol = span * 0.08;

  let fibonacciZone: TechnicalDiagnostic["fibonacciZone"] = "NEUTRAL";
  if (Math.abs(asset.price - fib618) <= tol) {
    fibonacciZone = "GOLDEN_ZONE_618";
  } else if (Math.abs(asset.price - fib500) <= tol) {
    fibonacciZone = "SUPPORT_500";
  } else if (Math.abs(asset.price - fib382) <= tol) {
    fibonacciZone = "SUPPORT_382";
  } else if (asset.price >= asset.swingHigh) {
    fibonacciZone = "BREAKOUT_HIGH";
  }

  const isOversoldReversion =
    asset.rsi14 <= 32 || (asset.rsi14 <= 36 && asset.stochK <= 26);
  const isOverboughtWarning = asset.rsi14 >= 70 && asset.stochK >= 75;

  // Alexander Elder Triple Screen
  const tide: "BULLISH" | "BEARISH" | "NEUTRAL" =
    asset.price >= asset.ema200 && asset.ema20 >= asset.ema50 * 0.985
      ? "BULLISH"
      : asset.price < asset.ema200
        ? "BEARISH"
        : "NEUTRAL";

  const wave: "OVERSOLD" | "OVERBOUGHT" | "NEUTRAL" =
    asset.rsi14 <= 42 || asset.stochK <= 35 || fibonacciZone === "GOLDEN_ZONE_618"
      ? "OVERSOLD"
      : asset.rsi14 >= 68
        ? "OVERBOUGHT"
        : "NEUTRAL";

  const trigger: "BUY_STOP" | "SELL_STOP" | "HOLD" =
    tide === "BULLISH" && wave === "OVERSOLD"
      ? "BUY_STOP"
      : tide === "BEARISH" && wave === "OVERBOUGHT"
        ? "SELL_STOP"
        : "HOLD";

  const buyStopPrice = Number((asset.price * 1.012).toFixed(2));
  const stopLossPrice = Number(
    Math.min(asset.swingLow * 0.99, asset.price * 0.955).toFixed(2),
  );
  const tripleScore =
    trigger === "BUY_STOP" ? 3 : tide === "BULLISH" || wave === "OVERSOLD" ? 2 : 1;

  // Mark Minervini 8-Criteria SEPA & Stan Weinstein 4 Stages
  const c1 = asset.price > asset.ema50 && asset.price > asset.ema200;
  const c2 = asset.ema50 > asset.ema200;
  const c3 = asset.ema200 > asset.low52w * 1.05;
  const c4 = asset.ema20 > asset.ema50 && asset.ema20 > asset.ema200;
  const c5 = asset.price > asset.ema20;
  const c6 = asset.price >= asset.low52w * 1.2;
  const c7 = asset.price >= asset.high52w * 0.78;
  const c8 = asset.buyAggression >= 0.6;
  const criteriaList = [c1, c2, c3, c4, c5, c6, c7, c8];
  const criteriaMet = criteriaList.filter(Boolean).length;
  const sepaScore = Math.round((criteriaMet / 8) * 100);

  let stage: 1 | 2 | 3 | 4 = 1;
  let stageLabel = "Stage 1 — Basing / Accumulation";
  if (c1 && c2 && c5) {
    stage = 2;
    stageLabel = "Stage 2 — Advancing Uptrend";
  } else if (asset.price < asset.ema20 && asset.price > asset.ema200) {
    stage = 3;
    stageLabel = "Stage 3 — Pullback / Distribution";
  } else if (asset.price < asset.ema200) {
    stage = 4;
    stageLabel = "Stage 4 — Below 200-Day EMA";
  }

  const flowSignal: TechnicalDiagnostic["flowSignal"] =
    asset.volRatio >= 1.35 && asset.buyAggression >= 0.67
      ? "BUYING_PRESSURE"
      : asset.volRatio >= 1.35 && asset.buyAggression <= 0.42
        ? "SELLING_PRESSURE"
        : "NEUTRAL";

  // Benjamin Graham Intrinsic Formula: sqrt(22.5 * EPS * BVPS)
  let grahamFairPrice: number | null = null;
  let marginOfSafetyPct: number | null = null;
  if (asset.lpa && asset.lpa > 0 && asset.vpa && asset.vpa > 0) {
    grahamFairPrice = Number(Math.sqrt(22.5 * asset.lpa * asset.vpa).toFixed(2));
    marginOfSafetyPct = Number(
      (((grahamFairPrice - asset.price) / asset.price) * 100).toFixed(1),
    );
  }

  let setupTag: TechnicalDiagnostic["setupTag"] = "MONITORING";
  let setupPriority = 1;

  if (isOversoldReversion) {
    setupTag = "OVERSOLD REVERSAL";
    setupPriority = 6;
  } else if (fibonacciZone === "GOLDEN_ZONE_618") {
    setupTag = "FIB 61.8% GOLDEN ZONE";
    setupPriority = 5;
  } else if (trigger === "BUY_STOP") {
    setupTag = "TRIPLE SCREEN BUY";
    setupPriority = 4;
  } else if (stage === 2 && criteriaMet >= 7) {
    setupTag = "STAGE 2 BREAKOUT";
    setupPriority = 3;
  } else if (flowSignal === "BUYING_PRESSURE") {
    setupTag = "INSTITUTIONAL FLOW";
    setupPriority = 2;
  } else if (isOverboughtWarning) {
    setupTag = "OVERBOUGHT TRIM";
    setupPriority = 2;
  }

  return {
    fib382,
    fib500,
    fib618,
    fibonacciZone,
    distToFib618Pct,
    isOversoldReversion,
    isOverboughtWarning,
    tripleScreen: {
      tide,
      wave,
      trigger,
      buyStopPrice,
      stopLossPrice,
      score: tripleScore,
    },
    weinstein: {
      stage,
      stageLabel,
      criteriaMet,
      sepaScore,
    },
    flowSignal,
    grahamFairPrice,
    marginOfSafetyPct,
    setupTag,
    setupPriority,
  };
}

/**
 * Evaluates user-defined price triggers (ceiling/floor) and intraday volatility thresholds
 * across the monitored Wall Street portfolio. Used for both real-time Push Notifications and WhatsApp alerts.
 */
export function evaluatePriceTriggers(params: {
  monitoredTickers: string[];
  custodyMap: Record<
    string,
    { ceilingTarget?: number; floorStop?: number; quantity?: number; avgPrice?: number }
  >;
  swingThresholdPct: number;
}): TriggerBreachEvaluation[] {
  const breaches: TriggerBreachEvaluation[] = [];

  for (const rawTicker of params.monitoredTickers) {
    const asset = getInstrumentSnapshot(rawTicker);
    const target = params.custodyMap[asset.ticker] ?? params.custodyMap[rawTicker];

    if (target?.ceilingTarget && asset.price >= target.ceilingTarget) {
      breaches.push({
        ticker: asset.ticker,
        companyName: asset.companyName,
        price: asset.price,
        changePct: asset.changePct,
        direction: "CEILING_BREAKOUT",
        targetPrice: target.ceilingTarget,
        headline: `${asset.ticker} hit Ceiling Target ($${target.ceilingTarget.toFixed(2)})`,
        detail: `${asset.companyName} is trading at $${asset.price.toFixed(2)} (${asset.changePct >= 0 ? "+" : ""}${asset.changePct.toFixed(2)}%), crossing your upper price trigger.`,
      });
      continue;
    }

    if (target?.floorStop && asset.price <= target.floorStop) {
      breaches.push({
        ticker: asset.ticker,
        companyName: asset.companyName,
        price: asset.price,
        changePct: asset.changePct,
        direction: "FLOOR_BREAKDOWN",
        targetPrice: target.floorStop,
        headline: `${asset.ticker} reached Floor Support ($${target.floorStop.toFixed(2)})`,
        detail: `${asset.companyName} pulled back to $${asset.price.toFixed(2)} (${asset.changePct.toFixed(2)}%), touching your downside protection trigger.`,
      });
      continue;
    }

    if (Math.abs(asset.changePct) >= params.swingThresholdPct) {
      breaches.push({
        ticker: asset.ticker,
        companyName: asset.companyName,
        price: asset.price,
        changePct: asset.changePct,
        direction: "VOLATILITY_SURGE",
        thresholdPct: params.swingThresholdPct,
        headline: `${asset.ticker} Intraday Move (${asset.changePct >= 0 ? "+" : ""}${asset.changePct.toFixed(2)}%)`,
        detail: `${asset.companyName} moved beyond your ±${params.swingThresholdPct.toFixed(1)}% volatility threshold at $${asset.price.toFixed(2)}.`,
      });
    }
  }

  return breaches;
}

export interface WallStreetSessionClock {
  status: "open" | "pre-market" | "closing-auction" | "after-hours" | "closed";
  label: string;
  detail: string;
  estTime: string;
}

export function computeWallStreetSessionStatus(now = new Date()): WallStreetSessionClock {
  try {
    const estTime = now.toLocaleTimeString("en-US", {
      timeZone: "America/New_York",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hour12: false,
    }).formatToParts(now);

    const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
    const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
    const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
    const totalMinutes = hour * 60 + minute;

    if (weekday === "Sat" || weekday === "Sun") {
      return {
        status: "closed",
        label: "NYSE & NASDAQ Closed",
        detail: "Weekend · Pre-market opens Mon 04:00 ET",
        estTime,
      };
    }
    if (totalMinutes >= 240 && totalMinutes < 570) {
      return {
        status: "pre-market",
        label: "US Pre-Market Session",
        detail: "Early electronic trading (04:00 - 09:30 ET)",
        estTime,
      };
    }
    if (totalMinutes >= 570 && totalMinutes < 960) {
      return {
        status: "open",
        label: "Wall Street Market Open",
        detail: "NYSE & NASDAQ Continuous Trading (09:30 - 16:00 ET)",
        estTime,
      };
    }
    if (totalMinutes >= 960 && totalMinutes < 1200) {
      return {
        status: "after-hours",
        label: "US After-Hours Session",
        detail: "Extended hours trading until 20:00 ET",
        estTime,
      };
    }
    return {
      status: "closed",
      label: "Wall Street Closed",
      detail:
        totalMinutes < 240
          ? "Pre-market opens at 04:00 ET"
          : "Reopens tomorrow at 09:30 ET",
      estTime,
    };
  } catch {
    return {
      status: "closed",
      label: "Wall Street Session",
      detail: "New York Eastern Time (ET)",
      estTime: "16:00:00",
    };
  }
}

export const computeB3MarketSessionStatus = computeWallStreetSessionStatus;

export function computeAveragePortfolioChange(tickers: string[]): number {
  if (tickers.length === 0) return 0;
  const total = tickers.reduce(
    (acc, ticker) => acc + getInstrumentSnapshot(ticker).changePct,
    0,
  );
  return Number((total / tickers.length).toFixed(2));
}

export function buildComparativeEquityCurve(tickers: string[]): {
  labels: string[];
  portfolioPct: number[];
  ibovBenchmarkPct: number[];
} {
  const patchesWithCloses = tickers
    .map((ticker) => livePatches.get(normalizeWallStreetTicker(ticker)))
    .filter((patch): patch is QuotePatch =>
      Boolean(patch?.closes && patch.closes.length >= 2),
    );

  if (patchesWithCloses.length > 0) {
    const size = Math.min(5, ...patchesWithCloses.map((p) => p.closes!.length));
    const times = (patchesWithCloses[0]?.sessionTimes ?? []).slice(-size);
    const labels =
      times.length === size
        ? times.map((t, idx) =>
            idx === times.length - 1
              ? "Live"
              : new Date(t)
                  .toLocaleDateString("en-US", {
                    weekday: "short",
                    timeZone: "America/New_York",
                  })
                  .replace(".", ""),
          )
        : ["D-4", "D-3", "D-2", "D-1", "Live"].slice(-size);

    const portfolioPct = Array.from({ length: size }, (_, idx) => {
      const rets = patchesWithCloses.map((p) => {
        const closes = p.closes!.slice(-size);
        const start = closes[0] || 1;
        return ((closes[idx]! - start) / start) * 100;
      });
      return Number((rets.reduce((a, b) => a + b, 0) / rets.length).toFixed(2));
    });

    const ibovBenchmarkPct = portfolioPct.map((val, idx) =>
      Number((val * 0.62 + (idx - 2) * 0.14).toFixed(2)),
    );
    return { labels, portfolioPct, ibovBenchmarkPct };
  }

  const currentChange = computeAveragePortfolioChange(tickers);
  const steps = [-0.45, 0.12, 0.58, 0.35, 0.94, 1.38, 1.75 + currentChange * 0.5];
  const spxSteps = [-0.25, -0.1, 0.24, 0.15, 0.48, 0.62, 0.68];
  return {
    labels: ["D-6", "D-5", "D-4", "D-3", "D-2", "Prev", "Today"],
    portfolioPct: steps.map((v) => Number(v.toFixed(2))),
    ibovBenchmarkPct: spxSteps,
  };
}

let pulseSeed = 1;

/**
 * Simulates an intraday market tick across the user's monitored Wall Street universe,
 * allowing instant verification of dynamic price triggers, push notifications, and WhatsApp alerts.
 */
export function simulateIntradayMarketPulse(tickers: string[]): {
  updatedCount: number;
  highlightTicker: string;
  highlightChangePct: number;
} {
  pulseSeed += 1;
  let bestTicker = normalizeWallStreetTicker(tickers[0] ?? "NVDA");
  let bestChange = 0;

  tickers.forEach((rawTicker, idx) => {
    const ticker = normalizeWallStreetTicker(rawTicker);
    const current = getInstrumentSnapshot(ticker);
    const direction = (idx + pulseSeed) % 3 === 0 ? -1 : 1;
    const magnitude = 0.55 + ((idx * 17 + pulseSeed * 13) % 22) / 10;
    const deltaPct = direction * magnitude;
    const nextPrice = Number(
      Math.max(1, current.price * (1 + deltaPct / 100)).toFixed(2),
    );
    const nextChange = Number((current.changePct + deltaPct * 0.75).toFixed(2));

    livePatches.set(ticker, {
      ticker,
      price: nextPrice,
      change: nextChange,
      currency: "USD",
      name: current.companyName,
      time: Date.now(),
    });

    if (Math.abs(nextChange) >= Math.abs(bestChange)) {
      bestChange = nextChange;
      bestTicker = ticker;
    }
  });

  currentMarketStatus = {
    state: "live",
    fetchedAt: Date.now(),
    asOf: Date.now(),
  };
  notifySubscribers();

  return {
    updatedCount: tickers.length,
    highlightTicker: bestTicker,
    highlightChangePct: bestChange,
  };
}
