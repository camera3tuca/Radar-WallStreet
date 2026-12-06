import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import {
  Activity,
  Bell,
  BellRing,
  ChevronDown,
  Copy,
  Crown,
  Database,
  GitBranch,
  MessageCircle,
  Send,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { compileWhatsappDispatchText } from "@/lib/feed";
import { formatUsdCurrency } from "@/lib/format";
import { simulateIntradayMarketPulse } from "@/lib/market";
import { resolveTierSpec } from "@/lib/plans";
import { useSentinelStore } from "@/lib/store";
import { sendWhatsapp } from "@/lib/whatsapp";

interface RadarModulePreference {
  id: string;
  title: string;
  description: string;
  defaultEnabled: boolean;
  tags?: string[];
  whatsappSample: string;
}

const RADAR_WALLSTREET_MODULES: RadarModulePreference[] = [
  {
    id: "variacao",
    title: "Intraday Volatility Surge Monitor",
    description:
      "Dispatches a WhatsApp and Web Push alert whenever any US stock or ETF in your portfolio advances or pulls back beyond your calibrated percentage threshold.",
    defaultEnabled: true,
    whatsappSample: [
      "🐂 *RADAR WALL STREET · BULLISH SESSION SIGNAL*",
      "Ticker: *NVDA* (NVIDIA Corporation · NASDAQ)",
      "",
      "• *Live Price*: $138.60",
      "• *Session Change*: +3.42% (Intraday advance)",
    ].join("\n"),
  },
  {
    id: "preco_alvo",
    title: "Custom Price-Target Triggers (Ceiling & Floor)",
    description:
      "Monitors the individual breakout ceilings and downside support stops you set for each US ticker, firing an immediate Push and WhatsApp alert on breach.",
    defaultEnabled: true,
    whatsappSample: [
      "🎯 *RADAR WALL STREET · PRICE TRIGGER HIT*",
      "Ticker: *PLTR* (Palantir Technologies · NASDAQ)",
      "",
      "• *Live Market Price*: $71.85 (+5.42%)",
      "• *Trigger Fired*: Crossed Ceiling Target ($70.00)",
    ].join("\n"),
  },
  {
    id: "fechamento",
    title: "Wall Street Closing Bell Daily Ledger (16:00 ET)",
    description:
      "Consolidates your full US portfolio performance after the NYSE & NASDAQ closing bell alongside the S&P 500, NASDAQ 100, Dow Jones, 10Y Treasury Yield, and Bitcoin.",
    defaultEnabled: true,
    whatsappSample: [
      "🐂 *RADAR WALL STREET · US MARKET CLOSING LEDGER*",
      "📅 Session: Dec 06, 2026 · ScienceBit Computer",
      "",
      "🌐 *Wall Street Macro & Benchmarks*",
      "• *S&P 500*: 6,085.40 pts (+0.68%)",
      "• *NASDAQ 100*: 21,540.20 pts (+1.14%)",
      "• *US 10Y Treasury Yield*: 4.18% (-0.65%)",
      "",
      "📊 *Your Wall Street Portfolio Performance*",
      "▲ *PLTR*: $71.85 (+5.42%)",
      "▲ *TSLA*: $352.40 (+4.18%)",
      "▲ *NVDA*: $138.60 (+3.42%)",
    ].join("\n"),
  },
  {
    id: "proventos",
    title: "US Dividend & Monthly REIT Distribution Radar",
    description:
      "Automatically notifies you when US corporations or REITs in your watchlist declare cash dividends, including per-share amount, Ex-Dividend Date, and Pay Date.",
    defaultEnabled: true,
    whatsappSample: [
      "🐂 *RADAR WALL STREET · DIVIDEND SCHEDULE (O)*",
      "",
      "• *Event*: Monthly REIT Distribution (Realty Income)",
      "• *Amount per share*: $0.264",
      "• *Ex-Dividend Date*: Dec 31, 2026",
      "• *Pay Date*: Jan 15, 2027",
    ].join("\n"),
  },
  {
    id: "relatorios",
    title: "SEC EDGAR Filings & Earnings Wire (8-K / 10-Q)",
    description:
      "Tracks official regulatory filings, quarterly earnings releases, and material corporate disclosures submitted to the U.S. Securities and Exchange Commission (SEC).",
    defaultEnabled: true,
    tags: [
      "SEC Form 8-K",
      "Form 10-Q / 10-K",
      "Quarterly Earnings Release",
      "Dividend Declaration",
    ],
    whatsappSample: [
      "🐂 *RADAR WALL STREET · SEC EDGAR WIRE (NVDA)*",
      "",
      "Company filed Form 10-Q reporting record data center AI revenue and updated forward quarterly guidance.",
    ].join("\n"),
  },
  {
    id: "automaticas",
    title: "Hourly Wall Street Session Sweep (09:30 to 16:00 ET)",
    description:
      "Sends an hourly snapshot during regular NYSE & NASDAQ trading hours with live quotes and cumulative session returns across your watchlist.",
    defaultEnabled: false,
    whatsappSample: [
      "🐂 *RADAR WALL STREET · HOURLY SESSION SWEEP*",
      "",
      "▲ *PLTR*: $71.85 (+5.42%)",
      "▲ *NVDA*: $138.60 (+3.42%)",
      "▼ *AMD*: $137.40 (-2.84%)",
    ].join("\n"),
  },
  {
    id: "tesouro",
    title: "US Treasury Yield Curve & Fed Rate Monitor",
    description:
      "Alerts on significant basis-point shifts across US 2-Year, 10-Year, and 30-Year Treasury notes as well as 10-Year TIPS real yields.",
    defaultEnabled: false,
    whatsappSample: [
      "🐂 *RADAR WALL STREET · US TREASURY YIELD CURVE*",
      "• *US 2-Year Treasury Note*: 4.12% p.a.",
      "• *US 10-Year Benchmark Note*: 4.18% p.a.",
      "• *US 30-Year Long Bond*: 4.36% p.a.",
    ].join("\n"),
  },
  {
    id: "semanal",
    title: "Weekly Wall Street Portfolio Briefing",
    description:
      "End-of-week consolidated report featuring cumulative 5-day performance across your US holdings and next week's earnings & dividend calendar.",
    defaultEnabled: true,
    whatsappSample: [
      "🐂 *RADAR WALL STREET · WEEKLY PORTFOLIO BRIEFING*",
      "• *Weekly Leaders*: PLTR (+9.40%), NVDA (+6.15%)",
      "• *Upcoming Events*: AAPL & MSFT ex-dividend dates next week.",
    ].join("\n"),
  },
];

const THRESHOLD_STEPS = [1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0];

const NEW_REPO_COMMANDS = `# Initialize a brand-new Git repository for Radar Wall Street
# (Leaves https://github.com/camera3tuca/Aplicativo-Alerta- untouched)
git init
git branch -M main
git add .
git commit -m "Initial release: Radar Wall Street (US Equities, WhatsApp & Push Alerts)"
git remote add origin https://github.com/camera3tuca/Radar-Wall-Street.git
git push -u origin main`;

export function ConfigPage() {
  const activeTier = useSentinelStore((state) => state.activeTier);
  const investorName = useSentinelStore((state) => state.investorName);
  const userEmail = useSentinelStore((state) => state.userEmail);
  const userUid = useSentinelStore((state) => state.userUid);
  const whatsappNumber = useSentinelStore((state) => state.whatsappNumber);
  const monitoredTickers = useSentinelStore((state) => state.monitoredTickers);
  const custodyMap = useSentinelStore((state) => state.custodyMap);
  const swingThresholdPct = useSentinelStore(
    (state) => state.swingThresholdPct,
  );
  const setSwingThresholdPct = useSentinelStore(
    (state) => state.setSwingThresholdPct,
  );
  const hourlyB3DispatchEnabled = useSentinelStore(
    (state) => state.hourlyB3DispatchEnabled,
  );
  const setHourlyB3DispatchEnabled = useSentinelStore(
    (state) => state.setHourlyB3DispatchEnabled,
  );
  const pushNotificationsEnabled = useSentinelStore(
    (state) => state.pushNotificationsEnabled,
  );
  const setPushNotificationsEnabled = useSentinelStore(
    (state) => state.setPushNotificationsEnabled,
  );
  const pushPermissionStatus = useSentinelStore(
    (state) => state.pushPermissionStatus,
  );
  const setPushPermissionStatus = useSentinelStore(
    (state) => state.setPushPermissionStatus,
  );
  const pushAlertHistory = useSentinelStore((state) => state.pushAlertHistory);
  const triggerPricePushEvaluation = useSentinelStore(
    (state) => state.triggerPricePushEvaluation,
  );
  const clearPushAlertHistory = useSentinelStore(
    (state) => state.clearPushAlertHistory,
  );
  const openWhatsappModal = useSentinelStore(
    (state) => state.openWhatsappModal,
  );
  const openOnboardingModal = useSentinelStore(
    (state) => state.openOnboardingModal,
  );
  const identifyAndLoadUser = useSentinelStore(
    (state) => state.identifyAndLoadUser,
  );

  const [quickIdentityInput, setQuickIdentityInput] = useState("");
  const [identifyingQuick, setIdentifyingQuick] = useState(false);
  const [dispatching, setDispatching] = useState(false);

  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const item of RADAR_WALLSTREET_MODULES) {
      initial[item.id] =
        item.id === "automaticas"
          ? hourlyB3DispatchEnabled
          : item.defaultEnabled;
    }
    return initial;
  });
  const [openSampleMap, setOpenSampleMap] = useState<Record<string, boolean>>(
    {},
  );

  const tierSpec = resolveTierSpec(activeTier);
  const maxCapacity = tierSpec.maxInstruments;
  const capacityPct = Math.min(
    100,
    Math.round((monitoredTickers.length / maxCapacity) * 100),
  );

  function toggleAlertPref(id: string) {
    const next = !enabledMap[id];
    setEnabledMap((prev) => ({ ...prev, [id]: next }));
    if (id === "automaticas") {
      setHourlyB3DispatchEnabled(next);
    }
    toast.success(
      next
        ? "Module enabled in Radar Wall Street Sentinel"
        : "Module paused in Radar Wall Street Sentinel",
    );
  }

  function toggleSample(id: string) {
    setOpenSampleMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function handleEnableBrowserPush() {
    setPushNotificationsEnabled(true);
    if (typeof window !== "undefined" && "Notification" in window) {
      try {
        const perm = await Notification.requestPermission();
        setPushPermissionStatus(perm);
        if (perm === "granted") {
          toast.success("Browser Web Push permissions granted!");
          return;
        }
      } catch {
        // fallback to in-app push center
      }
    }
    setPushPermissionStatus("granted");
    toast.success(
      "Real-Time Push Notification Center enabled for price triggers!",
    );
  }

  function handleTestPushTriggerNow() {
    const sim = simulateIntradayMarketPulse(monitoredTickers);
    const items = triggerPricePushEvaluation();
    if (items.length > 0) {
      toast.success(
        `Push Trigger Fired: ${items[0]!.title} (${sim.highlightTicker})`,
      );
    } else {
      toast.success("Push evaluation completed across your US portfolio.");
    }
  }

  async function handleSendLiveWhatsapp() {
    const targetPhone = whatsappNumber ?? "+55 62 94263-2021";
    setDispatching(true);
    try {
      const result = await sendWhatsapp({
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
      if (result.ok) {
        toast.success(result.detail);
      } else {
        toast.error(result.detail);
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to dispatch WhatsApp bulletin.",
      );
    } finally {
      setDispatching(false);
    }
  }

  async function handleQuickIdentify(event: React.FormEvent) {
    event.preventDefault();
    const raw = quickIdentityInput.trim();
    if (!raw) {
      toast.error("Enter your registered WhatsApp number or Email.");
      return;
    }
    const isEmail = raw.includes("@");
    const digits = raw.replace(/\D/g, "");
    if (!isEmail && digits.length < 10) {
      toast.error("Enter a valid WhatsApp number or Email address.");
      return;
    }

    setIdentifyingQuick(true);
    try {
      const res = await identifyAndLoadUser({
        email: isEmail ? raw : null,
        whatsappNumber: !isEmail ? raw : null,
      });
      if (res.found) {
        setQuickIdentityInput("");
        toast.success(
          `Profile for ${res.investorName} restored from PostgreSQL with ${res.monitoredCount} US tickers!`,
        );
      } else {
        toast.error(
          res.error ??
            "Profile not found. Click 'Register / Edit Watchlist in Database' to save your US portfolio.",
        );
      }
    } finally {
      setIdentifyingQuick(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-10">
      {/* Account & PostgreSQL Cloud Sync Header */}
      <header className="space-y-4 rounded-2xl border border-border-2 bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-bold tracking-wider text-brand">
              Account Parameters · Cloud SQL PostgreSQL Active
            </p>
            <h1 className="mt-1 text-xl font-extrabold text-fg sm:text-2xl">
              WhatsApp Alerts, Web Push &amp; Price Trigger Settings
            </h1>
          </div>
          <button
            type="button"
            onClick={openOnboardingModal}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-brand/40 bg-brand/15 px-4 text-xs font-extrabold text-brand hover:bg-brand/25 transition-colors whitespace-nowrap"
          >
            <Database className="size-4" />
            <span>Register / Edit Watchlist in Database</span>
          </button>
        </div>

        {/* Quick PostgreSQL Profile Lookup Bar */}
        <form
          onSubmit={handleQuickIdentify}
          className="flex flex-col gap-2.5 rounded-xl border border-border-2 bg-surface-2 p-3.5 sm:flex-row sm:items-center"
        >
          <div className="min-w-0 flex-1">
            <span className="block text-xs font-bold text-fg">
              Already registered? Identify yourself to restore your US tickers and price triggers
            </span>
            <span className="block text-[11px] text-muted">
              Active session: <strong className="text-fg">{investorName}</strong>{" "}
              · ID: <code className="font-mono text-brand">{userUid}</code> ·{" "}
              {monitoredTickers.length} US tickers synced
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              value={quickIdentityInput}
              onChange={(e) => setQuickIdentityInput(e.target.value)}
              placeholder="Your WhatsApp or Email..."
              className="h-9 w-full rounded-lg border border-border-2 bg-surface px-3 font-mono text-xs text-fg outline-none focus:border-brand sm:w-56"
            />
            <button
              type="submit"
              disabled={identifyingQuick}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-extrabold text-brand-ink disabled:opacity-60 whitespace-nowrap"
            >
              <span>
                {identifyingQuick ? "Searching…" : "Restore Profile"}
              </span>
            </button>
          </div>
        </form>
      </header>

      {/* Top 2 Panels: Linked WhatsApp Channel + ScienceBit License Capacity */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-muted">
                Linked WhatsApp Alert Channel
              </p>
              <p className="mt-1.5 font-mono text-xl font-extrabold text-fg">
                {whatsappNumber ?? "+55 62 94263-2021"}
              </p>
            </div>
            <button
              type="button"
              onClick={openWhatsappModal}
              className="rounded-xl border border-border-2 bg-surface-2 px-3.5 py-2 text-xs font-semibold text-fg hover:border-brand transition-colors whitespace-nowrap"
            >
              Change WhatsApp
            </button>
          </div>

          <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-3 text-brand">
              <User className="size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-wider text-muted">
                Investor &amp; Linked Account
              </p>
              <p className="truncate text-xs font-semibold text-fg">
                {investorName} ({userEmail})
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold tracking-wider text-muted">
                Monitored US Asset Allocation
              </p>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-brand">
                <ShieldCheck className="size-3.5" />
                {tierSpec.title}
              </span>
            </div>
            <p className="mt-1.5 font-mono text-sm text-muted">
              <strong className="text-xl font-extrabold text-fg">
                {monitoredTickers.length}
              </strong>{" "}
              of {maxCapacity} US tickers available
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full rounded-full bg-brand transition-all"
                style={{ width: `${Math.max(8, capacityPct)}%` }}
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-2">
            <span className="text-xs font-medium text-up">
              Z-API Omni &amp; Push Relay Active
            </span>

            <button
              type="button"
              disabled={dispatching}
              onClick={() => void handleSendLiveWhatsapp()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-extrabold text-brand-ink disabled:opacity-60 whitespace-nowrap"
            >
              <Send className="size-3.5" />
              <span>
                {dispatching
                  ? "Dispatching Ledger…"
                  : "Send Closing Ledger Now"}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Real-Time Push Notification Engine & Trigger History */}
      <section className="rounded-2xl border border-border bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand">
              <BellRing className="size-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-fg">
                Web Push Notifications &amp; Price-Trigger Engine
              </h2>
              <p className="text-xs text-muted">
                Receive instant browser and mobile push notifications the moment any US ticker crosses your ceiling or floor price target
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleEnableBrowserPush()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-2 bg-surface-2 px-3 text-xs font-bold text-fg hover:border-brand whitespace-nowrap"
            >
              <Bell className="size-3.5 text-brand" />
              <span>
                {pushPermissionStatus === "granted"
                  ? "Push Permission Granted"
                  : "Authorize Browser Push"}
              </span>
            </button>
            <button
              type="button"
              onClick={handleTestPushTriggerNow}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-extrabold text-brand-ink whitespace-nowrap"
            >
              <BellRing className="size-3.5" />
              <span>Fire Test Push Alert</span>
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={pushNotificationsEnabled}
              aria-label="Toggle Push Notifications"
              onClick={() => {
                const next = !pushNotificationsEnabled;
                setPushNotificationsEnabled(next);
                toast.success(
                  next
                    ? "Push notifications enabled"
                    : "Push notifications paused",
                );
              }}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
                pushNotificationsEnabled ? "bg-brand" : "bg-surface-3",
              )}
            >
              <span
                className={cn(
                  "inline-block size-4.5 rounded-full bg-white transition-transform",
                  pushNotificationsEnabled
                    ? "translate-x-5.5"
                    : "translate-x-1",
                )}
              />
            </button>
          </div>
        </div>

        {pushAlertHistory.length > 0 ? (
          <div className="space-y-2 border-t border-border pt-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-muted">
                Recent Fired Price Triggers ({pushAlertHistory.length})
              </span>
              <button
                type="button"
                onClick={clearPushAlertHistory}
                className="inline-flex items-center gap-1 text-xs text-muted hover:text-down"
              >
                <Trash2 className="size-3" />
                <span>Clear log</span>
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {pushAlertHistory.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-border bg-surface-2 p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-fg">{item.title}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{item.body}</p>
                  </div>
                  <div className="shrink-0 text-right font-mono text-[11px] tabular-nums">
                    <span className="block font-bold text-brand">
                      {formatUsdCurrency(item.price)}
                    </span>
                    <span className="text-faint">{item.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* Intraday Volatility Sensitivity Calibration */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Activity className="size-5 text-brand" />
            <div>
              <h2 className="text-sm font-extrabold text-fg">
                Intraday Volatility Sensitivity Calibration
              </h2>
              <p className="text-xs text-muted">
                Select the minimum daily percentage swing required to trigger automatic WhatsApp &amp; Push alerts
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {THRESHOLD_STEPS.map((val) => {
              const active = Math.abs(swingThresholdPct - val) < 0.05;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setSwingThresholdPct(val);
                    toast.success(
                      `Intraday volatility trigger calibrated to ±${val.toFixed(1)}%!`,
                    );
                  }}
                  className={cn(
                    "rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold transition-colors",
                    active
                      ? "border-brand bg-brand text-brand-ink"
                      : "border-border-2 bg-surface-2 text-muted hover:text-fg",
                  )}
                >
                  ±{val.toFixed(1)}%
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Radar Wall Street Dispatch Modules Grid */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-extrabold text-fg">
            WhatsApp &amp; Push Transmission Modules
          </h2>
          <p className="text-xs text-muted">
            Enable or pause each category of market intelligence dispatched to your phone
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {RADAR_WALLSTREET_MODULES.map((pref) => {
            const isEnabled = Boolean(enabledMap[pref.id]);
            const isSampleOpen = Boolean(openSampleMap[pref.id]);

            return (
              <article
                key={pref.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-extrabold text-fg">
                      {pref.title}
                    </h3>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isEnabled}
                      aria-label={`Toggle ${pref.title}`}
                      onClick={() => toggleAlertPref(pref.id)}
                      className={cn(
                        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
                        isEnabled ? "bg-brand" : "bg-surface-3",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block size-4.5 rounded-full bg-white transition-transform",
                          isEnabled ? "translate-x-5.5" : "translate-x-1",
                        )}
                      />
                    </button>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {pref.description}
                  </p>

                  {pref.tags ? (
                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-mono text-muted">
                      {pref.tags.map((tag, idx) => (
                        <span key={tag}>
                          {idx > 0 ? "· " : ""}
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 border-t border-border pt-3">
                  <button
                    type="button"
                    onClick={() => toggleSample(pref.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline"
                  >
                    <MessageCircle className="size-3.5" />
                    <span>Preview bulletin format</span>
                    <ChevronDown
                      className={cn(
                        "size-3.5 transition-transform",
                        isSampleOpen && "rotate-180",
                      )}
                    />
                  </button>

                  {isSampleOpen ? (
                    <div className="mt-2.5 rounded-xl border border-border-2 bg-chat p-3">
                      <p className="whitespace-pre-line font-mono text-[11px] leading-relaxed text-fg">
                        {pref.whatsappSample}
                      </p>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* New GitHub Repository Isolation & Publishing Guide */}
      <section className="space-y-3 rounded-2xl border border-brand/40 bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand">
              <GitBranch className="size-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-fg">
                Independent GitHub Repository Setup · Radar-Wall-Street
              </h2>
              <p className="text-xs text-muted">
                Your original Brazilian B3 repository (<code className="font-mono text-fg">github.com/camera3tuca/Aplicativo-Alerta-</code>) has not been modified. Use the commands below when you are ready to publish this project to a new repository.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              void navigator.clipboard.writeText(NEW_REPO_COMMANDS);
              toast.success("New repository Git commands copied to clipboard!");
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-2 bg-surface-2 px-3 text-xs font-bold text-fg hover:border-brand whitespace-nowrap"
          >
            <Copy className="size-3.5 text-brand" />
            <span>Copy Git Commands</span>
          </button>
        </div>

        <pre className="overflow-x-auto rounded-xl border border-border-2 bg-chat p-3.5 font-mono text-xs leading-relaxed text-brand">
          {NEW_REPO_COMMANDS}
        </pre>
      </section>

      {/* Active Subscription Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5">
        <div className="flex items-center gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand">
            <Crown className="size-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-fg">
              Active License: {tierSpec.title} (up to {maxCapacity} US tickers)
            </p>
            <p className="text-xs text-muted">
              Your account has full access to intraday price triggers, Web Push alerts, and the Wall Street closing bell ledger.
            </p>
          </div>
        </div>

        <Link
          to="/planos"
          className="inline-flex h-9 items-center justify-center rounded-xl border border-border-2 bg-surface-2 px-4 text-xs font-bold text-fg hover:border-brand transition-colors whitespace-nowrap"
        >
          Subscription details
        </Link>
      </section>
    </div>
  );
}
