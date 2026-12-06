import { useEffect, useState, useSyncExternalStore } from "react";
import {
  computeB3MarketSessionStatus,
  getMarketRevision,
  getMarketStatus,
  subscribeMarket,
} from "@/lib/market";

export function MarketNote() {
  useSyncExternalStore(subscribeMarket, getMarketRevision, getMarketRevision);
  const status = getMarketStatus();
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState(() => computeB3MarketSessionStatus());

  useEffect(() => {
    setMounted(true);
    setSession(computeB3MarketSessionStatus());
    const timer = window.setInterval(() => {
      setSession(computeB3MarketSessionStatus());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const feedText =
    !mounted || status.state === "idle"
      ? "Base Quantitativa B3 Calibrada"
      : status.state === "loading"
        ? "Sincronizando cotações B3 / Yahoo Finance…"
        : status.state === "error"
          ? "Modo Resiliente ScienceBit (base calibrada B3)"
          : status.asOf
            ? `Último lote ${new Date(status.asOf).toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "America/Sao_Paulo",
              })} BRT`
            : "Base Quantitativa B3 Calibrada";

  return (
    <p
      suppressHydrationWarning
      className="flex flex-wrap items-center gap-1.5 text-xs text-muted font-mono tabular-nums"
    >
      <span suppressHydrationWarning className="font-semibold text-fg">
        {mounted ? session.label : "Pregão B3"}
      </span>
      <span aria-hidden="true">·</span>
      <span suppressHydrationWarning>
        {mounted ? session.detail : "Horário Oficial de Brasília"}
      </span>
      {mounted ? (
        <>
          <span aria-hidden="true">·</span>
          <span suppressHydrationWarning className="text-brand">
            {session.brasilaTime} BRT
          </span>
        </>
      ) : null}
      <span aria-hidden="true">·</span>
      <span suppressHydrationWarning className="text-faint">
        {feedText}
      </span>
    </p>
  );
}
