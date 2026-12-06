import { useEffect, useSyncExternalStore } from "react";
import { createServerFn } from "@tanstack/react-start";
import {
  applyMarketData,
  getMarketRevision,
  markMarketError,
  markMarketLoading,
  normalizeWallStreetTicker,
  subscribeMarket,
  type Currency,
  type IndexCard,
  type QuotePatch,
} from "@/lib/market";
import { useSentinelStore } from "@/lib/store";

type YahooBar = {
  price: number;
  change: number;
  currency: Currency;
  name: string;
  time: number;
  closes: number[];
  sessionTimes: number[];
};

type QuoteBundle = {
  quotes: QuotePatch[];
  indices: IndexCard[];
  fetchedAt: number;
  asOf: number | null;
};

const INDEXES = [
  { id: "spx", name: "S&P 500", symbol: "^GSPC", fallbackSymbol: "SPY", format: "number" },
  { id: "ndx", name: "NASDAQ 100", symbol: "^NDX", fallbackSymbol: "QQQ", format: "number" },
  { id: "dji", name: "DOW JONES", symbol: "^DJI", fallbackSymbol: "DIA", format: "number" },
  { id: "us10y", name: "US 10Y YIELD", symbol: "^TNX", fallbackSymbol: "TLT", format: "yield" },
  { id: "btc", name: "BITCOIN USD", symbol: "BTC-USD", fallbackSymbol: "BTC-USD", format: "btc" },
] as const;

const cache = new Map<string, { at: number; bundle: QuoteBundle }>();
const CACHE_MS = 25_000;

function toYahoo(rawTicker: string) {
  const ticker = normalizeWallStreetTicker(rawTicker);
  if (ticker === "BTC" || ticker === "BITCOIN" || ticker === "BTC-USD") return "BTC-USD";
  if (ticker === "BRK.B") return "BRK-B";
  return ticker;
}

function formatIndex(
  format: (typeof INDEXES)[number]["format"],
  price: number,
) {
  if (format === "yield") {
    return `${price.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}%`;
  }
  if (format === "btc") {
    return `$${(price / 1000).toLocaleString("en-US", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })}K`;
  }
  return price.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

async function fetchYahooSingleHost(
  host: string,
  symbol: string,
): Promise<YahooBar | null> {
  const url = `https://${host}/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1mo`;
  try {
    const response = await fetch(url, {
      headers: {
        accept: "application/json",
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as {
      chart?: {
        result?: Array<{
          meta?: Record<string, unknown>;
          timestamp?: number[];
          indicators?: { quote?: Array<{ close?: Array<number | null> }> };
        }>;
      };
    };
    const result = body.chart?.result?.[0];
    const meta = result?.meta;
    const price = Number(meta?.regularMarketPrice);
    if (!result || !Number.isFinite(price) || price <= 0) return null;

    const timestamps = result.timestamp ?? [];
    const rawCloses = result.indicators?.quote?.[0]?.close ?? [];
    const closes: number[] = [];
    const sessionTimes: number[] = [];
    timestamps.forEach((time, index) => {
      const close = rawCloses[index];
      if (typeof close === "number" && Number.isFinite(close) && close > 0) {
        closes.push(Number(close.toFixed(2)));
        sessionTimes.push(time * 1000);
      }
    });

    const prevCloseFromSeries =
      closes.length >= 2 ? closes[closes.length - 2] : undefined;
    const previous = Number(
      prevCloseFromSeries ??
        meta?.regularMarketPreviousClose ??
        meta?.chartPreviousClose,
    );
    const reported = Number(meta?.regularMarketChangePercent);
    const change =
      Number.isFinite(previous) && previous > 0
        ? Number((((price - previous) / previous) * 100).toFixed(2))
        : Number.isFinite(reported)
          ? Number(reported.toFixed(2))
          : 0;

    const name = String(meta?.shortName || meta?.longName || "");
    const time = Number(meta?.regularMarketTime);
    return {
      price: Number(price.toFixed(2)),
      change,
      currency: "USD",
      name,
      time: Number.isFinite(time) ? time * 1000 : Date.now(),
      closes,
      sessionTimes,
    };
  } catch {
    return null;
  }
}

async function fetchYahoo(
  symbol: string,
  fallbackSymbol?: string,
): Promise<YahooBar | null> {
  const primary =
    (await fetchYahooSingleHost("query1.finance.yahoo.com", symbol)) ??
    (await fetchYahooSingleHost("query2.finance.yahoo.com", symbol));
  if (primary) return primary;
  if (fallbackSymbol && fallbackSymbol !== symbol) {
    return (
      (await fetchYahooSingleHost("query1.finance.yahoo.com", fallbackSymbol)) ??
      (await fetchYahooSingleHost("query2.finance.yahoo.com", fallbackSymbol))
    );
  }
  return null;
}

async function mapPool<T, R>(
  items: readonly T[],
  limit: number,
  task: (item: T) => Promise<R>,
) {
  const output: R[] = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      output[index] = await task(items[index]!);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => worker()),
  );
  return output;
}

async function loadBundle(
  tickers: string[],
  forceRefresh = false,
): Promise<QuoteBundle> {
  const normalizedTickers = Array.from(
    new Set(tickers.map(normalizeWallStreetTicker)),
  );
  const key = normalizedTickers.slice().sort().join(",");
  const hit = cache.get(key);
  if (!forceRefresh && hit && Date.now() - hit.at < CACHE_MS) {
    return hit.bundle;
  }

  const [bars, indexBars] = await Promise.all([
    mapPool(normalizedTickers, 6, async (ticker) => ({
      ticker,
      bar: await fetchYahoo(toYahoo(ticker)),
    })),
    mapPool(INDEXES, 5, async (item) => ({
      item,
      bar: await fetchYahoo(item.symbol, item.fallbackSymbol),
    })),
  ]);

  const quotes: QuotePatch[] = bars
    .filter((row): row is { ticker: string; bar: YahooBar } =>
      Boolean(row.bar),
    )
    .map((row) => ({
      ticker: row.ticker,
      price: row.bar.price,
      change: row.bar.change,
      currency: "USD",
      name: row.bar.name,
      closes: row.bar.closes,
      sessionTimes: row.bar.sessionTimes,
      time: row.bar.time,
    }));

  const indices: IndexCard[] = indexBars
    .filter(
      (row): row is { item: (typeof INDEXES)[number]; bar: YahooBar } =>
        Boolean(row.bar),
    )
    .map((row) => ({
      id: row.item.id,
      name: row.item.name,
      value: formatIndex(row.item.format, row.bar.price),
      change: row.bar.change,
      rawPrice: row.bar.price,
      closes: row.bar.closes,
      sessionTimes: row.bar.sessionTimes,
    }));

  const equityTimes = quotes
    .map((quote) => quote.time)
    .filter((time): time is number => typeof time === "number");
  const bundle: QuoteBundle = {
    quotes,
    indices,
    fetchedAt: Date.now(),
    asOf: equityTimes.length > 0 ? Math.max(...equityTimes) : Date.now(),
  };
  if (quotes.length > 0 || indices.length > 0) {
    cache.set(key, { at: Date.now(), bundle });
  }
  return bundle;
}

export const getQuotes = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const obj = (input as { tickers?: unknown; forceRefresh?: unknown } | null) ?? {};
    const tickers = Array.isArray(obj.tickers) ? obj.tickers : [];
    const clean = [
      ...new Set(
        tickers
          .map((item) => normalizeWallStreetTicker(String(item)))
          .filter((item) => /^[A-Z0-9.-]{1,12}$/.test(item)),
      ),
    ].slice(0, 40);
    return {
      tickers: clean,
      forceRefresh: Boolean(obj.forceRefresh),
    };
  })
  .handler(async ({ data }) => loadBundle(data.tickers, data.forceRefresh));

export async function refreshLiveQuotesNow(tickers: string[]): Promise<{
  ok: boolean;
  updatedCount: number;
}> {
  markMarketLoading();
  try {
    const bundle = await getQuotes({
      data: { tickers, forceRefresh: true },
    });
    if (bundle.quotes.length === 0 && bundle.indices.length === 0) {
      markMarketError();
      return { ok: false, updatedCount: 0 };
    }
    applyMarketData(bundle);
    return { ok: true, updatedCount: bundle.quotes.length };
  } catch {
    markMarketError();
    return { ok: false, updatedCount: 0 };
  }
}

export function useMarketFeed() {
  const follows = useSentinelStore((state) => state.monitoredTickers);
  const revision = useSyncExternalStore(
    subscribeMarket,
    getMarketRevision,
    getMarketRevision,
  );
  const key = follows.join(",");

  useEffect(() => {
    let stop = false;
    async function run() {
      markMarketLoading();
      try {
        const bundle = await getQuotes({ data: { tickers: follows } });
        if (stop) return;
        if (bundle.quotes.length === 0 && bundle.indices.length === 0) {
          markMarketError();
          return;
        }
        applyMarketData(bundle);
      } catch {
        if (!stop) markMarketError();
      }
    }
    void run();
    const timer = window.setInterval(() => void run(), 30_000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [follows, key]);

  return revision;
}
