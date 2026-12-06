import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  buildSingleInstrumentRaioX,
  type CustodyAllocation,
} from "@/lib/feed";
import {
  formatInstrumentPrice,
  formatUsdCurrency,
} from "@/lib/format";
import {
  DEFAULT_CUSTODY_TICKERS,
  evaluatePriceTriggers,
  getInstrumentSnapshot,
  normalizeWallStreetTicker,
} from "@/lib/market";
import {
  DEFAULT_ACTIVE_MODULES,
  resolveTierSpec,
  type SentinelModuleCode,
  type TierCode,
} from "@/lib/plans";
import {
  fetchPortfolioFromDb,
  identifyUserInDb,
  savePortfolioToDb,
} from "@/lib/portfolio-api";

export interface TerminalMessage {
  id: string;
  sender: "operator" | "sentinel";
  content: string;
  timestamp: string;
}

export interface PushNotificationItem {
  id: string;
  ticker: string;
  title: string;
  body: string;
  direction: "CEILING_BREAKOUT" | "FLOOR_BREAKDOWN" | "VOLATILITY_SURGE";
  price: number;
  changePct: number;
  timestamp: string;
  read: boolean;
}

type UpgradeModalPrompt = { title: string; description: string } | null;

export interface SentinelWorkspaceState {
  userUid: string;
  userEmail: string;
  idToken: string | null; // Kept in memory only (never persisted to localStorage)
  investorName: string;
  activeTier: TierCode;
  monitoredTickers: string[];
  custodyMap: Record<string, CustodyAllocation>;
  activeModules: Record<SentinelModuleCode, boolean>;
  swingThresholdPct: number;
  whatsappNumber: string | null;
  hourlyB3DispatchEnabled: boolean;
  dailyClosingTime: string;
  lastDispatchedSlot: string;
  quietHoursEnabled: boolean;
  pushNotificationsEnabled: boolean;
  pushPermissionStatus: "default" | "granted" | "denied";
  pushAlertHistory: PushNotificationItem[];
  hasCompletedOnboarding: boolean;
  onboardingModalOpen: boolean;
  terminalHistory: TerminalMessage[];
  upgradePrompt: UpgradeModalPrompt;
  whatsappModalOpen: boolean;
  // Actions
  setAuthSession: (args: {
    uid: string;
    email: string;
    idToken: string | null;
    displayName?: string | null;
  }) => void;
  setInvestorName: (name: string) => void;
  setActiveTier: (tier: TierCode) => void;
  setMonitoredTickersList: (tickers: string[]) => void;
  enrollInstrument: (
    ticker: string,
  ) => "enrolled" | "duplicate" | "capacity_reached" | "invalid_symbol";
  unenrollInstrument: (ticker: string) => void;
  updateCustodyPosition: (
    ticker: string,
    patch: Partial<CustodyAllocation>,
  ) => void;
  setModuleActive: (code: SentinelModuleCode, enabled: boolean) => void;
  setSwingThresholdPct: (pct: number) => void;
  linkWhatsappChannel: (phone: string) => void;
  unlinkWhatsappChannel: () => void;
  setHourlyB3DispatchEnabled: (enabled: boolean) => void;
  setDailyClosingTime: (timeSlot: string) => void;
  markSlotDispatched: (slotKey: string) => void;
  setQuietHoursEnabled: (enabled: boolean) => void;
  setPushNotificationsEnabled: (enabled: boolean) => void;
  setPushPermissionStatus: (status: "default" | "granted" | "denied") => void;
  triggerPricePushEvaluation: () => PushNotificationItem[];
  markAllPushAlertsRead: () => void;
  clearPushAlertHistory: () => void;
  openOnboardingModal: () => void;
  closeOnboardingModal: () => void;
  completeOnboardingAndSave: (args: {
    investorName: string;
    email?: string;
    whatsappNumber: string;
    selectedTickers: string[];
  }) => Promise<boolean>;
  identifyAndLoadUser: (args: {
    email?: string | null;
    whatsappNumber?: string | null;
    uid?: string | null;
  }) => Promise<{
    found: boolean;
    investorName?: string;
    monitoredCount?: number;
    error?: string;
  }>;
  hydrateFromDatabase: () => Promise<void>;
  persistToDatabase: () => Promise<void>;
  dispatchTerminalCommand: (rawText: string) => void;
  triggerUpgradePrompt: (title: string, description: string) => void;
  dismissUpgradePrompt: () => void;
  openWhatsappModal: () => void;
  closeWhatsappModal: () => void;
  restoreDefaultWorkspace: () => void;
}

const DEFAULT_CUSTODY_MAP: Record<string, CustodyAllocation> = {
  NVDA: {
    quantity: 120,
    avgPrice: 124.5,
    ceilingTarget: 136.0, // Breached above $136.00 -> triggers live ceiling alert
    floorStop: 118.0,
    notes: "AI & Data Center Leader",
  },
  AAPL: {
    quantity: 150,
    avgPrice: 318.4,
    ceilingTarget: 365.0,
    floorStop: 325.0,
    notes: "Core Tech Megacap",
  },
  MSFT: {
    quantity: 80,
    avgPrice: 412.0,
    ceilingTarget: 475.0,
    floorStop: 420.0,
    notes: "Cloud & Enterprise AI",
  },
  AMZN: {
    quantity: 100,
    avgPrice: 232.5,
    ceilingTarget: 275.0,
    floorStop: 238.0,
    notes: "AWS & E-Commerce",
  },
  GOOGL: {
    quantity: 110,
    avgPrice: 264.2,
    ceilingTarget: 305.0,
    floorStop: 268.0,
    notes: "Search & Cloud",
  },
  META: {
    quantity: 60,
    avgPrice: 585.0,
    ceilingTarget: 655.0,
    floorStop: 590.0,
    notes: "Digital Advertising",
  },
  TSLA: {
    quantity: 75,
    avgPrice: 382.0,
    ceilingTarget: 440.0,
    floorStop: 380.0,
    notes: "EV & Autonomy",
  },
  AMD: {
    quantity: 140,
    avgPrice: 425.0,
    ceilingTarget: 485.0,
    floorStop: 415.0,
    notes: "Semiconductors",
  },
  JPM: {
    quantity: 90,
    avgPrice: 298.0,
    ceilingTarget: 340.0,
    floorStop: 295.0,
    notes: "US Money Center Bank",
  },
  LLY: {
    quantity: 40,
    avgPrice: 1340.0,
    ceilingTarget: 1495.0,
    floorStop: 1350.0,
    notes: "Biotech & Healthcare",
  },
  SPY: {
    quantity: 100,
    avgPrice: 695.0,
    ceilingTarget: 755.0,
    floorStop: 700.0,
    notes: "S&P 500 Core Benchmark",
  },
  QQQ: {
    quantity: 80,
    avgPrice: 615.0,
    ceilingTarget: 685.0,
    floorStop: 615.0,
    notes: "NASDAQ-100 Growth",
  },
  O: {
    quantity: 250,
    avgPrice: 56.2,
    ceilingTarget: 64.0,
    floorStop: 55.0,
    notes: "Monthly Dividend REIT",
  },
  PLTR: {
    quantity: 200,
    avgPrice: 148.4,
    ceilingTarget: 170.0, // Breached above $170.00 -> triggers live ceiling breakout
    floorStop: 145.0,
    notes: "Enterprise AI Software",
  },
};

const INITIAL_PUSH_ALERTS: PushNotificationItem[] = [
  {
    id: "push-init-nvda",
    ticker: "NVDA",
    title: "NVDA hit Ceiling Target ($136.00)",
    body: "NVIDIA Corporation is trading at $138.60 (+3.42%), crossing your upper price trigger.",
    direction: "CEILING_BREAKOUT",
    price: 138.6,
    changePct: 3.42,
    timestamp: "10:42 ET",
    read: false,
  },
  {
    id: "push-init-pltr",
    ticker: "PLTR",
    title: "PLTR hit Ceiling Target ($70.00)",
    body: "Palantir Technologies Inc. surged to $71.85 (+5.42%), breaking above your target ceiling.",
    direction: "CEILING_BREAKOUT",
    price: 71.85,
    changePct: 5.42,
    timestamp: "11:15 ET",
    read: false,
  },
  {
    id: "push-init-amd",
    ticker: "AMD",
    title: "AMD reached Floor Support ($140.00)",
    body: "Advanced Micro Devices pulled back to $137.40 (-2.84%), touching your downside protection trigger.",
    direction: "FLOOR_BREAKDOWN",
    price: 137.4,
    changePct: -2.84,
    timestamp: "13:08 ET",
    read: false,
  },
];

const INITIAL_WORKSPACE_VALUES = {
  userUid: "wilton-wallstreet-default",
  userEmail: "camera3.tuca@gmail.com",
  idToken: null as string | null,
  investorName: "Wilton de P. Soares Jr",
  activeTier: "institucional_desk" as TierCode,
  monitoredTickers: [...DEFAULT_CUSTODY_TICKERS],
  custodyMap: { ...DEFAULT_CUSTODY_MAP },
  activeModules: { ...DEFAULT_ACTIVE_MODULES },
  swingThresholdPct: 2.0,
  whatsappNumber: "+55 62 94263-2021" as string | null,
  hourlyB3DispatchEnabled: false,
  dailyClosingTime: "16:15",
  lastDispatchedSlot: "",
  quietHoursEnabled: true,
  pushNotificationsEnabled: true,
  pushPermissionStatus: "default" as "default" | "granted" | "denied",
  pushAlertHistory: [...INITIAL_PUSH_ALERTS],
  hasCompletedOnboarding: false,
  onboardingModalOpen: false,
  terminalHistory: [] as TerminalMessage[],
  upgradePrompt: null as UpgradeModalPrompt,
  whatsappModalOpen: false,
};

function currentNewYorkTime(): string {
  return (
    new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "America/New_York",
    }) + " ET"
  );
}

export function evaluateSentinelCommand(
  rawInput: string,
  state: SentinelWorkspaceState,
): string {
  const trimmed = rawInput.trim();
  const normalized = trimmed
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

  if (!normalized) {
    return "Type a command. Examples: *help*, *portfolio*, *quote NVDA*, *treasury*, *dividends*, or *trigger NVDA 145*.";
  }

  if (["commands", "comandos", "ajuda", "help", "menu"].includes(normalized)) {
    return [
      "📱 *Radar Wall Street · WhatsApp & Push Commands*:",
      "• *portfolio* (or *watchlist*) — Live snapshot of all your monitored US stocks",
      "• *quote NVDA* (or simply *NVDA*) — Instant technical & price X-Ray for any US ticker",
      "• *triggers* — List active ceiling & floor price triggers and current breaches",
      "• *treasury* — Live US Treasury Yield Curve (2Y, 5Y, 10Y, 30Y & TIPS)",
      "• *dividends* — Upcoming cash dividends & REIT distributions in your watchlist",
      "• *add AAPL* / *remove AAPL* — Add or remove tickers from your portfolio",
      "• *trigger NVDA 145* — Set a custom price-target trigger for Push & WhatsApp",
    ].join("\n");
  }

  if (
    ["treasury", "yields", "bonds", "tesouro direto", "tesouro"].includes(
      normalized,
    )
  ) {
    return [
      "🏛️ *US Treasury Yield Curve · Radar Wall Street*",
      "• *US 2-Year Note*: 4.12% p.a.",
      "• *US 5-Year Note*: 4.08% p.a.",
      "• *US 10-Year Benchmark*: 4.18% p.a.",
      "• *US 20-Year Bond*: 4.45% p.a.",
      "• *US 30-Year Long Bond*: 4.36% p.a.",
      "• *US 10-Year TIPS (Real Yield)*: CPI + 1.92% p.a.",
    ].join("\n");
  }

  if (["triggers", "alerts", "alertas", "gatilhos"].includes(normalized)) {
    const breaches = evaluatePriceTriggers({
      monitoredTickers: state.monitoredTickers,
      custodyMap: state.custodyMap,
      swingThresholdPct: state.swingThresholdPct,
    });
    if (breaches.length === 0) {
      return "All monitored positions are currently trading inside their normal price target bands.";
    }
    return [
      `🔔 *Active Price & Volatility Triggers (${breaches.length} fired)*:`,
      ...breaches
        .slice(0, 8)
        .map((b) => `• *${b.headline}* — ${formatUsdCurrency(b.price)}`),
    ].join("\n");
  }

  if (
    [
      "portfolio",
      "watchlist",
      "summary",
      "status",
      "atualizacao",
      "resumo",
      "lista",
      "carteira",
      "ativos",
    ].includes(normalized)
  ) {
    if (state.monitoredTickers.length === 0) {
      return "Your watchlist is empty. Send *add NVDA* to start monitoring.";
    }
    const assets = state.monitoredTickers.map(getInstrumentSnapshot);
    const sorted = [...assets].sort((a, b) => b.changePct - a.changePct);
    const rows = sorted.slice(0, 10).map((asset) => {
      const dot = asset.changePct >= 0 ? "🟢" : "🔴";
      const pct = `${asset.changePct >= 0 ? "+" : ""}${asset.changePct.toFixed(2)}%`;
      return `${dot} ${pct} – *${asset.ticker}* – ${formatInstrumentPrice(asset.price, asset.currency)}`;
    });
    return [
      `📌 *Wall Street Watchlist (${state.monitoredTickers.length} US assets)*`,
      ...rows,
    ].join("\n");
  }

  if (
    ["dividends", "payouts", "reits", "proventos", "dividendos"].includes(
      normalized,
    )
  ) {
    const payers = state.monitoredTickers
      .map(getInstrumentSnapshot)
      .filter((a) => Boolean(a.dividendEvent));
    if (payers.length === 0) {
      return "No upcoming dividends or REIT distributions scheduled for your current watchlist.";
    }
    const lines = payers.map((a) => {
      const ev = a.dividendEvent!;
      return `💰 *${a.ticker}* declared a ${ev.type} of *${formatUsdCurrency(ev.amountPerShare)}/sh* — Ex-Date ${ev.exDate}, Pay Date ${ev.paymentDate}.`;
    });
    return [
      `📅 *Upcoming Dividends & REIT Distributions · Radar Wall Street*:`,
      ...lines,
    ].join("\n");
  }

  const enrollMatch = normalized.match(
    /^(add|watch|vigiar|adicionar)\s+([a-z0-9.-]{1,12})$/,
  );
  if (enrollMatch?.[2]) {
    const sym = normalizeWallStreetTicker(enrollMatch[2]);
    const res = state.enrollInstrument(sym);
    if (res === "enrolled")
      return `✅ *${sym}* has been added to your Radar Wall Street portfolio.`;
    if (res === "duplicate")
      return `*${sym}* is already in your active watchlist.`;
    if (res === "capacity_reached") {
      return `You have reached the ticker limit for the ${resolveTierSpec(state.activeTier).title} plan.`;
    }
    return "Invalid US ticker symbol.";
  }

  const removeMatch = normalized.match(
    /^(remove|delete|unwatch|remover|excluir)\s+([a-z0-9.-]{1,12})$/,
  );
  if (removeMatch?.[2]) {
    const sym = normalizeWallStreetTicker(removeMatch[2]);
    if (!state.monitoredTickers.includes(sym))
      return `*${sym}* is not in your watchlist.`;
    state.unenrollInstrument(sym);
    return `🗑️ *${sym}* has been removed from your watchlist.`;
  }

  const targetMatch = normalized.match(
    /^(trigger|alert|target|alerta|alvo)\s+([a-z0-9.-]{1,12})\s+([0-9]+(?:[.,][0-9]+)?)$/,
  );
  if (targetMatch?.[2] && targetMatch[3]) {
    const sym = normalizeWallStreetTicker(targetMatch[2]);
    const price = Number(targetMatch[3].replace(",", "."));
    if (!state.monitoredTickers.includes(sym)) {
      return `Add *${sym}* to your watchlist first before setting a price trigger.`;
    }
    const current = getInstrumentSnapshot(sym).price;
    if (price >= current) {
      state.updateCustodyPosition(sym, { ceilingTarget: price });
      return `🎯 Price trigger saved: we will send a Push & WhatsApp alert when *${sym}* reaches *${formatUsdCurrency(price)}* (Ceiling).`;
    } else {
      state.updateCustodyPosition(sym, { floorStop: price });
      return `🎯 Price trigger saved: we will send a Push & WhatsApp alert if *${sym}* drops to *${formatUsdCurrency(price)}* (Floor).`;
    }
  }

  const quoteMatch = normalized.match(
    /^(quote|price|xray|cotacao|preco|raio-x|raiox|analise)\s+([a-z0-9.-]{1,12})$/,
  );
  if (quoteMatch?.[2]) {
    return buildSingleInstrumentRaioX(normalizeWallStreetTicker(quoteMatch[2]));
  }

  if (/^[a-z0-9.-]{1,7}$/.test(normalized)) {
    return buildSingleInstrumentRaioX(normalizeWallStreetTicker(normalized));
  }

  return "Type *help* to see all Radar Wall Street commands (e.g., *portfolio*, *quote NVDA*, *triggers*, *treasury*, or *dividends*).";
}

export const useSentinelStore = create<SentinelWorkspaceState>()(
  persist(
    (set, get) => ({
      ...INITIAL_WORKSPACE_VALUES,
      setAuthSession: ({ uid, email, idToken, displayName }) => {
        set({
          userUid: uid,
          userEmail: email,
          idToken,
          investorName: displayName || get().investorName,
        });
        void get().hydrateFromDatabase();
      },
      setInvestorName: (name) => {
        set({ investorName: name.slice(0, 45) });
        void get().persistToDatabase();
      },
      setActiveTier: (activeTier) => set({ activeTier }),
      setMonitoredTickersList: (tickers) => {
        const clean = Array.from(
          new Set(
            tickers.map((t) => normalizeWallStreetTicker(t)).filter(Boolean),
          ),
        );
        set({ monitoredTickers: clean });
        void get().persistToDatabase();
      },
      enrollInstrument: (rawTicker) => {
        const symbol = normalizeWallStreetTicker(
          rawTicker.trim().replace(/\s+/g, ""),
        );
        if (!/^[A-Z0-9.-]{1,12}$/.test(symbol)) return "invalid_symbol";
        if (get().monitoredTickers.includes(symbol)) return "duplicate";
        const maxCap = resolveTierSpec(get().activeTier).maxInstruments;
        if (get().monitoredTickers.length >= maxCap) return "capacity_reached";

        const snap = getInstrumentSnapshot(symbol);
        const existingPos = get().custodyMap[symbol];
        set({
          monitoredTickers: [symbol, ...get().monitoredTickers],
          custodyMap: {
            ...get().custodyMap,
            [symbol]: existingPos ?? {
              quantity: 100,
              avgPrice: Number((snap.price * 0.97).toFixed(2)),
              ceilingTarget: Number((snap.price * 1.08).toFixed(2)),
              floorStop: Number((snap.price * 0.93).toFixed(2)),
              notes: "Radar Wall Street Watch",
            },
          },
        });
        void get().persistToDatabase();
        return "enrolled";
      },
      unenrollInstrument: (ticker) => {
        const sym = normalizeWallStreetTicker(ticker);
        set({
          monitoredTickers: get().monitoredTickers.filter(
            (item) => item !== sym && item !== ticker,
          ),
        });
        void get().persistToDatabase();
      },
      updateCustodyPosition: (ticker, patch) => {
        const sym = normalizeWallStreetTicker(ticker);
        const current = get().custodyMap[sym] ?? {
          quantity: 100,
          avgPrice: getInstrumentSnapshot(sym).price,
        };
        set({
          custodyMap: {
            ...get().custodyMap,
            [sym]: {
              ...current,
              ...patch,
            },
          },
        });
        void get().persistToDatabase();
      },
      setModuleActive: (code, enabled) =>
        set({ activeModules: { ...get().activeModules, [code]: enabled } }),
      setSwingThresholdPct: (swingThresholdPct) => {
        set({ swingThresholdPct });
        void get().persistToDatabase();
      },
      linkWhatsappChannel: (phone) => {
        set({ whatsappNumber: phone, whatsappModalOpen: false });
        void get().persistToDatabase();
      },
      unlinkWhatsappChannel: () => set({ whatsappNumber: null }),
      setHourlyB3DispatchEnabled: (hourlyB3DispatchEnabled) => {
        set({ hourlyB3DispatchEnabled });
        void get().persistToDatabase();
      },
      setDailyClosingTime: (dailyClosingTime) => {
        set({ dailyClosingTime });
        void get().persistToDatabase();
      },
      markSlotDispatched: (lastDispatchedSlot) => set({ lastDispatchedSlot }),
      setQuietHoursEnabled: (quietHoursEnabled) => set({ quietHoursEnabled }),
      setPushNotificationsEnabled: (pushNotificationsEnabled) =>
        set({ pushNotificationsEnabled }),
      setPushPermissionStatus: (pushPermissionStatus) =>
        set({ pushPermissionStatus }),
      triggerPricePushEvaluation: () => {
        const breaches = evaluatePriceTriggers({
          monitoredTickers: get().monitoredTickers,
          custodyMap: get().custodyMap,
          swingThresholdPct: get().swingThresholdPct,
        });
        const timestamp = currentNewYorkTime();
        const newItems: PushNotificationItem[] = breaches.slice(0, 6).map((b, i) => ({
          id: `push-${Date.now()}-${i}-${b.ticker}`,
          ticker: b.ticker,
          title: b.headline,
          body: b.detail,
          direction: b.direction,
          price: b.price,
          changePct: b.changePct,
          timestamp,
          read: false,
        }));

        if (newItems.length > 0) {
          set({
            pushAlertHistory: [
              ...newItems,
              ...get().pushAlertHistory.map((item) => ({ ...item, read: true })),
            ].slice(0, 18),
          });

          // If browser Web Notification API is available and granted, fire native push notification
          if (
            typeof window !== "undefined" &&
            "Notification" in window &&
            Notification.permission === "granted" &&
            get().pushNotificationsEnabled
          ) {
            const top = newItems[0]!;
            try {
              new Notification(`Radar Wall Street · ${top.title}`, {
                body: top.body,
                icon: "/icon-192.png",
              });
            } catch {
              // ignore in environments blocking Notification constructor
            }
          }
        }
        return newItems;
      },
      markAllPushAlertsRead: () => {
        set({
          pushAlertHistory: get().pushAlertHistory.map((item) => ({
            ...item,
            read: true,
          })),
        });
      },
      clearPushAlertHistory: () => set({ pushAlertHistory: [] }),
      openOnboardingModal: () => set({ onboardingModalOpen: true }),
      closeOnboardingModal: () => set({ onboardingModalOpen: false }),
      completeOnboardingAndSave: async ({
        investorName,
        email,
        whatsappNumber,
        selectedTickers,
      }) => {
        const cleanPhone = whatsappNumber.trim().startsWith("+")
          ? whatsappNumber.trim()
          : `+1 ${whatsappNumber.trim()}`;
        const cleanEmail = (email ?? "").trim() || get().userEmail;
        const cleanTickers =
          selectedTickers.length > 0
            ? Array.from(
                new Set(selectedTickers.map((t) => normalizeWallStreetTicker(t))),
              )
            : [...DEFAULT_CUSTODY_TICKERS];

        const nextCustodyMap = { ...get().custodyMap };
        const assetTargets: Record<
          string,
          { ceilingTarget?: number; floorStop?: number }
        > = {};

        for (const sym of cleanTickers) {
          if (!nextCustodyMap[sym]) {
            const snap = getInstrumentSnapshot(sym);
            nextCustodyMap[sym] = {
              quantity: 100,
              avgPrice: Number((snap.price * 0.97).toFixed(2)),
              ceilingTarget: Number((snap.price * 1.08).toFixed(2)),
              floorStop: Number((snap.price * 0.93).toFixed(2)),
              notes: "Radar Wall Street Watch",
            };
          }
          const pos = nextCustodyMap[sym];
          if (pos) {
            assetTargets[sym] = {
              ...(pos.ceilingTarget !== undefined
                ? { ceilingTarget: pos.ceilingTarget }
                : {}),
              ...(pos.floorStop !== undefined
                ? { floorStop: pos.floorStop }
                : {}),
            };
          }
        }

        set({
          investorName: investorName.trim() || "Wall Street Investor",
          userEmail: cleanEmail,
          whatsappNumber: cleanPhone,
          monitoredTickers: cleanTickers,
          custodyMap: nextCustodyMap,
          hasCompletedOnboarding: true,
          onboardingModalOpen: false,
        });

        try {
          const res = await savePortfolioToDb({
            data: {
              idToken: get().idToken,
              uid: get().userUid,
              email: cleanEmail,
              investorName: get().investorName,
              whatsappNumber: cleanPhone,
              swingThresholdPct: get().swingThresholdPct,
              dailyClosingTime: get().dailyClosingTime,
              hourlyDispatch: get().hourlyB3DispatchEnabled,
              onboarded: true,
              monitoredTickers: cleanTickers,
              assetTargets,
            },
          });
          if (res.ok && res.profile) {
            set({
              userUid: res.profile.uid,
              userEmail: res.profile.email,
            });
          }
          return res.ok;
        } catch {
          return false;
        }
      },
      identifyAndLoadUser: async ({ email, whatsappNumber, uid }) => {
        try {
          const res = await identifyUserInDb({
            data: {
              idToken: get().idToken,
              uid: uid ?? null,
              email: email ?? null,
              whatsappNumber: whatsappNumber ?? null,
            },
          });

          if (!res.ok || !res.found || !res.profile) {
            return {
              found: false,
              error:
                res.error ??
                "No portfolio profile found matching the provided credentials.",
            };
          }

          const p = res.profile;
          const mappedTickers = Array.from(
            new Set(p.monitoredTickers.map(normalizeWallStreetTicker)),
          );
          const nextCustodyMap = { ...get().custodyMap };
          for (const sym of mappedTickers) {
            const snap = getInstrumentSnapshot(sym);
            const existing = nextCustodyMap[sym] ?? {
              quantity: 100,
              avgPrice: Number((snap.price * 0.97).toFixed(2)),
              ceilingTarget: Number((snap.price * 1.08).toFixed(2)),
              floorStop: Number((snap.price * 0.93).toFixed(2)),
              notes: "Radar Wall Street Watch",
            };
            const dbTargets = p.assetTargets?.[sym];
            nextCustodyMap[sym] = {
              ...existing,
              ...(dbTargets?.ceilingTarget !== undefined
                ? { ceilingTarget: dbTargets.ceilingTarget }
                : {}),
              ...(dbTargets?.floorStop !== undefined
                ? { floorStop: dbTargets.floorStop }
                : {}),
            };
          }

          set({
            userUid: p.uid,
            userEmail: p.email,
            investorName: p.investorName || get().investorName,
            whatsappNumber: p.whatsappNumber || get().whatsappNumber,
            swingThresholdPct: p.swingThresholdPct || get().swingThresholdPct,
            dailyClosingTime: p.dailyClosingTime || get().dailyClosingTime,
            hourlyB3DispatchEnabled: p.hourlyDispatch,
            hasCompletedOnboarding: true,
            onboardingModalOpen: false,
            monitoredTickers:
              mappedTickers.length > 0
                ? mappedTickers
                : get().monitoredTickers,
            custodyMap: nextCustodyMap,
          });

          return {
            found: true,
            investorName: p.investorName,
            monitoredCount: mappedTickers.length,
          };
        } catch (error) {
          return {
            found: false,
            error:
              error instanceof Error
                ? error.message
                : "Database query error.",
          };
        }
      },
      hydrateFromDatabase: async () => {
        try {
          const res = await fetchPortfolioFromDb({
            data: {
              idToken: get().idToken,
              uid: get().userUid,
              email: get().userEmail,
              whatsappNumber: get().whatsappNumber,
            },
          });
          if (res.ok && res.profile) {
            const p = res.profile;
            const mappedTickers = Array.from(
              new Set(p.monitoredTickers.map(normalizeWallStreetTicker)),
            );
            if (mappedTickers.length > 0) {
              const nextCustodyMap = { ...get().custodyMap };
              for (const sym of mappedTickers) {
                const snap = getInstrumentSnapshot(sym);
                const existing = nextCustodyMap[sym] ?? {
                  quantity: 100,
                  avgPrice: Number((snap.price * 0.97).toFixed(2)),
                  ceilingTarget: Number((snap.price * 1.08).toFixed(2)),
                  floorStop: Number((snap.price * 0.93).toFixed(2)),
                  notes: "Radar Wall Street Watch",
                };
                const dbTargets = p.assetTargets?.[sym];
                nextCustodyMap[sym] = {
                  ...existing,
                  ...(dbTargets?.ceilingTarget !== undefined
                    ? { ceilingTarget: dbTargets.ceilingTarget }
                    : {}),
                  ...(dbTargets?.floorStop !== undefined
                    ? { floorStop: dbTargets.floorStop }
                    : {}),
                };
              }

              set({
                userUid: p.uid || get().userUid,
                userEmail: p.email || get().userEmail,
                investorName: p.investorName || get().investorName,
                whatsappNumber: p.whatsappNumber || get().whatsappNumber,
                swingThresholdPct:
                  p.swingThresholdPct || get().swingThresholdPct,
                dailyClosingTime: p.dailyClosingTime || get().dailyClosingTime,
                hourlyB3DispatchEnabled: p.hourlyDispatch,
                hasCompletedOnboarding: p.onboarded,
                monitoredTickers: mappedTickers,
                custodyMap: nextCustodyMap,
              });
            } else {
              await get().persistToDatabase();
            }
          }
        } catch {
          // silently fallback to local store state
        }
      },
      persistToDatabase: async () => {
        try {
          const assetTargets: Record<
            string,
            { ceilingTarget?: number; floorStop?: number }
          > = {};
          const currentMap = get().custodyMap;
          for (const sym of get().monitoredTickers) {
            const pos = currentMap[sym];
            if (pos) {
              assetTargets[sym] = {
                ...(pos.ceilingTarget !== undefined
                  ? { ceilingTarget: pos.ceilingTarget }
                  : {}),
                ...(pos.floorStop !== undefined
                  ? { floorStop: pos.floorStop }
                  : {}),
              };
            }
          }

          const res = await savePortfolioToDb({
            data: {
              idToken: get().idToken,
              uid: get().userUid,
              email: get().userEmail,
              investorName: get().investorName,
              whatsappNumber: get().whatsappNumber ?? "+55 62 94263-2021",
              swingThresholdPct: get().swingThresholdPct,
              dailyClosingTime: get().dailyClosingTime,
              hourlyDispatch: get().hourlyB3DispatchEnabled,
              onboarded: get().hasCompletedOnboarding,
              monitoredTickers: get().monitoredTickers,
              assetTargets,
            },
          });
          if (res.ok && res.profile) {
            set({
              userUid: res.profile.uid,
              userEmail: res.profile.email,
            });
          }
        } catch {
          // ignore transient offline errors
        }
      },
      dispatchTerminalCommand: (rawText) => {
        const timestamp = currentNewYorkTime();
        const reply = evaluateSentinelCommand(rawText, get());
        set({
          terminalHistory: [
            ...get().terminalHistory,
            {
              id: `op-${Date.now()}`,
              sender: "operator" as const,
              content: rawText.trim(),
              timestamp,
            },
            {
              id: `sn-${Date.now() + 1}`,
              sender: "sentinel" as const,
              content: reply,
              timestamp,
            },
          ].slice(-14),
        });
      },
      triggerUpgradePrompt: (title, description) =>
        set({ upgradePrompt: { title, description } }),
      dismissUpgradePrompt: () => set({ upgradePrompt: null }),
      openWhatsappModal: () => set({ whatsappModalOpen: true }),
      closeWhatsappModal: () => set({ whatsappModalOpen: false }),
      restoreDefaultWorkspace: () => {
        set({
          ...INITIAL_WORKSPACE_VALUES,
          monitoredTickers: [...DEFAULT_CUSTODY_TICKERS],
          custodyMap: { ...DEFAULT_CUSTODY_MAP },
          activeModules: { ...DEFAULT_ACTIVE_MODULES },
          whatsappNumber: get().whatsappNumber ?? "+55 62 94263-2021",
          hasCompletedOnboarding: true,
          terminalHistory: [],
        });
        void get().persistToDatabase();
      },
    }),
    {
      name: "sciencebit-radar-wallstreet-v1",
      skipHydration: true,
      partialize: (state) => ({
        userUid: state.userUid,
        userEmail: state.userEmail,
        // IMPORTANT: idToken is deliberately omitted so it is stored ONLY in memory
        investorName: state.investorName,
        activeTier: state.activeTier,
        monitoredTickers: state.monitoredTickers,
        custodyMap: state.custodyMap,
        activeModules: state.activeModules,
        swingThresholdPct: state.swingThresholdPct,
        whatsappNumber: state.whatsappNumber,
        hourlyB3DispatchEnabled: state.hourlyB3DispatchEnabled,
        dailyClosingTime: state.dailyClosingTime,
        lastDispatchedSlot: state.lastDispatchedSlot,
        quietHoursEnabled: state.quietHoursEnabled,
        pushNotificationsEnabled: state.pushNotificationsEnabled,
        pushAlertHistory: state.pushAlertHistory,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        terminalHistory: state.terminalHistory,
      }),
    },
  ),
);
