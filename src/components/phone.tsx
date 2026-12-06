import { useState } from "react";
import { Send } from "lucide-react";
import {
  formatInstrumentPrice,
  formatSignedPct,
  formatUsdCurrency,
} from "@/lib/format";
import { getMacroBenchmarks } from "@/lib/market";
import type { SentinelEnvelope } from "@/lib/feed";
import type { TerminalMessage } from "@/lib/store";

const QUICK_COMMANDS = [
  { label: "Portfolio", cmd: "portfolio" },
  { label: "Triggers", cmd: "triggers" },
  { label: "Dividends", cmd: "dividends" },
  { label: "Treasury", cmd: "treasury" },
  { label: "NVDA", cmd: "NVDA" },
  { label: "AAPL", cmd: "AAPL" },
  { label: "Help", cmd: "help" },
];

export function SentinelDispatchTerminal({
  envelopes,
  history,
  connected,
  phone,
  onDispatchCommand,
}: {
  envelopes: SentinelEnvelope[];
  history: TerminalMessage[];
  connected: boolean;
  phone: string | null;
  onDispatchCommand: (cmd: string) => void;
}) {
  const [inputDraft, setInputDraft] = useState("");

  return (
    <div className="overflow-hidden rounded-xl border border-border-2 bg-chat">
      {/* Header for Radar Wall Street WhatsApp Terminal */}
      <div className="flex items-center gap-3 border-b border-border bg-surface-2 px-3.5 py-3">
        <div className="size-10 shrink-0 overflow-hidden rounded-xl border border-border-2 bg-[#041122]">
          <img
            src="/src/assets/images/radarb3_bull_icon_1796425988491.jpg"
            alt="Radar Wall Street"
            referrerPolicy="no-referrer"
            className="size-full scale-[1.16] object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold text-fg">
            Radar <span className="text-brand">Wall Street</span> · WhatsApp
          </p>
          <p className="truncate font-mono text-xs text-muted">
            {connected && phone
              ? `Connected to ${phone}`
              : "Interactive WhatsApp & Push Alert Preview"}
          </p>
        </div>
        <span className="font-mono text-xs font-semibold text-up">
          Live
        </span>
      </div>

      {/* Quick command buttons */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-border bg-surface px-3 py-2">
        {QUICK_COMMANDS.map((item) => (
          <button
            key={item.cmd}
            type="button"
            onClick={() => onDispatchCommand(item.cmd)}
            className="shrink-0 rounded-md border border-border-2 bg-surface-2 px-2.5 py-1 text-xs font-medium text-fg hover:border-brand hover:text-brand transition-colors whitespace-nowrap"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Messages feed */}
      <div className="flex max-h-[28rem] flex-col gap-2.5 overflow-y-auto px-3 py-3">
        {envelopes.map((env) => (
          <EnvelopeCard key={env.id} envelope={env} />
        ))}
        {history.map((msg) => (
          <article
            key={msg.id}
            className={
              msg.sender === "operator"
                ? "ml-auto max-w-[88%] rounded-lg rounded-tr-xs border border-brand/30 bg-brand/15 px-3 py-2"
                : "max-w-[96%] rounded-lg rounded-tl-xs border border-border-2 bg-surface-3 px-3 py-2.5"
            }
          >
            <p className="whitespace-pre-line text-xs leading-relaxed text-fg">
              {msg.content}
            </p>
            <p className="mt-1 text-right font-mono text-[11px] text-faint tabular-nums">
              {msg.timestamp}
            </p>
          </article>
        ))}
      </div>

      {/* Command input field */}
      <form
        className="flex gap-2 border-t border-border bg-surface-2 p-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          const trimmed = inputDraft.trim();
          if (!trimmed) return;
          onDispatchCommand(trimmed);
          setInputDraft("");
        }}
      >
        <input
          value={inputDraft}
          onChange={(event) => setInputDraft(event.target.value)}
          placeholder="Type portfolio, triggers, NVDA, trigger NVDA 145…"
          aria-label="Message for Radar Wall Street"
          className="h-10 min-w-0 flex-1 rounded-lg border border-border-2 bg-chat px-3 text-xs text-fg outline-none focus:border-brand"
        />
        <button
          type="submit"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-bold text-brand-ink hover:opacity-95 transition-opacity whitespace-nowrap"
        >
          <Send className="size-3.5" />
          Send
        </button>
      </form>
    </div>
  );
}

function EnvelopeCard({ envelope }: { envelope: SentinelEnvelope }) {
  const benchmarks = getMacroBenchmarks();
  const findBm = (id: string) => benchmarks.find((b) => b.id === id);
  const spx = findBm("spx");
  const ndx = findBm("ndx");
  const dji = findBm("dji");
  const us10y = findBm("us10y");
  const btc = findBm("btc");

  return (
    <article className="max-w-[98%] rounded-xl rounded-tl-xs border border-border-2 bg-surface-2 px-3.5 py-3 shadow-sm">
      {envelope.kind === "band_breach" ? (
        <div className="space-y-2 text-xs leading-relaxed">
          <div className="flex items-center justify-between border-b border-border/60 pb-1.5">
            <span className="font-extrabold tracking-tight text-fg">
              {envelope.asset.changePct >= 0
                ? "🐂 RADAR WALL STREET · BREAKOUT ALERT"
                : "🔻 RADAR WALL STREET · PULLBACK ALERT"}
            </span>
            <span
              className={
                envelope.asset.changePct >= 0
                  ? "rounded bg-up/15 px-1.5 py-0.5 font-mono text-[11px] font-bold text-up"
                  : "rounded bg-down/15 px-1.5 py-0.5 font-mono text-[11px] font-bold text-down"
              }
            >
              {formatSignedPct(envelope.asset.changePct)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-lg bg-surface-3/70 p-2 font-mono text-xs tabular-nums">
            <div>
              <span className="block font-sans text-[10px] text-muted">
                US Ticker ({envelope.asset.exchange ?? "NASDAQ"})
              </span>
              <strong className="text-fg">{envelope.asset.ticker}</strong>
            </div>
            <div className="text-right">
              <span className="block font-sans text-[10px] text-muted">
                Live Market Price
              </span>
              <strong className="text-fg">
                {formatInstrumentPrice(
                  envelope.asset.price,
                  envelope.asset.currency,
                )}
              </strong>
            </div>
          </div>

          <p className="text-[11px] text-faint">
            ℹ️ Market Intelligence · ScienceBit Computer
          </p>
        </div>
      ) : null}

      {envelope.kind === "quant_scanner" ? (
        <div className="space-y-2 text-xs">
          <div className="border-b border-border/60 pb-1.5">
            <p className="font-extrabold text-fg">
              🐂 RADAR WALL STREET · {envelope.sessionLabel.toUpperCase()}
            </p>
            <p className="text-[11px] text-muted">
              Portfolio positions exceeding your intraday volatility threshold
            </p>
          </div>
          <div className="grid grid-cols-2 gap-1.5 pt-0.5 font-mono text-xs tabular-nums">
            {envelope.signals.map((sig) => (
              <div
                key={sig.ticker}
                className="flex items-center justify-between rounded-lg border border-border bg-surface-3/60 px-2 py-1.5"
              >
                <div>
                  <span className="block font-extrabold text-fg">
                    {sig.ticker}
                  </span>
                  <span className="text-[10px] text-muted">
                    {formatInstrumentPrice(sig.price, sig.currency)}
                  </span>
                </div>
                <span
                  className={
                    sig.changePct >= 0
                      ? "font-bold text-up"
                      : "font-bold text-down"
                  }
                >
                  {sig.changePct >= 0 ? "▲" : "▼"}{" "}
                  {formatSignedPct(sig.changePct)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {envelope.kind === "dividend_provision" ? (
        <div className="space-y-1.5 text-xs">
          <p className="font-extrabold text-up">
            🐂 RADAR WALL STREET · DIVIDEND SCHEDULE ({envelope.ticker})
          </p>
          <p className="text-muted">
            Event ({envelope.eventType}):{" "}
            <span className="font-mono font-bold text-fg">
              {formatUsdCurrency(envelope.perShareBrl)}
            </span>{" "}
            per share
          </p>
          <p className="text-muted">
            Ex-Dividend Date:{" "}
            <span className="font-mono text-fg">{envelope.exDate}</span> ·
            Pay Date:{" "}
            <span className="font-mono text-fg">{envelope.paymentDate}</span>
          </p>
        </div>
      ) : null}

      {envelope.kind === "closing_ledger" ? (
        <div className="space-y-2.5 text-xs">
          <div className="border-b border-border/70 pb-1.5">
            <p className="font-extrabold tracking-tight text-fg">
              🐂 RADAR WALL STREET · US MARKET CLOSING LEDGER
            </p>
            <p className="font-mono text-[11px] text-muted">
              Session {envelope.dateLabel} · ScienceBit Computer
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-surface-3/70 p-2 font-mono text-[11px] tabular-nums">
            <div>
              <span className="text-muted">S&amp;P 500:</span>{" "}
              <strong className="text-fg">{spx?.value ?? "6,085.40"}</strong>{" "}
              <span
                className={(spx?.change ?? 0) >= 0 ? "text-up" : "text-down"}
              >
                ({formatSignedPct(spx?.change ?? 0.68)})
              </span>
            </div>
            <div>
              <span className="text-muted">NASDAQ 100:</span>{" "}
              <strong className="text-fg">{ndx?.value ?? "21,540.20"}</strong>{" "}
              <span
                className={(ndx?.change ?? 0) >= 0 ? "text-up" : "text-down"}
              >
                ({formatSignedPct(ndx?.change ?? 1.14)})
              </span>
            </div>
            <div>
              <span className="text-muted">Dow Jones:</span>{" "}
              <strong className="text-fg">{dji?.value ?? "44,720.80"}</strong>{" "}
              <span
                className={(dji?.change ?? 0) >= 0 ? "text-up" : "text-down"}
              >
                ({formatSignedPct(dji?.change ?? 0.41)})
              </span>
            </div>
            <div>
              <span className="text-muted">10Y Yield:</span>{" "}
              <strong className="text-fg">{us10y?.value ?? "4.18%"}</strong>{" "}
              <span
                className={(us10y?.change ?? 0) >= 0 ? "text-up" : "text-down"}
              >
                ({formatSignedPct(us10y?.change ?? -0.65)})
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-muted">Bitcoin (USD):</span>{" "}
              <strong className="text-fg">{btc?.value ?? "$98.4K"}</strong>{" "}
              <span
                className={(btc?.change ?? 0) >= 0 ? "text-up" : "text-down"}
              >
                ({formatSignedPct(btc?.change ?? 3.15)})
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold text-fg">
              📊 Your Wall Street Portfolio Performance
            </p>
            <ul className="mt-1.5 divide-y divide-border/50 font-mono text-[11px] tabular-nums">
              {envelope.items.slice(0, 10).map((item) => (
                <li
                  key={item.ticker}
                  className="flex items-center justify-between py-1"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className={
                        item.changePct >= 0 ? "text-up" : "text-down"
                      }
                    >
                      {item.changePct >= 0 ? "▲" : "▼"}
                    </span>
                    <strong className="text-fg">{item.ticker}</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted">
                      {formatInstrumentPrice(item.price, item.currency)}
                    </span>
                    <span
                      className={
                        item.changePct >= 0
                          ? "w-14 text-right font-bold text-up"
                          : "w-14 text-right font-bold text-down"
                      }
                    >
                      {formatSignedPct(item.changePct)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-[10px] italic text-faint">
            ℹ️ Informational US market data (NYSE/NASDAQ/SEC). Not financial or investment advice.
          </p>
        </div>
      ) : null}

      <p className="mt-1 text-right font-mono text-[11px] text-faint tabular-nums">
        {envelope.timestamp} ET
      </p>
    </article>
  );
}
