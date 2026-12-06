import { useEffect, useState } from "react";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { onAuthStateChanged, signInWithPopup } from "firebase/auth";
import {
  Bell,
  Check,
  HelpCircle,
  Home,
  LogIn,
  MessageSquareShare,
  Plus,
  Search,
  Settings,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { toast, Toaster } from "sonner";
import { Logo } from "@/components/logo";
import { DialogModal } from "@/components/bits";
import { cn } from "@/lib/cn";
import { compileWhatsappDispatchText } from "@/lib/feed";
import { auth, googleAuthProvider } from "@/lib/firebase";
import { B3_UNIVERSE } from "@/lib/market";
import { resolveTierSpec } from "@/lib/plans";
import { useMarketFeed } from "@/lib/quotes";
import { useSentinelStore } from "@/lib/store";
import { sendWhatsapp } from "@/lib/whatsapp";

const NAVIGATION_ITEMS = [
  { to: "/home", label: "Wall Street Desk", icon: Home },
  { to: "/ativos", label: "My Portfolio & Triggers", icon: TrendingUp },
  { to: "/como-funciona", label: "How It Works", icon: HelpCircle },
  { to: "/configuracao", label: "Alerts & Push Config", icon: Settings },
] as const;

function isRouteActive(pathname: string, target: string) {
  if (target === "/home") return pathname === "/" || pathname === "/home";
  return pathname === target;
}

export function Shell() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const activeTier = useSentinelStore((state) => state.activeTier);
  const investorName = useSentinelStore((state) => state.investorName);
  const monitoredTickers = useSentinelStore((state) => state.monitoredTickers);
  const custodyMap = useSentinelStore((state) => state.custodyMap);
  const swingThresholdPct = useSentinelStore(
    (state) => state.swingThresholdPct,
  );
  const whatsappNumber = useSentinelStore((state) => state.whatsappNumber);
  const hourlyB3DispatchEnabled = useSentinelStore(
    (state) => state.hourlyB3DispatchEnabled,
  );
  const dailyClosingTime = useSentinelStore((state) => state.dailyClosingTime);
  const lastDispatchedSlot = useSentinelStore(
    (state) => state.lastDispatchedSlot,
  );
  const markSlotDispatched = useSentinelStore(
    (state) => state.markSlotDispatched,
  );
  const pushAlertHistory = useSentinelStore((state) => state.pushAlertHistory);
  const pushNotificationsEnabled = useSentinelStore(
    (state) => state.pushNotificationsEnabled,
  );
  const upgradePrompt = useSentinelStore((state) => state.upgradePrompt);
  const dismissUpgradePrompt = useSentinelStore(
    (state) => state.dismissUpgradePrompt,
  );
  const whatsappModalOpen = useSentinelStore(
    (state) => state.whatsappModalOpen,
  );
  const openWhatsappModal = useSentinelStore(
    (state) => state.openWhatsappModal,
  );
  const closeWhatsappModal = useSentinelStore(
    (state) => state.closeWhatsappModal,
  );
  const linkWhatsappChannel = useSentinelStore(
    (state) => state.linkWhatsappChannel,
  );
  const onboardingModalOpen = useSentinelStore(
    (state) => state.onboardingModalOpen,
  );
  const openOnboardingModal = useSentinelStore(
    (state) => state.openOnboardingModal,
  );
  const closeOnboardingModal = useSentinelStore(
    (state) => state.closeOnboardingModal,
  );
  const hydrateFromDatabase = useSentinelStore(
    (state) => state.hydrateFromDatabase,
  );
  const setAuthSession = useSentinelStore((state) => state.setAuthSession);

  useMarketFeed();
  const tierSpec = resolveTierSpec(activeTier);
  const unreadPushCount = pushAlertHistory.filter((item) => !item.read).length;

  useEffect(() => {
    void useSentinelStore.persist.rehydrate();
    void hydrateFromDatabase();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const token = await user.getIdToken().catch(() => null);
        setAuthSession({
          uid: user.uid,
          email: user.email ?? "camera3.tuca@gmail.com",
          idToken: token,
          displayName: user.displayName,
        });
      }
    });
    return () => unsubscribe();
  }, [hydrateFromDatabase, setAuthSession]);

  // Automated Wall Street Session Scheduler (Hourly sweeps 09:30–16:00 ET + Daily Closing Bell Ledger)
  useEffect(() => {
    if (!whatsappNumber) return;

    const timer = window.setInterval(() => {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        weekday: "short",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      const parts = formatter.formatToParts(now);
      const getPart = (type: string) =>
        parts.find((p) => p.type === type)?.value ?? "";
      const weekday = getPart("weekday").toLowerCase();
      if (weekday.startsWith("sat") || weekday.startsWith("sun")) {
        return;
      }

      const hourNum = Number(getPart("hour"));
      const minuteNum = Number(getPart("minute"));
      const hhmm = `${String(hourNum).padStart(2, "0")}:${String(minuteNum).padStart(2, "0")}`;
      const dateKey = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
      const slotKey = `${dateKey}_${hhmm}`;

      const isHourlySessionSlot =
        hourlyB3DispatchEnabled &&
        hourNum >= 10 &&
        hourNum <= 16 &&
        minuteNum === 0;
      const isDailyClosingSlot = hhmm === dailyClosingTime;

      if (
        (isHourlySessionSlot || isDailyClosingSlot) &&
        lastDispatchedSlot !== slotKey
      ) {
        markSlotDispatched(slotKey);
        void sendWhatsapp({
          data: {
            phone: whatsappNumber,
            text: compileWhatsappDispatchText({
              investorName,
              monitoredTickers,
              swingThresholdPct,
              custodyMap,
            }),
          },
        }).then((res) => {
          if (res.ok) {
            toast.success(
              `Automated Radar Wall Street ledger (${hhmm} ET) dispatched to WhatsApp!`,
            );
          }
        });
      }
    }, 30_000);

    return () => window.clearInterval(timer);
  }, [
    whatsappNumber,
    hourlyB3DispatchEnabled,
    dailyClosingTime,
    lastDispatchedSlot,
    markSlotDispatched,
    investorName,
    monitoredTickers,
    swingThresholdPct,
    custodyMap,
  ]);

  return (
    <div className="min-h-screen bg-bg text-fg">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface md:flex">
        <div className="border-b border-border px-5 py-4">
          <Logo />
        </div>

        <nav
          className="flex flex-1 flex-col gap-1 px-3 py-4"
          aria-label="Primary Navigation"
        >
          {NAVIGATION_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex h-11 items-center justify-between gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-brand/15 text-brand font-bold"
                    : "text-muted hover:bg-surface-2 hover:text-fg",
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="size-4.5 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.to === "/configuracao" && unreadPushCount > 0 ? (
                  <span className="font-mono text-xs font-extrabold text-brand tabular-nums">
                    {unreadPushCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2.5 border-t border-border p-4">
          <button
            type="button"
            onClick={openOnboardingModal}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-3 py-2.5 text-xs font-extrabold text-brand-ink hover:opacity-95 transition-opacity whitespace-nowrap"
          >
            <UserCheck className="size-4 shrink-0" />
            <span>Register WhatsApp &amp; Tickers</span>
          </button>

          <button
            type="button"
            onClick={openWhatsappModal}
            className="flex w-full items-center gap-2.5 rounded-xl border border-border-2 bg-surface-2 px-3 py-2.5 text-left text-sm hover:border-brand transition-colors"
          >
            <MessageSquareShare className="size-4 shrink-0 text-brand" />
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold text-fg">
                {whatsappNumber ? "WhatsApp Connected" : "Connect WhatsApp"}
              </span>
              <span className="block truncate font-mono text-xs text-muted">
                {whatsappNumber ?? "Receive real-time mobile alerts"}
              </span>
            </span>
          </button>

          <div className="flex items-center justify-between rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-fg">
              <Bell className="size-3.5 text-brand" />
              <span>Push Triggers</span>
            </span>
            <span className="font-mono font-bold text-up">
              {pushNotificationsEnabled ? `Active (${unreadPushCount})` : "Paused"}
            </span>
          </div>

          <div className="flex items-center justify-between px-1 text-xs text-muted font-mono tabular-nums">
            <span>{tierSpec.title}</span>
            <span>
              {monitoredTickers.length}/{tierSpec.maxInstruments} tickers
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Container */}
      <div className="md:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-bg/95 px-4 py-3 backdrop-blur md:hidden">
          <Logo compact />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openOnboardingModal}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-extrabold text-brand-ink whitespace-nowrap"
            >
              <UserCheck className="size-3.5" />
              <span>Setup</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pb-8 pt-5 md:px-8 md:pb-8 md:pt-7">
          <Outlet />
        </main>

        {/* Footer with Copyright & SEC / Regulatory Non-Advisory Notice */}
        <footer className="border-t border-border bg-surface/80 px-4 pb-24 pt-6 md:px-8 md:pb-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Logo />
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted">
                <Link to="/planos" className="hover:text-brand transition-colors">
                  Subscription Plans
                </Link>
                <Link to="/termos" className="hover:text-brand transition-colors">
                  Terms of Service
                </Link>
                <Link
                  to="/politica"
                  className="hover:text-brand transition-colors"
                >
                  Privacy Policy
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-border-2 bg-surface-2 px-4 py-3 text-xs leading-relaxed text-muted">
              <strong className="text-fg">
                Important Market Notice — Informational Only (Not Financial or Investment Advice):
              </strong>{" "}
              <strong className="text-fg">Radar Wall Street</strong> is a real-time market intelligence and price-trigger alerting platform developed by <strong className="text-fg">ScienceBit Computer</strong> that consolidates NYSE, NASDAQ, US Treasury, and SEC EDGAR public market feeds. No quote, technical indicator, push notification, or WhatsApp dispatch constitutes a solicitation, recommendation, or offer to buy, sell, or hold any security or financial asset. All investment decisions remain the sole responsibility of the investor.
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-faint">
              <p>
                © {new Date().getFullYear()}{" "}
                <strong className="text-muted">
                  Radar Wall Street · ScienceBit Computer
                </strong>
                . All rights reserved.
              </p>
              <p className="font-mono text-[11px]">
                US Equities, ETFs, REITs &amp; Treasury Quantitative Sentinel · ScienceBit Computer
              </p>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-surface/95 backdrop-blur md:hidden"
        aria-label="Mobile Navigation"
      >
        {NAVIGATION_ITEMS.map((item) => {
          const active = isRouteActive(pathname, item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "relative flex h-15 flex-col items-center justify-center gap-1 text-[11px] font-medium whitespace-nowrap",
                active ? "text-brand font-bold" : "text-muted",
              )}
            >
              {active ? (
                <span className="absolute top-0 h-0.5 w-6 rounded-full bg-brand" />
              ) : null}
              <Icon className="size-4.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Tier Upgrade Modal */}
      <DialogModal
        open={upgradePrompt != null}
        title={upgradePrompt?.title ?? ""}
        onClose={dismissUpgradePrompt}
      >
        <p className="text-sm leading-relaxed text-muted">
          {upgradePrompt?.description}
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Link
            to="/planos"
            onClick={dismissUpgradePrompt}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-brand px-4 text-sm font-bold text-brand-ink"
          >
            View Radar Wall Street Plans
          </Link>
          <button
            type="button"
            onClick={dismissUpgradePrompt}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-border-2 px-4 text-sm text-muted hover:text-fg"
          >
            Not now
          </button>
        </div>
      </DialogModal>

      {/* Onboarding & Portfolio Cloud SQL Sync Modal */}
      <OnboardingRegistrationModal
        open={onboardingModalOpen}
        onClose={closeOnboardingModal}
      />

      {/* WhatsApp Channel Connection Modal */}
      <WhatsappChannelModal
        open={whatsappModalOpen}
        phone={whatsappNumber}
        onClose={closeWhatsappModal}
        onLink={async (formattedPhone) => {
          const lookup = await useSentinelStore
            .getState()
            .identifyAndLoadUser({ whatsappNumber: formattedPhone });
          if (lookup.found) {
            closeWhatsappModal();
            toast.success(
              `Profile for ${lookup.investorName} restored from PostgreSQL (${lookup.monitoredCount} US tickers watched)!`,
            );
          } else {
            linkWhatsappChannel(formattedPhone);
            toast.success("WhatsApp channel saved to Radar Wall Street database!");
          }
        }}
      />

      <Toaster theme="dark" position="top-center" />
    </div>
  );
}

function OnboardingRegistrationModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const investorName = useSentinelStore((state) => state.investorName);
  const whatsappNumber = useSentinelStore((state) => state.whatsappNumber);
  const monitoredTickers = useSentinelStore((state) => state.monitoredTickers);
  const userEmail = useSentinelStore((state) => state.userEmail);
  const userUid = useSentinelStore((state) => state.userUid);
  const completeOnboardingAndSave = useSentinelStore(
    (state) => state.completeOnboardingAndSave,
  );
  const identifyAndLoadUser = useSentinelStore(
    (state) => state.identifyAndLoadUser,
  );
  const setAuthSession = useSentinelStore((state) => state.setAuthSession);

  const [mode, setMode] = useState<"register" | "identify">("register");
  const [draftName, setDraftName] = useState(investorName);
  const [draftEmail, setDraftEmail] = useState(userEmail);
  const [draftPhone, setDraftPhone] = useState(
    whatsappNumber ?? "+1 212 555-0198",
  );
  const [selectedTickers, setSelectedTickers] =
    useState<string[]>(monitoredTickers);
  const [searchFilter, setSearchFilter] = useState("");
  const [lookupInput, setLookupInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [identifying, setIdentifying] = useState(false);

  useEffect(() => {
    if (open) {
      setDraftName(investorName);
      setDraftEmail(userEmail);
      setDraftPhone(whatsappNumber ?? "+1 212 555-0198");
      setSelectedTickers(monitoredTickers);
    }
  }, [open, investorName, userEmail, whatsappNumber, monitoredTickers]);

  function toggleTicker(ticker: string) {
    setSelectedTickers((prev) =>
      prev.includes(ticker)
        ? prev.filter((t) => t !== ticker)
        : [...prev, ticker],
    );
  }

  function handlePrepareNewUser() {
    setDraftName("");
    setDraftEmail("");
    setDraftPhone("");
    setSelectedTickers(["NVDA", "AAPL", "MSFT", "AMZN", "SPY", "QQQ"]);
    toast.info(
      "Enter new investor details and select the US stocks and ETFs you want to track.",
    );
  }

  async function handleGoogleLogin() {
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const token = await cred.user.getIdToken();
      setAuthSession({
        uid: cred.user.uid,
        email: cred.user.email ?? userEmail,
        idToken: token,
        displayName: cred.user.displayName,
      });
      if (cred.user.displayName) {
        setDraftName(cred.user.displayName);
      }
      if (cred.user.email) {
        setDraftEmail(cred.user.email);
      }
      const lookup = await identifyAndLoadUser({
        uid: cred.user.uid,
        email: cred.user.email,
      });
      if (lookup.found) {
        toast.success(
          `Welcome back, ${lookup.investorName}! Your ${lookup.monitoredCount} US tickers were loaded from the database.`,
        );
      } else {
        toast.success(`Google account linked (${cred.user.email})!`);
      }
    } catch {
      toast.error(
        "Unable to open Google sign-in popup right now. You can register or sign in directly using your WhatsApp number or Email below.",
      );
    }
  }

  async function handleIdentifySubmit(event: React.FormEvent) {
    event.preventDefault();
    const raw = lookupInput.trim();
    if (!raw) {
      toast.error("Enter your registered WhatsApp number or Email address.");
      return;
    }

    const isEmail = raw.includes("@");
    const digits = raw.replace(/\D/g, "");
    if (!isEmail && digits.length < 10) {
      toast.error(
        "Enter a valid phone number with country/area code or an Email address.",
      );
      return;
    }

    setIdentifying(true);
    try {
      const res = await identifyAndLoadUser({
        email: isEmail ? raw : null,
        whatsappNumber: !isEmail ? raw : null,
      });
      if (res.found) {
        toast.success(
          `Profile found! Restored ${res.monitoredCount} US tickers for ${res.investorName} from PostgreSQL.`,
        );
      } else {
        toast.error(
          res.error ??
            "Profile not found. Switch to 'Register / Edit Watchlist' to create your portfolio.",
        );
        if (isEmail) {
          setDraftEmail(raw);
        } else {
          setDraftPhone(raw);
        }
        setMode("register");
      }
    } finally {
      setIdentifying(false);
    }
  }

  const filteredUniverse = B3_UNIVERSE.filter((item) => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      item.ticker.toLowerCase().includes(q) ||
      item.companyName.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  return (
    <DialogModal
      open={open}
      title="Portfolio Registration & Cloud Sync · PostgreSQL"
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-border-2 bg-surface-2 p-1">
          <button
            type="button"
            onClick={() => setMode("register")}
            className={cn(
              "rounded-lg py-2 text-xs font-extrabold transition-colors",
              mode === "register"
                ? "bg-brand text-brand-ink"
                : "text-muted hover:text-fg",
            )}
          >
            Register / Edit Watchlist
          </button>
          <button
            type="button"
            onClick={() => setMode("identify")}
            className={cn(
              "rounded-lg py-2 text-xs font-extrabold transition-colors",
              mode === "identify"
                ? "bg-brand text-brand-ink"
                : "text-muted hover:text-fg",
            )}
          >
            Restore Existing Profile
          </button>
        </div>

        {mode === "identify" ? (
          <form className="space-y-4" onSubmit={handleIdentifySubmit}>
            <div className="rounded-xl border border-border-2 bg-surface-2 p-3.5 text-xs leading-relaxed text-muted">
              Already configured your tickers on{" "}
              <strong className="text-fg">Radar Wall Street</strong>? Enter your{" "}
              <strong className="text-fg">WhatsApp number</strong> or{" "}
              <strong className="text-fg">Email</strong> below to immediately restore your watchlist and price triggers from PostgreSQL.
            </div>

            <label className="block text-xs">
              <span className="mb-1.5 block font-bold text-fg">
                Your Registered WhatsApp Number or Email
              </span>
              <input
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="e.g., +1 212 555-0198 or investor@domain.com"
                className="h-11 w-full rounded-lg border border-border-2 bg-surface-2 px-3 font-mono text-sm text-fg outline-none focus:border-brand"
              />
            </label>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="submit"
                disabled={identifying}
                className="h-11 flex-1 rounded-xl bg-brand px-4 text-xs font-extrabold text-brand-ink disabled:opacity-60"
              >
                {identifying
                  ? "Querying PostgreSQL…"
                  : "Find & Restore My Portfolio"}
              </button>
              <button
                type="button"
                onClick={() => void handleGoogleLogin()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border-2 bg-surface-2 px-4 text-xs font-bold text-fg hover:border-brand"
              >
                <LogIn className="size-4 text-brand" />
                <span>Sign in with Google</span>
              </button>
            </div>
          </form>
        ) : (
          <form
            className="space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              if (!draftName.trim()) {
                toast.error("Please enter your name to save your profile.");
                return;
              }
              const digits = draftPhone.replace(/\D/g, "");
              if (digits.length < 10 || digits.length > 15) {
                toast.error(
                  "Please enter a valid WhatsApp phone number (e.g., +1 212 555-0198 or +55 62 94263-2021).",
                );
                return;
              }
              if (selectedTickers.length === 0) {
                toast.error(
                  "Select at least 1 US stock or ETF to monitor.",
                );
                return;
              }
              setSaving(true);
              try {
                const ok = await completeOnboardingAndSave({
                  investorName: draftName,
                  email: draftEmail,
                  whatsappNumber: draftPhone,
                  selectedTickers,
                });
                if (ok) {
                  toast.success(
                    `Portfolio for ${draftName.trim()} saved to PostgreSQL with ${selectedTickers.length} US tickers!`,
                  );
                } else {
                  toast.success(
                    `Watchlist updated with ${selectedTickers.length} monitored US tickers!`,
                  );
                }
              } finally {
                setSaving(false);
              }
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-2 bg-surface-2 px-3.5 py-2.5">
              <div className="text-xs">
                <span className="text-muted">Active profile: </span>
                <strong className="font-mono text-fg">{investorName}</strong>
                <span className="ml-1.5 font-mono text-[10px] text-brand">
                  ({userUid})
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrepareNewUser}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-brand/40 bg-brand/15 px-2.5 text-xs font-bold text-brand hover:bg-brand/25"
                >
                  <Plus className="size-3.5" />
                  <span>New Investor</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleGoogleLogin()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-2 bg-surface px-2.5 text-xs font-semibold text-fg hover:border-brand"
                >
                  <LogIn className="size-3.5 text-brand" />
                  <span>Google</span>
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block text-xs">
                <span className="mb-1 block font-bold text-fg">Your Name</span>
                <input
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="e.g., Alex Morgan"
                  className="h-10 w-full rounded-lg border border-border-2 bg-surface-2 px-3 text-sm text-fg outline-none focus:border-brand"
                />
              </label>

              <label className="block text-xs">
                <span className="mb-1 block font-bold text-fg">
                  WhatsApp Number
                </span>
                <input
                  value={draftPhone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  inputMode="tel"
                  placeholder="+1 212 555-0198"
                  className="h-10 w-full rounded-lg border border-border-2 bg-surface-2 px-3 font-mono text-sm text-fg outline-none focus:border-brand"
                />
              </label>

              <label className="block text-xs">
                <span className="mb-1 block font-bold text-fg">Your Email</span>
                <input
                  type="email"
                  value={draftEmail}
                  onChange={(e) => setDraftEmail(e.target.value)}
                  placeholder="investor@domain.com"
                  className="h-10 w-full rounded-lg border border-border-2 bg-surface-2 px-3 text-sm text-fg outline-none focus:border-brand"
                />
              </label>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-fg">
                  Select Wall Street tickers to monitor ({selectedTickers.length} selected)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedTickers(
                      B3_UNIVERSE.slice(0, 12).map((i) => i.ticker),
                    )
                  }
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  Select Top 12 Leaders
                </button>
              </div>

              <label className="mb-2.5 flex h-9 items-center gap-2 rounded-lg border border-border-2 bg-surface-2 px-3">
                <Search className="size-3.5 text-muted" />
                <input
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Filter US ticker (e.g., NVDA, AAPL, MSFT, SPY, QQQ, O...)"
                  className="w-full bg-transparent text-xs text-fg outline-none"
                />
              </label>

              <div className="grid max-h-52 grid-cols-2 gap-1.5 overflow-y-auto rounded-xl border border-border bg-surface-2 p-2 sm:grid-cols-3">
                {filteredUniverse.map((asset) => {
                  const isSelected = selectedTickers.includes(asset.ticker);
                  return (
                    <button
                      key={asset.ticker}
                      type="button"
                      onClick={() => toggleTicker(asset.ticker)}
                      className={cn(
                        "flex items-center justify-between rounded-lg border px-2.5 py-2 text-left transition-colors",
                        isSelected
                          ? "border-brand bg-brand/15 text-fg"
                          : "border-border bg-surface text-muted hover:text-fg",
                      )}
                    >
                      <div className="min-w-0">
                        <span className="block font-mono text-xs font-extrabold">
                          {asset.ticker}
                        </span>
                        <span className="block truncate text-[10px] text-muted">
                          {asset.companyName}
                        </span>
                      </div>
                      <span
                        className={cn(
                          "grid size-4.5 shrink-0 place-items-center rounded-md border",
                          isSelected
                            ? "border-brand bg-brand text-brand-ink"
                            : "border-border-2",
                        )}
                      >
                        {isSelected ? (
                          <Check className="size-3 stroke-[3]" />
                        ) : (
                          <Plus className="size-3" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="h-11 flex-1 rounded-xl bg-brand text-xs font-extrabold text-brand-ink disabled:opacity-60"
              >
                {saving
                  ? "Saving to PostgreSQL…"
                  : "Save Profile & Watchlist"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-xl border border-border-2 px-4 text-xs font-semibold text-muted hover:text-fg"
              >
                Close
              </button>
            </div>
          </form>
        )}
      </div>
    </DialogModal>
  );
}

function WhatsappChannelModal({
  open,
  phone,
  onClose,
  onLink,
}: {
  open: boolean;
  phone: string | null;
  onClose: () => void;
  onLink: (phone: string) => void | Promise<void>;
}) {
  const [draftPhone, setDraftPhone] = useState(
    phone ?? "+55 62 94263-2021",
  );
  const [validationError, setValidationError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setDraftPhone(phone ?? "+55 62 94263-2021");
      setValidationError("");
    }
  }, [open, phone]);

  return (
    <DialogModal
      open={open}
      title="Link or Switch WhatsApp Alert Channel"
      onClose={onClose}
    >
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          const digits = draftPhone.replace(/\D/g, "");
          if (digits.length < 10 || digits.length > 15) {
            setValidationError(
              "Enter a valid phone number with country/area code (e.g., +1 212 555-0198 or +55 62 94263-2021).",
            );
            return;
          }
          setValidationError("");
          const clean = draftPhone.trim().startsWith("+")
            ? draftPhone.trim()
            : `+1 ${draftPhone.trim()}`;
          setSubmitting(true);
          try {
            await onLink(clean);
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <p className="text-sm leading-relaxed text-muted">
          Enter your WhatsApp number with country and area code. If you already have a profile on{" "}
          <strong className="text-fg">Radar Wall Street</strong>, your monitored US tickers and price triggers will load automatically from PostgreSQL.
        </p>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-fg">
            WhatsApp Number (with Country Code)
          </span>
          <input
            value={draftPhone}
            onChange={(event) => setDraftPhone(event.target.value)}
            inputMode="tel"
            placeholder="+1 212 555-0198"
            className="h-11 w-full rounded-lg border border-border-2 bg-surface-2 px-3 font-mono text-sm text-fg outline-none focus:border-brand"
          />
        </label>
        {validationError ? (
          <p className="text-xs font-medium text-down">{validationError}</p>
        ) : null}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="h-11 flex-1 rounded-lg bg-brand text-sm font-bold text-brand-ink disabled:opacity-60"
          >
            {submitting ? "Verifying in database…" : "Confirm WhatsApp"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-lg border border-border-2 px-4 text-sm text-muted hover:text-fg"
          >
            Cancel
          </button>
        </div>
      </form>
    </DialogModal>
  );
}
