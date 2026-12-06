import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/pages/legal-page";

export const Route = createFileRoute("/_app/politica")({
  component: Politica,
});

function Politica() {
  return (
    <LegalPage
      title="Privacy Policy — Radar Wall Street (ScienceBit Computer)"
      paragraphs={[
        "Your portfolio parameters, average cost basis, custom ceiling and floor price triggers, and alert preferences are stored securely in your browser session and synchronized with your isolated Radar Wall Street PostgreSQL profile.",
        "When you trigger a live WhatsApp dispatch or automated closing ledger, messages are transmitted directly through your configured WhatsApp gateway without third-party advertising tracking.",
        "You can unlink your WhatsApp number, revoke Web Push permissions, or reset your portfolio workspace to default settings at any time from the Alerts & Push Config page.",
      ]}
    />
  );
}
