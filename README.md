# 🐂 RadarB3 · ScienceBit Computer

<p align="center">
  <img src="./public/icon-192.png" alt="RadarB3 — ScienceBit Computer" width="110" />
</p>

<p align="center">
  <strong>Plataforma de Monitoramento em Tempo Real da Bolsa de Valores (B3), Proventos, Tesouro Direto e Boletins Informativos via WhatsApp</strong><br />
  Desenvolvido por <strong>ScienceBit Computer</strong> · Paleta Esmeralda (<code>#10B981</code>) &amp; Midnight Navy (<code>#041122</code>)
</p>

---

## 📋 Sumário

1. [Visão Geral do Projeto](#-1-visão-geral-do-projeto)
2. [Principais Funcionalidades](#-2-principais-funcionalidades)
3. [Arquitetura e Tecnologias](#-3-arquitetura-e-tecnologias)
4. [ Organização de Pastas e Arquivos](#-4-organização-de-pastas-e-arquivos)
5. [Configuração das Variáveis de Ambiente (`.env`)](#-5-configuração-das-variáveis-de-ambiente-env)
6. [Como Executar Localmente e Compilar](#-6-como-executar-localmente-e-compilar)
7. [Integração WhatsApp (Z-API Omni & Webhook)](#-7-integração-whatsapp-z-api-omni--webhook)
8. [Geração do Pacote Mobile para WebIntoApp (APK / iOS)](#-8-geração-do-pacote-mobile-para-webintoapp-apk--ios)
9. [Como Enviar este Projeto para o GitHub](#-9-como-enviar-este-projeto-para-o-github)
10. [Aviso Legal (Informações de Mercado) & Direitos Autorais](#-10-aviso-legal-informações-de-mercado--direitos-autorais)

---

## 🚀 1. Visão Geral do Projeto

O **RadarB3** é uma plataforma web e mobile desenvolvida pela **ScienceBit Computer** para acompanhamento ao vivo do pregão da **B3 (Brasil, Bolsa, Balcão)**, consolidando cotações de **Ações**, **Fundos Imobiliários (FIIs)**, **BDRs**, **ETFs**, **Índices Macroeconômicos** (`IBOV`, `IFIX`, `S&P 500`), **Câmbio** (`Dólar Comercial USD/BRL`), **Bitcoin** e **Taxas do Tesouro Direto** (`Prefixado` e `IPCA+`).

O sistema monitora automaticamente a carteira personalizada do investidor armazenada em banco de dados **PostgreSQL (Cloud SQL)** e realiza disparos estruturados em tempo real diretamente para o **WhatsApp** via **Z-API Omni**.

---

## ✨ 2. Principais Funcionalidades

- **Painel B3 em Tempo Real (`/home`)**:
  - Sincronização ao vivo de cotações via Yahoo Finance B3 (`.SA`) a cada 45 segundos durante o pregão.
  - **Faixa Operacional de 4 Indicadores**: Papéis na Carteira, Sensibilidade Intradia calibrada (`±1,0%` a `±5,0%`), Destaques em Alta/Recuo e Status da Licença.
  - **Radar de Movimentações no Pregão B3**: Cards em 2 colunas com barras horizontais de amplitude intradia e acionamento instantâneo da **Ficha Técnica / Raio-X** do ativo.
  - **Termômetro da Carteira no Pregão**: Balanço visual entre **▲ Ponta Compradora** (papéis em alta) e **▼ Pressão Vendedora** (papéis em baixa).
  - **Gráfico Híbrido Proprietário (`BenchmarkCandlestickCurveChart`)**: Combina barras de amplitude diária estilo candlestick com a curva de tendência dos últimos 30 pregões para `IBOV`, `IFIX`, `Dólar`, `S&P 500` e `Bitcoin`.
  - **Agenda de Proventos & Curva do Tesouro Direto**: Calendário de Dividendos, JCP e Rendimentos de FIIs (com `Data-com` e `Data de Liquidação`) ao lado das taxas anuais dos títulos públicos federais.
- **Minha Carteira Monitorada (`/ativos`)**:
  - Grade de ativos em 2 colunas com **Mini-Gráfico de Barras Candlestick** das últimas 12 sessões.
  - Ordenação dinâmica por *Ordem da Carteira*, *▲ Maiores Ganhos*, *▼ Maiores Recuos* e *Código A-Z*, além de filtros por classe (`Ações`, `FIIs`, `BDRs`, `ETFs`, `Cripto`).
  - Calibragem individual de **Gatilhos de Preço-Alvo (Teto e Piso)** para cada papel da carteira.
- **Guia Operacional RadarB3 (`/como-funciona`)**:
  - Explicação detalhada da arquitetura em 4 etapas (Coleta B3/CVM, Cadastro PostgreSQL, Parametrização de Gatilhos e Transmissão Z-API Omni) e simulador interativo de mensagens WhatsApp.
- **Alertas WhatsApp & Conta (`/configuracao`)**:
  - Controle individual de 8 módulos de transmissão no WhatsApp (Oscilação Intradia, Boletim de Encerramento B3, Proventos, Fatos Relevantes CVM, Varredura Horária 10h–17h, Curva do Tesouro, Preço-Alvo e Balanço Semanal).
  - Botão de disparo imediato do **Boletim de Encerramento B3** para validação ao vivo no celular.
  - **Painel Restrito do Proprietário (`camera3.tuca@gmail.com`)**: Exportação binária (`Blob application/zip`) do pacote oficial `radarb3-webintoapp.zip` invisível para outros usuários.

---

## 🛠️ 3. Arquitetura e Tecnologias

| Camada | Tecnologia Utilizada |
| :--- | :--- |
| **Frontend & SSR** | React 19, TypeScript 5.7, TanStack Start & TanStack Router |
| **Estilização & UI** | Tailwind CSS v4 (Paleta `#041122` Midnight Navy + `#10B981` Esmeralda + `#FFFFFF`), Lucide Icons |
| **Estado & Cache** | Zustand 5 (com hidratação sincronizada com PostgreSQL) |
| **Banco de Dados** | PostgreSQL (Google Cloud SQL em produção / PGLite em desenvolvimento local) + Drizzle ORM |
| **Autenticação** | Firebase Authentication (Google Sign-In) + Firebase Admin SDK |
| **Gateway WhatsApp** | Z-API Omni (`zapi.omni.z-api.io` / `api.z-api.io`) + Webhook Bidirecional |
| **Testes Automatizados** | Node.js Test Runner (`node:test`) para diagnóstico técnico, Fibonacci, Graham e envelopes WhatsApp |

---

## 📂 4. Organização de Pastas e Arquivos

```text
radarb3-sciencebit/
├── .env.example                     # Modelo das variáveis de ambiente (sem segredos)
├── .gitignore                       # Exclusão de node_modules, builds e arquivos temporários
├── README.md                        # Documentação completa do projeto
├── metadata.json                    # Metadados da aplicação
├── package.json                     # Dependências e scripts npm
├── tsconfig.json                    # Configuração do compilador TypeScript
├── vite.config.ts                   # Configuração Vite + TanStack Start + Webhook WhatsApp
├── migrations/
│   └── 0001_initial.sql             # Migração SQL das tabelas de usuários e carteiras B3
├── public/
│   ├── favicon.svg                  # Favicon vetorial RadarB3 (Touro + Candlesticks)
│   ├── icon.svg                     # Ícone vetorial oficial RadarB3 · ScienceBit
│   ├── icon-192.png                 # Ícone PNG 192x192 (PWA / Android)
│   ├── icon-512.png                 # Ícone PNG 512x512 (Loja / WebIntoApp)
│   ├── sciencebit-logo.svg          # Logo oficial ScienceBit Computer (Esmeralda #10B981)
│   ├── sciencebit-logo-white.svg    # Logo oficial ScienceBit Computer para fundo escuro
│   └── radarb3-webintoapp.zip       # Pacote ZIP pronto para publicação no WebIntoApp
├── scripts/
│   ├── build-webintoapp-zip.mjs     # Gerador automatizado do pacote ZIP para WebIntoApp
│   └── migrate.mjs                  # Executor de migrações SQL no banco PostgreSQL
└── src/
    ├── styles.css                   # Tokens visuais e tema Midnight Emerald (#041122 / #10B981)
    ├── router.tsx                   # Configuração central de rotas TanStack Router
    ├── components/
    │   ├── bits.tsx                 # Componentes visuais reutilizáveis e modais
    │   ├── logo.tsx                 # Componente <Logo /> e <ScienceBitLogo /> na paleta do app
    │   ├── phone.tsx                # Simulador interativo de conversas e boletins no WhatsApp
    │   ├── shell.tsx                # Layout principal, barra lateral, modal de cadastro e rodapé legal
    │   └── pages/
    │       ├── home-page.tsx        # Painel B3 ao vivo, termômetro e gráfico híbrido candlestick
    │       ├── ativos-page.tsx      # Minha Carteira monitorada com mini-candlesticks e preço-alvo
    │       ├── steps-page.tsx       # Guia Operacional RadarB3
    │       ├── config-page.tsx      # Alertas WhatsApp, Conta e área restrita do proprietário
    │       ├── planos-page.tsx      # Planos e capacidade de ativos monitorados
    │       ├── termos-page.tsx      # Termos de Uso e isenção de recomendação CVM
    │       └── politica-page.tsx    # Política de Privacidade e LGPD
    ├── db/
    │   ├── schema.ts                # Esquema Drizzle ORM (PostgreSQL)
    │   └── users.ts                 # Consultas e persistência de perfil e carteira de ativos
    └── lib/
        ├── market.ts                # Universo de ativos B3, cálculos técnicos (Fibonacci/Graham) e índices
        ├── market.test.ts           # Suíte de testes unitários da lógica quantitativa e mensagens
        ├── quotes.ts                # Coleta ao vivo Yahoo Finance B3 (.SA) com cache e fallback
        ├── feed.ts                  # Compilador de boletins de encerramento e alertas WhatsApp
        ├── whatsapp.ts              # Cliente servidor Z-API Omni para envio real no WhatsApp
        ├── webintoapp-export.ts     # Exportação binária segura (Blob) do pacote ZIP do WebIntoApp
        ├── portfolio-api.ts         # Funções servidoras (RPC) de leitura/gravação no PostgreSQL
        ├── store.ts                 # Estado global Zustand sincronizado com o banco de dados
        ├── plans.ts                 # Especificação de módulos e planos do RadarB3
        └── format.ts                # Formatação monetária (BRL/USD/Pontos) e percentuais
```

---

## 🔐 5. Configuração das Variáveis de Ambiente (`.env`)

Crie um arquivo `.env` na raiz do projeto (baseado no `.env.example`) e preencha apenas as credenciais utilizadas pelo gateway **Z-API Omni** e (opcionalmente) a string de conexão do **PostgreSQL**:

```dotenv
# Gateway WhatsApp (Z-API Omni)
ZAPI_INSTANCE_ID=seu_instance_id_aqui
ZAPI_TOKEN=seu_token_aqui
ZAPI_CLIENT_TOKEN=seu_client_token_aqui

# Banco de Dados PostgreSQL (Opcional localmente — usa PGLite automaticamente se omitido)
DATABASE_URL=postgresql://usuario:senha@host:5432/radarb3
```

> **Segurança:** O arquivo `.env` já está listado no `.gitignore` para garantir que suas chaves nunca sejam enviadas ao GitHub.

---

## 💻 6. Como Executar Localmente e Compilar

### 1. Instalar dependências
```bash
npm install
```

### 2. Iniciar o servidor de desenvolvimento (Porta 3000)
```bash
npm run dev
```
Acesse no navegador: `http://localhost:3000`

### 3. Executar os testes unitários e o linter
```bash
npx tsx --test src/lib/market.test.ts
npm run lint
```

### 4. Gerar build de produção
```bash
npm run build
```

---

## 📲 7. Integração WhatsApp (Z-API Omni & Webhook)

O **RadarB3** envia boletins reais para o WhatsApp através do módulo `src/lib/whatsapp.ts`:

1. **Disparo Manual Imediato**: Na tela **Painel B3** (`/home`) ou **Alertas & Conta** (`/configuracao`), clique em **"Disparar Boletim no WhatsApp"** ou **"Enviar Boletim de Encerramento Agora"**.
2. **Disparo Automático do Pregão**: O agendador integrado em `src/components/shell.tsx` verifica o horário de Brasília (`America/Sao_Paulo`) em dias úteis para enviar a varredura horária (10h às 17h) e o boletim diário de encerramento (18:15 BRT).
3. **Webhook Bidirecional (`/api/whatsapp/webhook`)**: Caso o investidor envie o código de uma ação (ex.: `PETR4`, `VALE3`, `HGLG11`) para o número conectado na Z-API, o webhook responde automaticamente com a **Ficha Técnica / Raio-X** atualizada do ativo.

---

## 📦 8. Geração do Pacote Mobile para WebIntoApp (APK / iOS)

Para atualizar ou regerar o arquivo `public/radarb3-webintoapp.zip` a qualquer momento:

```bash
npm run zip:webintoapp
```

- **Onde baixar na interface**: O botão **"Baixar ZIP para WebIntoApp"** fica oculto para visitantes e outros usuários, sendo exibido **exclusivamente** para o proprietário (`camera3.tuca@gmail.com`) no final da página **Alertas & Conta** (`/configuracao`).
- **Parâmetros recomendados no WebIntoApp**:
  - **App Name**: `RadarB3`
  - **Company / Author**: `ScienceBit Computer`
  - **Package Name**: `br.com.sciencebit.radarb3`
  - **Theme / Status Bar Color**: `#041122`
  - **Ícone**: `icon-512.png` (incluso na raiz do ZIP)

---

## 🐙 9. Como Enviar este Projeto para o GitHub

Execute os comandos abaixo no terminal, na pasta raiz do projeto:

```bash
# 1. Inicializar o repositório Git (caso ainda não esteja inicializado)
git init

# 2. Adicionar todos os arquivos organizados (respeitando o .gitignore)
git add .

# 3. Criar o commit inicial
git commit -m "feat: RadarB3 ScienceBit Computer - monitoramento B3 ao vivo e alertas WhatsApp"

# 4. Definir a branch principal como main
git branch -M main

# 5. Conectar ao seu repositório remoto no GitHub (substitua pela URL do seu repositório)
git remote add origin https://github.com/SEU_USUARIO/radarb3.git

# 6. Enviar os arquivos para o GitHub
git push -u origin main
```

---

## ⚖️ 10. Aviso Legal (Informações de Mercado) & Direitos Autorais

> **Aviso importante — Informações de mercado (não constitui recomendação de investimento):**
> O **RadarB3** é uma ferramenta tecnológica de caráter estritamente informativo e educacional que consolida cotações, variações, eventos corporativos e dados públicos de mercado (B3, CVM e Tesouro Direto). Nenhuma informação, alerta ou mensagem exibida na plataforma ou enviada via WhatsApp constitui recomendação, indicação, oferta ou aconselhamento de compra, venda ou manutenção de ações, fundos imobiliários, BDRs ou quaisquer outros ativos financeiros. Decisões de investimento são de responsabilidade exclusiva do investidor.

© 2026 **RadarB3 · ScienceBit Computer**. Todos os direitos reservados.
