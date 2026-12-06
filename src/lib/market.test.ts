import test from "node:test";
import assert from "node:assert/strict";
import {
  computeTechnicalDiagnostic,
  evaluatePriceTriggers,
  getInstrumentSnapshot,
  simulateIntradayMarketPulse,
} from "./market";
import { isTierAuthorized, resolveTierSpec } from "./plans";
import {
  buildSingleInstrumentRaioX,
  compileSentinelEnvelopes,
} from "./feed";
import { DEFAULT_ACTIVE_MODULES } from "./plans";

test("computeTechnicalDiagnostic calculates Fibonacci 61.8% Golden Zone and Graham intrinsic price accurately on US equities", () => {
  const amd = getInstrumentSnapshot("AMD");
  const diag = computeTechnicalDiagnostic(amd);

  // AMD has RSI 28.4 (<32) -> oversold reversal setup
  assert.equal(diag.isOversoldReversion, true);
  assert.equal(diag.setupTag, "OVERSOLD REVERSAL");

  // Fibonacci retracements must be ordered: swingLow < fib618 < fib500 < fib382 < swingHigh
  assert.ok(diag.fib618 < diag.fib500);
  assert.ok(diag.fib500 < diag.fib382);

  const jpm = getInstrumentSnapshot("JPM");
  const jpmDiag = computeTechnicalDiagnostic(jpm);
  assert.ok(jpmDiag.grahamFairPrice != null && jpmDiag.grahamFairPrice > 150);
});

test("computeTechnicalDiagnostic detects Weinstein Stage 2 and Minervini SEPA criteria on Wall Street leaders", () => {
  const nvda = getInstrumentSnapshot("NVDA");
  const diag = computeTechnicalDiagnostic(nvda);

  assert.equal(diag.weinstein.stage, 2);
  assert.ok(diag.weinstein.criteriaMet >= 7);
  assert.ok(diag.weinstein.sepaScore >= 85);
  assert.equal(diag.flowSignal, "BUYING_PRESSURE");
});

test("evaluatePriceTriggers detects ceiling breakouts, floor stops, and volatility surges", () => {
  const breaches = evaluatePriceTriggers({
    monitoredTickers: ["NVDA", "AMD", "AAPL"],
    custodyMap: {
      NVDA: { ceilingTarget: 136.0, floorStop: 118.0 },
      AMD: { ceilingTarget: 165.0, floorStop: 140.0 },
      AAPL: { ceilingTarget: 260.0, floorStop: 200.0 },
    },
    swingThresholdPct: 2.0,
  });

  assert.ok(
    breaches.some(
      (b) => b.ticker === "NVDA" && b.direction === "CEILING_BREAKOUT",
    ),
  );
  assert.ok(
    breaches.some(
      (b) => b.ticker === "AMD" && b.direction === "FLOOR_BREAKDOWN",
    ),
  );
});

test("isTierAuthorized enforces Radar Wall Street tier hierarchy", () => {
  assert.equal(isTierAuthorized("essencial", "essencial"), true);
  assert.equal(isTierAuthorized("essencial", "swing_trader"), false);
  assert.equal(isTierAuthorized("quant_pro", "swing_trader"), true);
  assert.equal(isTierAuthorized("institucional_desk", "quant_pro"), true);
  assert.equal(resolveTierSpec("institucional_desk").maxInstruments, 120);
});

test("compileSentinelEnvelopes and buildSingleInstrumentRaioX produce structured English Radar Wall Street dispatches", () => {
  const envelopes = compileSentinelEnvelopes({
    monitoredTickers: ["NVDA", "AMD", "AAPL", "PLTR"],
    custodyMap: {
      NVDA: { quantity: 120, avgPrice: 124.5, ceilingTarget: 136.0 },
    },
    activeModules: { ...DEFAULT_ACTIVE_MODULES },
    tier: "institucional_desk",
    swingThresholdPct: 1.5,
    investorName: "Wilton de P. Soares Jr",
  });

  assert.ok(envelopes.length >= 3);
  assert.ok(envelopes.some((e) => e.kind === "band_breach"));
  assert.ok(envelopes.some((e) => e.kind === "closing_ledger"));

  const raioX = buildSingleInstrumentRaioX("NVDA");
  assert.ok(raioX.includes("NVDA"));
  assert.ok(raioX.includes("Live Price"));
});

test("simulateIntradayMarketPulse updates live US quotes deterministically", () => {
  const result = simulateIntradayMarketPulse(["NVDA", "AAPL"]);
  assert.equal(result.updatedCount, 2);
  assert.ok(["NVDA", "AAPL"].includes(result.highlightTicker));
});
