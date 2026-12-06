import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Minus } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { formatUsdCurrency } from "@/lib/format";
import {
  isTierAuthorized,
  SENTINEL_MODULES,
  SUBSCRIPTION_TIERS,
  type TierCode,
} from "@/lib/plans";
import { useSentinelStore } from "@/lib/store";

const FREQUENT_QUESTIONS = [
  {
    q: "How does Radar Wall Street work during the US trading session?",
    a: "You select the NYSE and NASDAQ stocks, ETFs, REITs, ADRs, or crypto assets you want to monitor, set your custom ceiling and floor price triggers, and Radar Wall Street delivers instant Web Push notifications and WhatsApp bulletins whenever your thresholds are crossed or at the 16:00 ET closing bell.",
  },
  {
    q: "Does Radar Wall Street affect my existing Brazilian B3 application?",
    a: "No. Radar Wall Street operates in a dedicated international workspace and separate storage namespace, leaving your original Brazilian B3 GitHub repository (camera3tuca/Aplicativo-Alerta-) completely untouched.",
  },
  {
    q: "Can I switch subscription plans or adjust my price triggers anytime?",
    a: "Yes. Plan upgrades and price-target adjustments take effect immediately while preserving all your monitored US tickers and alert history.",
  },
];

export function PlansPage() {
  const activeTier = useSentinelStore((state) => state.activeTier);
  const setActiveTier = useSentinelStore((state) => state.setActiveTier);
  const [annualBilling, setAnnualBilling] = useState(true);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div className="max-w-2xl">
          <p className="text-xs text-muted">
            Radar Wall Street · Choose the right plan for your US portfolio
          </p>
          <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">
            Your Wall Street portfolio monitored live on WhatsApp &amp; Push.
          </h1>
          <p className="mt-2 text-sm text-muted">
            Start for free or unlock higher ticker capacity, custom ceiling/floor price triggers, and hourly NYSE/NASDAQ sweeps.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-border-2 bg-surface p-1">
          <button
            type="button"
            onClick={() => setAnnualBilling(false)}
            className={cn(
              "h-9 rounded-md px-3.5 text-xs font-bold transition-colors whitespace-nowrap",
              !annualBilling
                ? "bg-surface-3 text-fg"
                : "text-muted hover:text-fg",
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnualBilling(true)}
            className={cn(
              "h-9 rounded-md px-3.5 text-xs font-bold transition-colors whitespace-nowrap",
              annualBilling
                ? "bg-brand text-brand-ink"
                : "text-muted hover:text-fg",
            )}
          >
            Annual (−22%)
          </button>
        </div>
      </header>

      {/* Subscription Tier Cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {SUBSCRIPTION_TIERS.map((tier) => {
          const price = annualBilling ? tier.annualMonthlyBrl : tier.monthlyBrl;
          const isCurrent = activeTier === tier.id;
          return (
            <article
              key={tier.id}
              className={cn(
                "flex flex-col rounded-xl border bg-surface p-5",
                isCurrent ? "border-brand" : "border-border",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-fg">{tier.title}</h2>
                <span className="font-mono text-xs text-brand">
                  {tier.badgeText}
                </span>
              </div>
              <p className="mt-1.5 min-h-10 text-xs leading-relaxed text-muted">
                {tier.subtitle}
              </p>

              <div className="mt-4 border-y border-border py-3">
                <p className="font-mono text-3xl font-extrabold text-fg tabular-nums">
                  {price === 0 ? "$0" : formatUsdCurrency(price)}
                </p>
                <p className="mt-0.5 text-xs text-faint">
                  {price === 0
                    ? "free forever"
                    : annualBilling
                      ? "per month, billed annually"
                      : "per month, billed monthly"}
                </p>
              </div>

              <ul className="mt-4 flex-1 space-y-2.5 text-xs text-muted">
                {tier.highlights.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-brand" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => {
                  setActiveTier(tier.id);
                  toast.success(`${tier.title} plan activated!`);
                }}
                className={cn(
                  "mt-5 h-10 rounded-lg text-xs font-bold transition-opacity whitespace-nowrap",
                  isCurrent
                    ? "bg-surface-3 text-muted"
                    : "bg-brand text-brand-ink hover:opacity-95",
                )}
              >
                {isCurrent ? "Current Plan" : `Select ${tier.title}`}
              </button>
            </article>
          );
        })}
      </div>

      {/* Feature Comparison Matrix */}
      <section className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full min-w-[42rem] text-left text-xs">
          <thead className="border-b border-border bg-surface-2 font-mono text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold text-fg">
                Feature / Sentinel Alert Module
              </th>
              {SUBSCRIPTION_TIERS.map((tier) => (
                <th key={tier.id} className="px-3 py-3 font-semibold text-fg">
                  {tier.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-semibold text-fg">
                Monitored Wall Street Tickers
              </td>
              {SUBSCRIPTION_TIERS.map((tier) => (
                <td
                  key={tier.id}
                  className="px-3 py-3 font-mono font-bold text-brand tabular-nums"
                >
                  {tier.maxInstruments} tickers
                </td>
              ))}
            </tr>
            {SENTINEL_MODULES.map((mod) => (
              <tr key={mod.code}>
                <td className="px-4 py-3">
                  <span className="font-semibold text-fg">{mod.title}</span>
                  <span className="text-faint"> · {mod.category}</span>
                </td>
                {SUBSCRIPTION_TIERS.map((tier) => (
                  <td key={tier.id} className="px-3 py-3">
                    {isTierAuthorized(tier.id as TierCode, mod.requiredTier) ? (
                      <Check
                        className="size-4 text-up"
                        aria-label="Included"
                      />
                    ) : (
                      <Minus
                        className="size-4 text-faint"
                        aria-label="Not included"
                      />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* FAQ Section */}
      <section className="space-y-2.5">
        {FREQUENT_QUESTIONS.map((item) => (
          <details
            key={item.q}
            className="rounded-xl border border-border bg-surface px-4 py-3.5"
          >
            <summary className="cursor-pointer text-sm font-bold text-fg">
              {item.q}
            </summary>
            <p className="mt-2 text-xs leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </section>

      <p className="text-xs text-muted">
        Ready to monitor your US equities? Return to the{" "}
        <Link to="/home" className="font-bold text-brand hover:underline">
          Wall Street Desk
        </Link>
        .
      </p>
    </div>
  );
}
