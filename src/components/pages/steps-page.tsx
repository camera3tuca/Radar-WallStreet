import {
  ArrowRight,
  BellRing,
  CandlestickChart,
  Database,
  Landmark,
  MessageSquareShare,
  Terminal,
  UserCheck,
} from "lucide-react";
import { ScienceBitLogo } from "@/components/logo";
import { useSentinelStore } from "@/lib/store";

const MARKET_SEGMENTS = [
  "NYSE & NASDAQ EQUITIES",
  "S&P 500 & QQQ INDEX ETFs",
  "MONTHLY & INDUSTRIAL REITs",
  "GLOBAL ADRs (TSMC / SEMI)",
  "US TREASURY YIELD CURVE & TIPS",
  "DIGITAL ASSETS & BITCOIN USD",
] as const;

const PIPELINE_STAGES = [
  {
    step: "STAGE 01",
    title: "Real-Time Wall Street Data Ingestion",
    icon: CandlestickChart,
    description:
      "The Radar Wall Street engine synchronizes live intraday NYSE and NASDAQ quotes, SEC EDGAR filings (8-K/10-Q), dividend declarations, and US Treasury yield curves.",
  },
  {
    step: "STAGE 02",
    title: "Portfolio & Price-Trigger Filtering",
    icon: Database,
    description:
      "Your watched US tickers, custom ceiling/floor price triggers, and volatility thresholds are stored securely in an isolated PostgreSQL workspace—completely separate from your Brazilian B3 repository.",
  },
  {
    step: "STAGE 03",
    title: "Instant Push & WhatsApp Dispatch",
    icon: MessageSquareShare,
    description:
      "Whenever a price target is breached, an intraday surge occurs, or the 16:00 ET closing bell rings, you receive an instant Push Notification and structured WhatsApp ledger.",
  },
] as const;

export function StepsPage() {
  const openOnboardingModal = useSentinelStore(
    (state) => state.openOnboardingModal,
  );

  return (
    <div className="mx-auto max-w-4xl space-y-10 pb-10">
      {/* Institutional Banner: Radar Wall Street · ScienceBit Computer */}
      <section className="rounded-2xl border border-border-2 bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
          <div className="flex items-center gap-3.5">
            <div className="size-14 shrink-0 overflow-hidden rounded-2xl border border-brand/40 bg-[#041122] shadow-md">
              <img
                src="/src/assets/images/radarb3_bull_icon_1796425988491.jpg"
                alt="Radar Wall Street"
                referrerPolicy="no-referrer"
                className="size-full scale-[1.16] object-cover"
              />
            </div>
            <div>
              <p className="font-mono text-xs font-extrabold tracking-widest text-brand">
                Operational Architecture · ScienceBit Computer
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">
                Real-Time Wall Street Intelligence on WhatsApp &amp; Push
              </h1>
            </div>
          </div>
          <ScienceBitLogo className="h-8" />
        </div>

        <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
          Engineered by <strong className="text-fg">ScienceBit Computer</strong>,{" "}
          <strong className="text-fg">
            Radar <span className="text-brand">Wall Street</span>
          </strong>{" "}
          is an independent US market monitoring platform that consolidates live
          NYSE and NASDAQ quotes, custom price-target triggers, dividend schedules,
          and US Treasury yields into instant Web Push notifications and WhatsApp
          bulletins.
        </p>

        <div className="mt-5 flex flex-wrap gap-2 text-xs text-muted">
          {MARKET_SEGMENTS.map((segment, idx) => (
            <span key={segment} className="inline-flex items-center gap-2 font-mono text-[11px] font-bold text-brand">
              {idx > 0 ? <span className="text-faint">·</span> : null}
              <span>{segment}</span>
            </span>
          ))}
        </div>
      </section>

      {/* 3-Stage Architecture Pipeline */}
      <section className="space-y-4">
        <div>
          <p className="font-mono text-xs font-bold tracking-wider text-brand">
            ScienceBit Processing Pipeline
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-fg">
            How Wall Street market data reaches your phone in real time
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {PIPELINE_STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.step}
                className="flex flex-col justify-between rounded-2xl border border-border-2 bg-surface p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold text-brand">
                      {stage.step}
                    </span>
                    <Icon className="size-5 text-brand" />
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-fg">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {stage.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Proprietary Dispatch Format Showcase */}
      <section className="rounded-2xl border border-border-2 bg-surface p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-bold tracking-wider text-brand">
              Radar Wall Street Dispatch Standard
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-fg">
              Structure of WhatsApp Bulletins &amp; Push Triggers
            </h2>
          </div>
          <span className="font-mono text-xs text-muted">
            ScienceBit Technical Format
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Card 1: Custom Price-Target & Push Trigger */}
          <div className="rounded-xl border border-border-2 bg-chat p-4 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="font-sans font-extrabold text-fg">
                🐂 RADAR WALL STREET · PRICE TRIGGER HIT
              </span>
              <span className="text-[11px] font-bold text-up">+3.42%</span>
            </div>
            <div className="mt-3 space-y-1 text-muted">
              <p>
                • <strong className="text-fg">Monitored Ticker:</strong> NVDA (NASDAQ)
              </p>
              <p>
                • <strong className="text-fg">Live Market Price:</strong> $138.60
              </p>
              <p>
                • <strong className="text-fg">Trigger Fired:</strong> Crossed Ceiling Target ($136.00)
              </p>
            </div>
            <p className="mt-3 border-t border-border/60 pt-2 font-sans text-[11px] text-faint">
              ℹ️ Delivered simultaneously via Web Push &amp; WhatsApp.
            </p>
          </div>

          {/* Card 2: Wall Street Closing Bell Ledger */}
          <div className="rounded-xl border border-border-2 bg-chat p-4 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="font-sans font-extrabold text-fg">
                🐂 RADAR WALL STREET · CLOSING BELL LEDGER
              </span>
              <span className="text-[11px] text-brand">16:15 ET</span>
            </div>
            <div className="mt-3 space-y-1 text-muted">
              <p>
                • <strong className="text-fg">S&amp;P 500:</strong> 6,085.40 (+0.68%) |{" "}
                <strong className="text-fg">NASDAQ:</strong> 21,540.20 (+1.14%)
              </p>
              <p>
                • <strong className="text-fg">PLTR:</strong> $71.85 (▲ +5.42%)
              </p>
              <p>
                • <strong className="text-fg">TSLA:</strong> $352.40 (▲ +4.18%)
              </p>
              <p>
                • <strong className="text-fg">NVDA:</strong> $138.60 (▲ +3.42%)
              </p>
            </div>
            <p className="mt-3 border-t border-border/60 pt-2 font-sans text-[11px] text-faint">
              ℹ️ Informational NYSE/NASDAQ/SEC market summary (not advice).
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Command Reference & 3-Step Quick Start */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2.5">
            <Terminal className="size-5 text-brand" />
            <h3 className="text-base font-extrabold text-fg">
              Instant On-Demand WhatsApp Commands
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            In the Radar Wall Street terminal or inside your WhatsApp chat, query live US market data anytime:
          </p>
          <ul className="mt-3 space-y-2 font-mono text-xs">
            <li className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-1.5">
              <span className="font-bold text-brand">portfolio</span>
              <span className="font-sans text-muted">
                Live summary of all your watched US tickers
              </span>
            </li>
            <li className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-1.5">
              <span className="font-bold text-brand">quote NVDA</span>
              <span className="font-sans text-muted">
                Real-time price, RSI-14 &amp; Fibonacci X-Ray
              </span>
            </li>
            <li className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-1.5">
              <span className="font-bold text-brand">trigger NVDA 145</span>
              <span className="font-sans text-muted">
                Arm a custom ceiling/floor price trigger
              </span>
            </li>
            <li className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-1.5">
              <span className="font-bold text-brand">dividends</span>
              <span className="font-sans text-muted">
                Upcoming cash dividends &amp; REIT payouts
              </span>
            </li>
            <li className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-1.5">
              <span className="font-bold text-brand">treasury</span>
              <span className="font-sans text-muted">
                US Treasury 2Y, 10Y, 30Y &amp; TIPS yields
              </span>
            </li>
          </ul>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-brand/30 bg-surface p-5">
          <div>
            <div className="flex items-center gap-2.5">
              <BellRing className="size-5 text-brand" />
              <h3 className="text-base font-extrabold text-fg">
                Quick Setup in 3 Simple Steps
              </h3>
            </div>
            <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-muted">
              <li className="flex items-start gap-2">
                <span className="grid size-5 shrink-0 place-items-center rounded bg-brand/15 font-mono text-[11px] font-bold text-brand">
                  1
                </span>
                <span>
                  <strong className="text-fg">Link WhatsApp &amp; Push:</strong>{" "}
                  register your mobile number and enable instant browser Push notifications.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="grid size-5 shrink-0 place-items-center rounded bg-brand/15 font-mono text-[11px] font-bold text-brand">
                  2
                </span>
                <span>
                  <strong className="text-fg">Build Your US Watchlist:</strong>{" "}
                  select the NYSE/NASDAQ stocks, ETFs, REITs, and ADRs you want to track.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="grid size-5 shrink-0 place-items-center rounded bg-brand/15 font-mono text-[11px] font-bold text-brand">
                  3
                </span>
                <span>
                  <strong className="text-fg">Set Price Triggers:</strong>{" "}
                  define ceiling breakout targets, floor stops, and intraday percentage thresholds.
                </span>
              </li>
            </ol>
          </div>

          <button
            type="button"
            onClick={openOnboardingModal}
            className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-xs font-extrabold text-brand-ink hover:opacity-95 transition-opacity"
          >
            <UserCheck className="size-4" />
            <span>Configure My US Portfolio &amp; WhatsApp</span>
            <ArrowRight className="size-4" />
          </button>
        </div>
      </section>

      {/* Regulatory & Repository Isolation Notice */}
      <section className="flex items-start gap-3 rounded-2xl border border-border-2 bg-surface-2 p-4 text-xs leading-relaxed text-muted">
        <Landmark className="mt-0.5 size-4 shrink-0 text-brand" />
        <p>
          <strong className="text-fg">Independent Repository &amp; Regulatory Compliance:</strong>{" "}
          <strong className="text-fg">Radar Wall Street · ScienceBit Computer</strong> runs in an independent application workspace without modifying your original Brazilian B3 GitHub repository (<code className="font-mono text-fg">camera3tuca/Aplicativo-Alerta-</code>). All data provided is strictly informational and educational.
        </p>
      </section>
    </div>
  );
}
