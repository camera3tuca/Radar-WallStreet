import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/pages/legal-page";

export const Route = createFileRoute("/_app/termos")({
  component: Termos,
});

function Termos() {
  return (
    <LegalPage
      title="Terms of Service — Radar Wall Street (ScienceBit Computer)"
      paragraphs={[
        "Radar Wall Street is a financial technology and quantitative monitoring platform developed by ScienceBit Computer for real-time tracking of NYSE & NASDAQ equities, ETFs, REITs, ADRs, digital assets, and US Treasury yields.",
        "All automated technical diagnostics (RSI-14, Stochastic, Fibonacci 61.8% Golden Zone, Alexander Elder Triple Screen, Minervini SEPA / Weinstein Stage 2, and Benjamin Graham intrinsic valuation), Web Push notifications, and WhatsApp dispatches are strictly informational and educational, and do not constitute personalized investment advice or a solicitation to buy or sell securities.",
        "Users retain full control over their watched US tickers, custom price-target triggers, and WhatsApp notification preferences.",
      ]}
    />
  );
}
