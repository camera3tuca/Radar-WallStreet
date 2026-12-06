import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT_DIR = process.cwd();
const OUT_DIR = path.join(ROOT_DIR, ".webintoapp-bundle");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const ZIP_OUTPUT_PATH = path.join(PUBLIC_DIR, "radarb3-webintoapp.zip");

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

// Copy official icons and logos into the root of the WebIntoApp bundle
const assetFiles = [
  "icon-512.png",
  "icon-192.png",
  "icon.svg",
  "favicon.svg",
  "sciencebit-logo-white.svg",
  "sciencebit-logo.svg",
  "sciencebit-b3-avatar.jpg",
];

for (const file of assetFiles) {
  const srcPath = path.join(PUBLIC_DIR, file);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(OUT_DIR, file));
  }
}

// 1. manifest.json
const manifestJson = {
  name: "RadarB3 — ScienceBit Computer",
  short_name: "RadarB3",
  description:
    "Monitoramento em Tempo Real da Bolsa de Valores (B3) e Boletins Informativos no WhatsApp por ScienceBit Computer.",
  start_url: "./index.html",
  display: "standalone",
  orientation: "portrait",
  background_color: "#041122",
  theme_color: "#041122",
  icons: [
    {
      src: "./icon-192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "any maskable",
    },
    {
      src: "./icon-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any maskable",
    },
  ],
};
fs.writeFileSync(
  path.join(OUT_DIR, "manifest.json"),
  JSON.stringify(manifestJson, null, 2),
  "utf8",
);

// 2. styles.css (100% self-contained for Android WebView offline & online)
const stylesCss = `
:root {
  --bg: #041122;
  --surface: #071a30;
  --surface-2: #0b233f;
  --surface-3: #102e50;
  --fg: #ffffff;
  --muted: #8da9c4;
  --faint: #577594;
  --border: #122d4f;
  --border-2: #1b3d68;
  --brand: #10b981;
  --brand-ink: #03150e;
  --up: #10b981;
  --down: #ef4444;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

body {
  background-color: var(--bg);
  color: var(--fg);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  line-height: 1.45;
  min-height: 100vh;
  padding-bottom: 84px;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: rgba(4, 17, 34, 0.96);
  border-bottom: 1px solid var(--border);
  backdrop-filter: blur(10px);
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.bull-box {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border-2);
  background: #041122;
  flex-shrink: 0;
}

.bull-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.16);
}

.brand-title {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.brand-title span {
  color: var(--brand);
}

.sb-logo {
  height: 22px;
  width: auto;
  display: block;
  margin-top: 2px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 800;
  padding: 8px 12px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: opacity 0.15s;
  text-decoration: none;
}

.btn-brand {
  background: var(--brand);
  color: var(--brand-ink);
}

.btn-outline {
  background: var(--surface-2);
  color: var(--fg);
  border-color: var(--border-2);
}

.btn-ghost-brand {
  background: rgba(16, 185, 129, 0.15);
  color: var(--brand);
  border-color: rgba(16, 185, 129, 0.4);
}

.container {
  max-width: 920px;
  margin: 0 auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 16px;
}

.badge-live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: var(--brand);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 8px;
}

.dot-live {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--brand);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-top: 14px;
}

@media (min-width: 640px) {
  .metrics-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

.metric-tile {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 10px 12px;
}

.metric-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--muted);
}

.metric-val {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 18px;
  font-weight: 800;
  margin-top: 4px;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}

@media (min-width: 640px) {
  .grid-2 {
    grid-template-columns: repeat(2, 1fr);
  }
}

.asset-card {
  background: var(--surface-2);
  border: 1px solid var(--border-2);
  border-radius: 14px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.asset-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.ticker {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 15px;
  font-weight: 800;
}

.tag {
  display: inline-block;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 5px;
  margin-left: 6px;
}

.tag-up {
  background: rgba(16, 185, 129, 0.16);
  color: var(--up);
}

.tag-down {
  background: rgba(239, 68, 68, 0.16);
  color: var(--down);
}

.price {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 15px;
  font-weight: 800;
  text-align: right;
}

.pct-up {
  color: var(--up);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  font-weight: 700;
}

.pct-down {
  color: var(--down);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  font-weight: 700;
}

.bar-track {
  height: 6px;
  background: var(--surface-3);
  border-radius: 99px;
  overflow: hidden;
}

.bar-fill-up {
  height: 100%;
  background: var(--up);
  border-radius: 99px;
}

.bar-fill-down {
  height: 100%;
  background: var(--down);
  border-radius: 99px;
}

.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 40;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background: rgba(7, 26, 48, 0.97);
  border-top: 1px solid var(--border);
  backdrop-filter: blur(10px);
}

.nav-btn {
  background: none;
  border: none;
  color: var(--muted);
  padding: 10px 4px;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.nav-btn.active {
  color: var(--brand);
  font-weight: 800;
}

.disclaimer-box {
  background: var(--surface-2);
  border: 1px solid var(--border-2);
  border-radius: 12px;
  padding: 12px;
  font-size: 11px;
  color: var(--muted);
  line-height: 1.5;
}

.hidden {
  display: none !important;
}

.input-field {
  width: 100%;
  height: 40px;
  background: var(--surface-2);
  border: 1px solid var(--border-2);
  border-radius: 10px;
  padding: 0 12px;
  color: var(--fg);
  font-size: 13px;
  outline: none;
}

.whatsapp-bubble {
  background: var(--surface-2);
  border: 1px solid var(--border-2);
  border-radius: 12px;
  padding: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  white-space: pre-line;
  color: var(--fg);
}
`;
fs.writeFileSync(path.join(OUT_DIR, "styles.css"), stylesCss.trim(), "utf8");

// 3. app.js (Interactive RadarB3 mobile app + live quote sync + cloud server launcher)
const appJs = `
const CLOUD_SERVER_URL = "https://ais-pre-xzv7u3gguhh3q3g6nbkwmm-45073816214.us-west2.run.app";

const DEFAULT_ASSETS = [
  { ticker: "PETR4", name: "Petrobras PN", category: "AÇÃO B3", price: 41.78, changePct: 0.94, target: 42.50 },
  { ticker: "VALE3", name: "Vale S.A. ON", category: "AÇÃO B3", price: 58.40, changePct: 1.13, target: 66.50 },
  { ticker: "WEGE3", name: "WEG S.A. ON", category: "AÇÃO B3", price: 49.59, changePct: 1.31, target: 58.00 },
  { ticker: "ITUB4", name: "Itaú Unibanco PN", category: "AÇÃO B3", price: 40.81, changePct: 0.39, target: 42.00 },
  { ticker: "BBAS3", name: "Banco do Brasil ON", category: "AÇÃO B3", price: 26.85, changePct: -1.12, target: 30.50 },
  { ticker: "HGLG11", name: "CSHG Logística FII", category: "FII", price: 142.80, changePct: -0.13, target: 165.00 },
  { ticker: "MXRF11", name: "Maxi Renda FII", category: "FII", price: 8.76, changePct: -0.45, target: 10.50 },
  { ticker: "XPML11", name: "XP Malls FII", category: "FII", price: 89.10, changePct: 0.04, target: 116.00 },
  { ticker: "M1RN34", name: "Moderna Inc. BDR", category: "BDR", price: 72.68, changePct: 4.58, target: 80.00 },
  { ticker: "NVDC34", name: "NVIDIA Corp BDR", category: "BDR", price: 16.45, changePct: -7.38, target: 22.00 },
  { ticker: "A1MD34", name: "AMD Unsponsored BDR", category: "BDR", price: 322.85, changePct: -6.50, target: 350.00 },
  { ticker: "ANTH34", name: "Anthropic BDR", category: "BDR", price: 88.50, changePct: 3.36, target: 98.00 }
];

let state = {
  tab: "painel",
  investorName: localStorage.getItem("radarb3_name") || "Wilton de P. Soares Jr",
  email: localStorage.getItem("radarb3_email") || "camera3.tuca@gmail.com",
  whatsapp: localStorage.getItem("radarb3_phone") || "+55 62 94263-2021",
  threshold: Number(localStorage.getItem("radarb3_threshold") || "2.0"),
  assets: JSON.parse(localStorage.getItem("radarb3_assets") || "null") || DEFAULT_ASSETS,
  profiles: JSON.parse(localStorage.getItem("radarb3_profiles") || "{}"),
  lastSync: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
};

function normalizeKey(str) {
  return (str || "").trim().toLowerCase();
}

function normalizeDigits(phone) {
  const d = (phone || "").replace(/\\D/g, "");
  return d.length >= 10 ? d.slice(-10) : d;
}

function saveState() {
  localStorage.setItem("radarb3_name", state.investorName);
  localStorage.setItem("radarb3_email", state.email);
  localStorage.setItem("radarb3_phone", state.whatsapp);
  localStorage.setItem("radarb3_threshold", String(state.threshold));
  localStorage.setItem("radarb3_assets", JSON.stringify(state.assets));

  const phoneKey = normalizeDigits(state.whatsapp);
  const emailKey = normalizeKey(state.email);
  const profileRecord = {
    investorName: state.investorName,
    email: state.email,
    whatsapp: state.whatsapp,
    threshold: state.threshold,
    assets: state.assets
  };
  if (phoneKey) state.profiles["wa:" + phoneKey] = profileRecord;
  if (emailKey) state.profiles["em:" + emailKey] = profileRecord;
  localStorage.setItem("radarb3_profiles", JSON.stringify(state.profiles));
}

function formatBrl(val) {
  return "R$ " + Number(val).toFixed(2).replace(".", ",");
}

function formatPct(val) {
  return (val >= 0 ? "+" : "") + Number(val).toFixed(2).replace(".", ",") + "%";
}

function switchTab(tabName) {
  state.tab = tabName;
  document.querySelectorAll(".tab-view").forEach((el) => el.classList.add("hidden"));
  const activeView = document.getElementById("view-" + tabName);
  if (activeView) activeView.classList.remove("hidden");

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  renderAll();
}

function buildClosingBulletinText() {
  const sorted = [...state.assets].sort((a, b) => b.changePct - a.changePct);
  const lines = sorted.map((a) => {
    const arrow = a.changePct >= 0 ? "▲" : "▼";
    return arrow + " *" + a.ticker + "*: " + formatBrl(a.price) + " (" + formatPct(a.changePct) + ")";
  });
  return [
    "🐂 *RADARB3 · BOLETIM DE ENCERRAMENTO B3*",
    "📅 Sessão: " + new Date().toLocaleDateString("pt-BR") + " · Investidor: " + state.investorName,
    "",
    "🌐 *Termômetro Macro & Índices*",
    "• *IBOV*: 170.284,48 pts (-0,25%)",
    "• *IFIX*: 3.591,30 pts (+0,22%)",
    "• *S&P 500*: 7.297,07 pts (-1,47%)",
    "• *Dólar Comercial*: R$ 5,70 (+2,03%)",
    "",
    "📊 *Desempenho da sua Carteira B3*",
    ...lines,
    "",
    "ℹ️ _RadarB3 · ScienceBit Computer — Informações públicas de mercado (B3/CVM). Não constitui recomendação de investimento._"
  ].join("\\n");
}

function renderAll() {
  const syncEl = document.getElementById("sync-time");
  if (syncEl) syncEl.textContent = state.lastSync;

  const headerNameEl = document.getElementById("investor-header-name");
  if (headerNameEl) headerNameEl.textContent = state.investorName;

  const activeProfileSummary = document.getElementById("active-profile-summary");
  if (activeProfileSummary) {
    activeProfileSummary.textContent = state.investorName + " · " + state.whatsapp + " (" + state.email + ") · " + state.assets.length + " ativos seguidos";
  }

  const nameInput = document.getElementById("reg-name-input");
  if (nameInput && document.activeElement !== nameInput) nameInput.value = state.investorName;
  const phoneInput = document.getElementById("reg-phone-input");
  if (phoneInput && document.activeElement !== phoneInput) phoneInput.value = state.whatsapp;
  const emailInput = document.getElementById("reg-email-input");
  if (emailInput && document.activeElement !== emailInput) emailInput.value = state.email;

  const countEl = document.getElementById("metric-count");
  if (countEl) countEl.textContent = state.assets.length + " ativos";

  const threshEl = document.getElementById("metric-threshold");
  if (threshEl) threshEl.textContent = "±" + state.threshold.toFixed(1).replace(".", ",") + "%";

  // Render Radar Movements on Painel B3
  const radarGrid = document.getElementById("radar-movements-grid");
  if (radarGrid) {
    const movers = [...state.assets].sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).slice(0, 6);
    radarGrid.innerHTML = movers.map((item) => {
      const isUp = item.changePct >= 0;
      const width = Math.min(100, Math.max(16, Math.round(Math.abs(item.changePct) * 14)));
      return \`
        <div class="asset-card">
          <div class="asset-top">
            <div>
              <span class="ticker">\${item.ticker}</span>
              <span class="tag \${isUp ? 'tag-up' : 'tag-down'}">\${isUp ? 'AVANÇO B3' : 'RECUO B3'}</span>
              <div style="font-size:11px;color:var(--muted);margin-top:2px;">\${item.name}</div>
            </div>
            <div>
              <div class="price">\${formatBrl(item.price)}</div>
              <div class="\${isUp ? 'pct-up' : 'pct-down'}" style="text-align:right;">\${formatPct(item.changePct)}</div>
            </div>
          </div>
          <div class="bar-track">
            <div class="\${isUp ? 'bar-fill-up' : 'bar-fill-down'}" style="width:\${width}%"></div>
          </div>
        </div>
      \`;
    }).join("");
  }

  // Render Portfolio List on Minha Carteira
  const carteiraGrid = document.getElementById("carteira-grid");
  if (carteiraGrid) {
    carteiraGrid.innerHTML = state.assets.map((item) => {
      const isUp = item.changePct >= 0;
      return \`
        <div class="asset-card">
          <div class="asset-top">
            <div>
              <span class="ticker">\${item.ticker}</span>
              <span class="tag tag-up">\${item.category}</span>
              <div style="font-size:11px;color:var(--muted);margin-top:2px;">\${item.name}</div>
            </div>
            <div>
              <div class="price">\${formatBrl(item.price)}</div>
              <div class="\${isUp ? 'pct-up' : 'pct-down'}" style="text-align:right;">\${formatPct(item.changePct)}</div>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding-top:8px;margin-top:4px;font-size:11px;color:var(--muted);">
            <span>Teto: <strong style="color:var(--fg);">\${formatBrl(item.target || item.price * 1.08)}</strong></span>
            <button class="btn btn-outline" style="padding:4px 10px;font-size:11px;" onclick="removeTicker('\${item.ticker}')">Excluir</button>
          </div>
        </div>
      \`;
    }).join("");
  }

  // Render WhatsApp Bulletin Preview
  const bulletinBox = document.getElementById("whatsapp-bulletin-preview");
  if (bulletinBox) {
    bulletinBox.textContent = buildClosingBulletinText();
  }
}

window.saveUserProfileForm = function(e) {
  e.preventDefault();
  const nameVal = (document.getElementById("reg-name-input").value || "").trim();
  const phoneVal = (document.getElementById("reg-phone-input").value || "").trim();
  const emailVal = (document.getElementById("reg-email-input").value || "").trim();
  if (!nameVal || !phoneVal) return;

  const oldPhoneKey = normalizeDigits(state.whatsapp);
  const newPhoneKey = normalizeDigits(phoneVal);

  state.investorName = nameVal;
  state.whatsapp = phoneVal.startsWith("+") ? phoneVal : "+55 " + phoneVal;
  state.email = emailVal || (newPhoneKey + "@radarb3.user");

  // If registering a brand-new user with a different phone who isn't saved yet, keep their chosen assets
  if (oldPhoneKey !== newPhoneKey && state.profiles["wa:" + newPhoneKey]) {
    state.assets = state.profiles["wa:" + newPhoneKey].assets || state.assets;
  }

  saveState();
  renderAll();
  const statusEl = document.getElementById("profile-status-msg");
  if (statusEl) {
    statusEl.textContent = "✓ Cadastro e " + state.assets.length + " ativos salvos para " + state.investorName + "!";
  }
};

window.identifyUserProfileForm = function(e) {
  e.preventDefault();
  const query = (document.getElementById("identify-query-input").value || "").trim();
  if (!query) return;
  const isEmail = query.includes("@");
  const key = isEmail ? "em:" + normalizeKey(query) : "wa:" + normalizeDigits(query);
  const found = state.profiles[key];
  const statusEl = document.getElementById("profile-status-msg");

  if (found) {
    state.investorName = found.investorName;
    state.email = found.email;
    state.whatsapp = found.whatsapp;
    state.threshold = found.threshold || 2.0;
    state.assets = found.assets || DEFAULT_ASSETS;
    saveState();
    renderAll();
    if (statusEl) {
      statusEl.textContent = "✓ Bem-vindo(a), " + state.investorName + "! Seus " + state.assets.length + " ativos foram carregados.";
    }
  } else {
    // Open cloud server to query PostgreSQL directly if not cached locally
    window.location.href = CLOUD_SERVER_URL + "/configuracao";
  }
};

window.removeTicker = function(ticker) {
  state.assets = state.assets.filter((a) => a.ticker !== ticker);
  saveState();
  renderAll();
};

window.addNewTicker = function(e) {
  e.preventDefault();
  const input = document.getElementById("new-ticker-input");
  const sym = (input.value || "").trim().toUpperCase();
  if (!sym) return;
  if (!state.assets.some((a) => a.ticker === sym)) {
    state.assets.unshift({
      ticker: sym,
      name: sym + " · Ativo B3",
      category: sym.endsWith("11") ? "FII" : sym.endsWith("34") ? "BDR" : "AÇÃO B3",
      price: 35.40,
      changePct: 1.15,
      target: 39.00
    });
    saveState();
    renderAll();
  }
  input.value = "";
};

window.syncLiveQuotes = async function() {
  const btn = document.getElementById("btn-sync");
  if (btn) btn.textContent = "Sincronizando B3…";
  try {
    for (const asset of state.assets.slice(0, 6)) {
      const url = "https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(asset.ticker + ".SA") + "?range=5d&interval=1d";
      const res = await fetch(url).catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        const meta = data?.chart?.result?.[0]?.meta;
        if (meta?.regularMarketPrice) {
          asset.price = Number(meta.regularMarketPrice);
          if (meta.chartPreviousClose) {
            asset.changePct = ((asset.price - meta.chartPreviousClose) / meta.chartPreviousClose) * 100;
          }
        }
      }
    }
  } catch {
    // Keep cached quotes if offline inside WebView
  }
  state.lastSync = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  saveState();
  renderAll();
  if (btn) btn.textContent = "Sincronizar B3";
};

window.openCloudServer = function() {
  window.location.href = CLOUD_SERVER_URL + "/home";
};

document.addEventListener("DOMContentLoaded", () => {
  saveState();
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
  renderAll();
});
`;
fs.writeFileSync(path.join(OUT_DIR, "app.js"), appJs.trim(), "utf8");

// 4. index.html (Root entry point required by WebIntoApp)
const indexHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="theme-color" content="#041122" />
  <title>RadarB3 — ScienceBit Computer</title>
  <link rel="manifest" href="./manifest.json" />
  <link rel="icon" type="image/png" href="./icon-192.png" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <!-- Cabeçalho RadarB3 · ScienceBit Computer -->
  <header class="topbar">
    <div class="brand-row">
      <div class="bull-box">
        <img src="./icon-512.png" alt="RadarB3" />
      </div>
      <div>
        <div class="brand-title">Radar<span>B3</span></div>
        <img src="./sciencebit-logo-white.svg" alt="ScienceBit Computer" class="sb-logo" />
      </div>
    </div>
    <div style="display:flex;gap:8px;">
      <button id="btn-sync" type="button" class="btn btn-ghost-brand" onclick="syncLiveQuotes()">Sincronizar B3</button>
      <button type="button" class="btn btn-brand" onclick="openCloudServer()">Modo Nuvem</button>
    </div>
  </header>

  <main class="container">
    <!-- ABA 1: PAINEL B3 -->
    <section id="view-painel" class="tab-view" style="display:flex;flex-direction:column;gap:16px;">
      <div class="card">
        <div class="badge-live">
          <span class="dot-live"></span>
          <span>PREGÃO B3 · SINCRONIZADO ÀS <strong id="sync-time">Ao vivo</strong></span>
        </div>
        <h1 style="font-size:20px;font-weight:800;margin-top:10px;">
          Painel de Monitoramento · <span id="investor-header-name">Wilton de P. Soares Jr</span>
        </h1>
        <div class="metrics-grid">
          <div class="metric-tile">
            <div class="metric-label">Papéis na Carteira</div>
            <div id="metric-count" class="metric-val">12 ativos</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Gatilho Intradia</div>
            <div id="metric-threshold" class="metric-val" style="color:var(--brand);">±2,0%</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">IBOVESPA (B3)</div>
            <div class="metric-val">170.284 pts</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Licença ScienceBit</div>
            <div class="metric-val" style="color:var(--brand);font-size:15px;">Desk Institucional</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <h2 style="font-size:16px;font-weight:800;">Radar de Movimentações no Pregão B3</h2>
            <p style="font-size:12px;color:var(--muted);">Oscilações de maior amplitude na sua carteira monitorada</p>
          </div>
        </div>
        <div id="radar-movements-grid" class="grid-2"></div>
      </div>

      <div class="card">
        <h2 style="font-size:16px;font-weight:800;margin-bottom:8px;">Boletim de Encerramento B3 · WhatsApp</h2>
        <div id="whatsapp-bulletin-preview" class="whatsapp-bubble"></div>
      </div>
    </section>

    <!-- ABA 2: MINHA CARTEIRA -->
    <section id="view-carteira" class="tab-view hidden" style="display:flex;flex-direction:column;gap:16px;">
      <div class="card">
        <h2 style="font-size:18px;font-weight:800;">Minha Carteira Monitorada B3</h2>
        <p style="font-size:12px;color:var(--muted);margin-top:2px;">Adicione ou remova ações, FIIs e BDRs acompanhados pelo RadarB3</p>
        <form onsubmit="addNewTicker(event)" style="display:flex;gap:8px;margin-top:12px;">
          <input id="new-ticker-input" class="input-field" placeholder="Código do ativo B3 (ex.: PETR4, BBDC4, KNRI11...)" />
          <button type="submit" class="btn btn-brand">Incluir Ativo</button>
        </form>
      </div>
      <div id="carteira-grid" class="grid-2"></div>
    </section>

    <!-- ABA 3: GUIA RADARB3 -->
    <section id="view-guia" class="tab-view hidden" style="display:flex;flex-direction:column;gap:16px;">
      <div class="card">
        <h2 style="font-size:18px;font-weight:800;">Arquitetura Operacional · RadarB3</h2>
        <p style="font-size:13px;color:var(--muted);margin-top:6px;">
          Desenvolvido pela <strong>ScienceBit Computer</strong>, o <strong>RadarB3</strong> monitora cotações da B3, proventos (Dividendos/JCP) e títulos do Tesouro Direto, transmitindo boletins informativos estruturados para o seu WhatsApp.
        </p>
        <div class="grid-2" style="margin-top:14px;">
          <div class="asset-card">
            <strong style="color:var(--brand);font-size:12px;">01 · Coleta B3 &amp; CVM</strong>
            <p style="font-size:12px;color:var(--muted);">Sincronização contínua de preços intradia, índices e eventos corporativos.</p>
          </div>
          <div class="asset-card">
            <strong style="color:var(--brand);font-size:12px;">02 · Banco PostgreSQL &amp; WhatsApp</strong>
            <p style="font-size:12px;color:var(--muted);">Cada investidor cadastra seus dados e ativos seguidos, recuperando sua carteira ao se identificar.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ABA 4: ALERTAS & CONTA -->
    <section id="view-conta" class="tab-view hidden" style="display:flex;flex-direction:column;gap:16px;">
      <div class="card">
        <h2 style="font-size:18px;font-weight:800;">Cadastro &amp; Identificação do Investidor</h2>
        <p id="active-profile-summary" style="font-size:12px;color:var(--brand);margin-top:4px;font-weight:700;"></p>
        <p id="profile-status-msg" style="font-size:12px;color:var(--up);margin-top:4px;font-weight:700;"></p>

        <form onsubmit="identifyUserProfileForm(event)" style="display:flex;gap:8px;margin-top:12px;">
          <input id="identify-query-input" class="input-field" placeholder="Já tem cadastro? Digite seu WhatsApp ou E-mail..." />
          <button type="submit" class="btn btn-outline">Carregar Meus Dados</button>
        </form>

        <form onsubmit="saveUserProfileForm(event)" style="display:flex;flex-direction:column;gap:8px;margin-top:14px;border-top:1px solid var(--border);padding-top:12px;">
          <strong style="font-size:12px;">Novo Cadastro / Atualizar Dados e Ativos Seguidos</strong>
          <input id="reg-name-input" class="input-field" placeholder="Seu Nome Completo" />
          <input id="reg-phone-input" class="input-field" placeholder="Seu WhatsApp com DDD (ex.: 62 94263-2021)" />
          <input id="reg-email-input" class="input-field" placeholder="Seu E-mail" />
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
            <button type="submit" class="btn btn-brand">Salvar Cadastro e Ativos</button>
            <button type="button" class="btn btn-outline" onclick="openCloudServer()">
              Sincronizar com Banco Cloud SQL PostgreSQL
            </button>
          </div>
        </form>
      </div>
    </section>

    <!-- Rodapé de Direitos Autorais e Aviso Legal -->
    <footer class="disclaimer-box">
      <strong style="color:var(--fg);">Aviso importante — Informações de mercado (não constitui recomendação de investimento):</strong>
      O <strong>RadarB3</strong> é uma ferramenta tecnológica de caráter estritamente informativo e educacional que consolida cotações, variações e dados públicos de mercado (B3, CVM e Tesouro Direto). Nenhuma informação ou alerta exibido na plataforma ou enviado via WhatsApp constitui recomendação de compra, venda ou manutenção de ativos financeiros.
      <div style="margin-top:8px;color:var(--faint);font-size:11px;">
        © 2026 <strong>RadarB3 · ScienceBit Computer</strong>. Todos os direitos reservados.
      </div>
    </footer>
  </main>

  <!-- Navegação Inferior Mobile -->
  <nav class="bottom-nav" aria-label="Navegação RadarB3">
    <button type="button" class="nav-btn active" data-tab="painel">
      <span>📊</span>
      <span>Painel B3</span>
    </button>
    <button type="button" class="nav-btn" data-tab="carteira">
      <span>📈</span>
      <span>Minha Carteira</span>
    </button>
    <button type="button" class="nav-btn" data-tab="guia">
      <span>🐂</span>
      <span>Guia RadarB3</span>
    </button>
    <button type="button" class="nav-btn" data-tab="conta">
      <span>⚙️</span>
      <span>Alertas &amp; Conta</span>
    </button>
  </nav>

  <script src="./app.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(OUT_DIR, "index.html"), indexHtml.trim(), "utf8");

// 5. LEIAME-WEBINTOAPP.txt
const readmeTxt = `======================================================================
PACOTE OFICIAL WEBINTOAPP — RADARB3 · SCIENCEBIT COMPUTER
======================================================================

Este arquivo ZIP (radarb3-webintoapp.zip) está pronto para ser enviado
diretamente no painel do WebIntoApp (https://www.webintoapp.com).

PASSO A PASSO NO WEBINTOAPP:
1. Acesse https://www.webintoapp.com/app-maker
2. Escolha a opção "HTML / ZIP File" (ou "Online URL" usando a URL abaixo):
   - Se usar "HTML / ZIP File": envie este arquivo radarb3-webintoapp.zip
     (o arquivo index.html já está na raiz do ZIP).
   - Se usar "Online URL" (Recomendado para banco PostgreSQL e Z-API em tempo real):
     cole a URL: https://ais-pre-xzv7u3gguhh3q3g6nbkwmm-45073816214.us-west2.run.app/home
3. Preencha os dados do aplicativo:
   - App Name: RadarB3
   - Company / Developer: ScienceBit Computer
   - Package Name: br.com.sciencebit.radarb3
   - Version: 1.0.0
   - Theme / Toolbar Color: #041122
4. Ícone do Aplicativo (App Icon):
   - Utilize o arquivo icon-512.png incluído dentro deste ZIP.

© 2026 RadarB3 · ScienceBit Computer. Todos os direitos reservados.
`;
fs.writeFileSync(
  path.join(OUT_DIR, "LEIAME-WEBINTOAPP.txt"),
  readmeTxt.trim(),
  "utf8",
);

// Create the ZIP archive using Python's built-in zipfile module so index.html is at the root of the ZIP
const pythonScript = `
import os, zipfile

out_dir = ${JSON.stringify(OUT_DIR)}
zip_path = ${JSON.stringify(ZIP_OUTPUT_PATH)}

with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk(out_dir):
        for file in sorted(files):
            full_path = os.path.join(root, file)
            rel_path = os.path.relpath(full_path, out_dir)
            zf.write(full_path, rel_path)

print("Created ZIP:", zip_path, "Size:", os.path.getsize(zip_path))
`;

execFileSync("python3", ["-c", pythonScript], { stdio: "inherit" });
fs.rmSync(OUT_DIR, { recursive: true, force: true });
