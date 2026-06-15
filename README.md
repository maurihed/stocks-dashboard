# Stock Risk Score Dashboard

A real-time stock and ETF risk analysis dashboard built with Next.js. The app fetches live financial data, computes a composite risk score, and renders a polished two-page report for each ticker.

## Supported Tickers

| Ticker | Type | Description |
|--------|------|-------------|
| AMD | Stock | Advanced Micro Devices |
| MSFT | Stock | Microsoft Corporation |
| AMZN | Stock | Amazon.com Inc |
| GOOGL | Stock | Alphabet Inc (Google) |
| QQQM | ETF | Invesco NASDAQ 100 ETF |
| SMH | ETF | VanEck Semiconductor ETF |
| VOO | ETF | Vanguard S&P 500 ETF |

## Tech Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Framework | Next.js (App Router) | 16.2.6 | Server-side API routes, React server/client components |
| UI Library | React | 19.2.4 | Component-based UI with hooks |
| Styling | Tailwind CSS | 4.x | Utility-first CSS with CSS-based theme config |
| Language | TypeScript | 5.x | Type safety across services, types, and components |
| Data Source | yahoo-finance2 | 3.15.2 | Server-side Yahoo Finance API client |
| Fonts | Google Fonts | CDN | DM Sans (body) + JetBrains Mono (data/numbers) |

## Architecture

```
src/
├── types/
│   └── stock.ts                 # Domain types (StockData, KPI, Scores, Verdict, etc.)
├── lib/
│   └── utils.ts                 # Pure utility functions (formatting, color mapping)
├── services/
│   ├── yahoo-finance.ts         # Data fetching layer (Yahoo Finance API)
│   └── stock-transformer.ts     # Data transformation layer (raw → StockData)
├── components/
│   ├── ui/                      # Reusable primitives
│   │   ├── Badge.tsx
│   │   ├── Card.tsx
│   │   └── ScoreBar.tsx
│   ├── layout/
│   │   └── Navigation.tsx       # Top nav: ticker dropdown, page tabs, export
│   ├── page1/                   # Overview & Metrics
│   │   ├── TickerBar.tsx        # Price, market cap, 52-week range
│   │   ├── RiskGauge.tsx        # SVG semi-circle 0-100 gauge
│   │   ├── KPIStrip.tsx         # 4 key metrics (ROE/ROIC, FCF, margin, P/E)
│   │   ├── PriceChart.tsx       # 12-month SVG line chart with event markers
│   │   ├── AnalysisGrid.tsx     # 6-card grid (valuation, health, growth)
│   │   └── ScoreBreakdown.tsx   # Weighted score bars + composite
│   └── page2/                   # Fundamentals & Verdict
│       ├── QuarterlyTable.tsx   # Earnings history table with trend arrows
│       ├── EarningsSummary.tsx  # Financial overview text
│       ├── CatalystsRisks.tsx   # Dual-column catalysts vs. risks
│       └── Verdict.tsx          # Rating bar, price cards, final analysis
└── app/
    ├── layout.tsx               # Root layout (fonts, metadata)
    ├── page.tsx                  # Main client component (state, data fetching)
    ├── globals.css               # Tailwind v4 theme (dark mode palette)
    └── api/stock/[ticker]/
        └── route.ts             # REST API endpoint (server-side)
```

## Design Principles

- **Single Responsibility**: Each component renders one visual section; services split fetching from transformation
- **Open/Closed**: Score calculators and card builders extend through data configuration, not code modification
- **Liskov Substitution**: Stocks and ETFs share the same `StockData` interface — components render both without branching on type
- **Interface Segregation**: Components accept only the props they consume (e.g., `RiskGauge` takes `scores` + `rating`, not the full `StockData`)
- **Dependency Inversion**: Components depend on abstract types (`StockData`, `SignalColor`), not concrete service implementations

## Risk Score Methodology

The composite score (0-100) is computed from three weighted dimensions:

| Dimension | Weight | Inputs |
|-----------|--------|--------|
| Valuation | 35% | Trailing P/E, Forward P/E, PEG Ratio |
| Financial Health | 35% | Debt/Equity, Current Ratio, Gross Margin, ROE |
| Growth | 30% | Revenue Growth, Earnings Growth, FCF Margin |

Each dimension scores 0-100 independently, then:

```
Composite = (Valuation x 0.35) + (Health x 0.35) + (Growth x 0.30)
```

| Score Range | Rating |
|-------------|--------|
| 80-100 | Strong Buy |
| 65-79 | Buy |
| 50-64 | Moderate Buy |
| 35-49 | Hold |
| 0-34 | Sell |

Conditional formatting uses three signal colors:
- **Green** (`strong`): favorable metric
- **Red** (`weak`): unfavorable metric
- **Amber** (`caution`): neutral or mixed

## Data Source: Yahoo Finance

The app uses [yahoo-finance2](https://github.com/gadicc/yahoo-finance2) (v3), an unofficial Node.js client for Yahoo Finance.

**What it provides:**
- Real-time quotes (price, change, market cap, 52-week range)
- Financial data (margins, ROE, FCF, cash flow, revenue growth)
- Key statistics (P/E, P/B, P/S, PEG, EV/Revenue)
- Historical chart data (monthly closing prices)
- Earnings history (actual vs. estimate EPS)

**Limitations:**
- Unofficial API — may break if Yahoo changes their endpoints
- No guaranteed SLA or rate limits documentation
- Limited fundamental data for ETFs (no AUM, expense ratio, holdings breakdown)
- Earnings history is limited to EPS only (no revenue/FCF breakdown by quarter)
- No analyst consensus targets or institutional ownership data

**Caching:** API responses are cached for 5 minutes via `Cache-Control: public, s-maxage=300, stale-while-revalidate=600`.

## Alternative Data Sources

### Free Tier APIs

| Provider | Free Tier | Best For | Limitations |
|----------|-----------|----------|-------------|
| [Alpha Vantage](https://www.alphavantage.co/) | 25 req/day | Fundamentals, earnings, income statements | Very low rate limit; no real-time on free tier |
| [Financial Modeling Prep](https://financialmodelingprep.com/) | 250 req/day | Full financials, DCF, analyst estimates | Limited to 5 years of history on free tier |
| [Twelve Data](https://twelvedata.com/) | 800 req/day | Real-time + historical prices, technical indicators | Fundamentals only on paid plans |
| [Polygon.io](https://polygon.io/) | 5 req/min | Tick-level data, options, crypto | Free tier is delayed data only; fundamentals require paid |
| [IEX Cloud](https://iexcloud.io/) | Pay-as-you-go | Real-time quotes, financials, news | Credit-based; can get expensive at scale |
| [EODHD](https://eodhd.com/) | 20 req/day | Global coverage, ETF holdings, macro data | Very low free limit |
| [Finnhub](https://finnhub.io/) | 60 req/min | Real-time WebSocket, ESG, earnings calendar | Generous free tier; good for real-time needs |

### Paid APIs

| Provider | Starting Price | Best For | Coverage |
|----------|---------------|----------|----------|
| [Bloomberg Terminal API](https://www.bloomberg.com/professional/products/data/) | ~$24K/year | Institutional-grade real-time data, analytics | The gold standard — equities, fixed income, derivatives, news, ESG |
| [Refinitiv (LSEG) Data](https://www.lseg.com/en/data-analytics) | Custom pricing | Enterprise data feeds, Eikon terminal | Full global coverage, tick data, news, estimates |
| [S&P Capital IQ](https://www.spglobal.com/marketintelligence/) | Custom pricing | Deep fundamentals, M&A, credit ratings | Institutional research, 99%+ global coverage |
| [FactSet](https://www.factset.com/) | ~$12K/year | Multi-asset analytics, portfolio attribution | Strong quant and portfolio analytics tools |
| [Morningstar API](https://www.morningstar.com/products/data) | Custom pricing | Fund/ETF analytics, star ratings, style boxes | Best-in-class for mutual fund and ETF analysis |
| [Quandl (Nasdaq Data Link)](https://data.nasdaq.com/) | Free-$500/mo | Alternative data, macro indicators, commodities | Unique datasets not found elsewhere |
| [Intrinio](https://intrinio.com/) | $75/mo | Real-time prices, fundamentals, options | Good balance of price and data coverage |
| [Tiingo](https://www.tiingo.com/) | $10/mo | End-of-day prices, news, fundamentals | Affordable; great for backtesting and research |
| [Alpaca Markets](https://alpaca.markets/) | Free (with account) | Real-time market data + paper trading API | Free with an Alpaca brokerage account |
| [Interactive Brokers API](https://www.interactivebrokers.com/en/trading/ib-api.php) | Free (with account) | Real-time streaming, full order management | Requires a funded brokerage account |
| [Xignite](https://www.xignite.com/) | Custom pricing | Cloud-native financial data APIs | Enterprise; strong compliance and SLA guarantees |

### Recommended Upgrade Path

1. **Current**: Yahoo Finance (free, sufficient for POC and development)
2. **Next step**: Financial Modeling Prep or Finnhub (free tier with better fundamentals + analyst data)
3. **Production**: Polygon.io or Intrinio (reliable SLA, real-time data, reasonable pricing)
4. **Enterprise**: Bloomberg or Refinitiv (institutional-grade, full global coverage)

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
npm start
```

The app runs at `http://localhost:3000` by default. Select a ticker from the dropdown to fetch live data and view the full risk analysis report.

## Features

- **Live data**: Fetches real-time quotes and financials from Yahoo Finance on every page load
- **Ticker dropdown**: Switch between 4 stocks and 3 ETFs
- **Two-page report**: Page 1 (overview, gauge, chart, grid, scores) and Page 2 (quarterly data, earnings, catalysts/risks, verdict)
- **Auto-scored risk model**: Composite 0-100 score with weighted valuation, health, and growth dimensions
- **Auto-generated analysis**: Catalysts and risks inferred from live financial metrics
- **Conditional formatting**: Green/red/amber signal colors applied to every metric
- **SVG charts**: 12-month price chart with event annotations, semi-circle risk gauge
- **Export**: Copy full report text to clipboard
- **Dark mode**: `#08090d` background with custom color palette
- **Responsive**: Mobile-friendly layout using Tailwind CSS grid system
