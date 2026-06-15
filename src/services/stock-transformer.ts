import type { YahooRawData } from './yahoo-finance';
import type {
  StockData, KPI, AnalysisCard, ChartEvent, Scores, ScoreDetail,
  QuarterlyData, EarningsInfo, CatalystRisk, Verdict, SignalColor, AssetType,
} from '@/types/stock';
import { formatLargeNumber } from '@/lib/utils';

// ─── Single Responsibility: each helper evaluates one metric ──

function evalSignal(value: number | null, thresholds: { strong: number; caution: number }, inverse = false): SignalColor {
  if (value == null) return 'caution';
  if (inverse) {
    if (value <= thresholds.strong) return 'strong';
    if (value <= thresholds.caution) return 'caution';
    return 'weak';
  }
  if (value >= thresholds.strong) return 'strong';
  if (value >= thresholds.caution) return 'caution';
  return 'weak';
}

function pct(value: number | null): string {
  if (value == null) return 'N/A';
  return `${(value * 100).toFixed(2)}%`;
}

function ratio(value: number | null, suffix = 'x'): string {
  if (value == null) return 'N/A';
  return `${value.toFixed(2)}${suffix}`;
}

function barFill(value: number | null, max: number): number {
  if (value == null) return 30;
  return Math.min(100, Math.max(5, (Math.abs(value) / max) * 100));
}

// ─── Chart Helpers ──────────────────────────────────────────

function buildPriceHistory(data: YahooRawData): { prices: number[]; months: string[] } {
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const pts = data.chartData.slice(-12);
  return {
    prices: pts.map(p => p.close),
    months: pts.map(p => monthNames[p.date.getMonth()]),
  };
}

function inferChartEvents(prices: number[], months: string[]): ChartEvent[] {
  if (prices.length < 4) return [];
  const events: ChartEvent[] = [];
  let maxIdx = 0, minIdx = 0;
  prices.forEach((p, i) => {
    if (p > prices[maxIdx]) maxIdx = i;
    if (p < prices[minIdx]) minIdx = i;
  });
  if (maxIdx > 0 && maxIdx < prices.length - 1) {
    events.push({ index: maxIdx, label: `High $${prices[maxIdx].toFixed(0)}`, color: '#22c55e' });
  }
  if (minIdx > 0 && minIdx < prices.length - 1) {
    events.push({ index: minIdx, label: `Low $${prices[minIdx].toFixed(0)}`, color: '#ef4444' });
  }
  // Latest point
  events.push({ index: prices.length - 1, label: `$${prices[prices.length - 1].toFixed(0)}`, color: '#22c55e' });
  return events;
}

// ─── Score Calculations ─────────────────────────────────────

function computeValuationScore(data: YahooRawData): ScoreDetail {
  const pe = data.keyStats.trailingPE;
  const fpe = data.keyStats.forwardPE;
  const peg = data.keyStats.pegRatio;
  let score = 50;

  if (pe != null) {
    if (pe < 15) score += 25;
    else if (pe < 25) score += 15;
    else if (pe < 40) score += 5;
    else if (pe > 80) score -= 20;
    else score -= 10;
  }
  if (fpe != null) {
    if (fpe < 15) score += 15;
    else if (fpe < 25) score += 10;
    else if (fpe > 50) score -= 15;
    else score -= 5;
  }
  if (peg != null) {
    if (peg < 1) score += 10;
    else if (peg < 1.5) score += 5;
    else if (peg > 3) score -= 10;
  }

  score = Math.max(0, Math.min(100, score));
  const color = evalSignal(score, { strong: 65, caution: 40 });
  const notes: string[] = [];
  if (pe != null) notes.push(`P/E ${pe.toFixed(1)}x`);
  if (fpe != null) notes.push(`Fwd P/E ${fpe.toFixed(1)}x`);
  if (peg != null) notes.push(`PEG ${peg.toFixed(2)}`);

  return { score, color, note: notes.join(' | ') || 'Insufficient data' };
}

function computeHealthScore(data: YahooRawData): ScoreDetail {
  const f = data.financials;
  let score = 50;

  const de = f.debtToEquity != null ? f.debtToEquity / 100 : null; // Yahoo returns as percentage
  if (de != null) {
    if (de < 0.3) score += 20;
    else if (de < 0.8) score += 10;
    else if (de > 2) score -= 15;
    else score -= 5;
  }
  if (f.currentRatio != null) {
    if (f.currentRatio > 2) score += 15;
    else if (f.currentRatio > 1.5) score += 10;
    else if (f.currentRatio < 1) score -= 10;
    else score += 5;
  }
  if (f.grossMargins != null) {
    if (f.grossMargins > 0.6) score += 10;
    else if (f.grossMargins > 0.4) score += 5;
    else if (f.grossMargins < 0.2) score -= 10;
  }
  if (f.returnOnEquity != null) {
    if (f.returnOnEquity > 0.2) score += 5;
    else if (f.returnOnEquity < 0.05) score -= 5;
  }

  score = Math.max(0, Math.min(100, score));
  const color = evalSignal(score, { strong: 70, caution: 45 });
  const notes: string[] = [];
  if (de != null) notes.push(`D/E ${de.toFixed(2)}`);
  if (f.currentRatio != null) notes.push(`CR ${f.currentRatio.toFixed(2)}`);
  if (f.grossMargins != null) notes.push(`GM ${pct(f.grossMargins)}`);

  return { score, color, note: notes.join(' | ') || 'Insufficient data' };
}

function computeGrowthScore(data: YahooRawData): ScoreDetail {
  const f = data.financials;
  let score = 50;

  if (f.revenueGrowth != null) {
    if (f.revenueGrowth > 0.3) score += 25;
    else if (f.revenueGrowth > 0.15) score += 15;
    else if (f.revenueGrowth > 0.05) score += 5;
    else if (f.revenueGrowth < 0) score -= 15;
  }
  if (f.earningsGrowth != null) {
    if (f.earningsGrowth > 0.3) score += 15;
    else if (f.earningsGrowth > 0.1) score += 10;
    else if (f.earningsGrowth < 0) score -= 10;
  }
  if (f.freeCashflow != null && f.totalRevenue != null && f.totalRevenue > 0) {
    const fcfMargin = f.freeCashflow / f.totalRevenue;
    if (fcfMargin > 0.2) score += 10;
    else if (fcfMargin > 0.1) score += 5;
    else if (fcfMargin < 0) score -= 10;
  }

  score = Math.max(0, Math.min(100, score));
  const color = evalSignal(score, { strong: 70, caution: 45 });
  const notes: string[] = [];
  if (f.revenueGrowth != null) notes.push(`Rev Growth ${pct(f.revenueGrowth)}`);
  if (f.earningsGrowth != null) notes.push(`Earn Growth ${pct(f.earningsGrowth)}`);

  return { score, color, note: notes.join(' | ') || 'Insufficient data' };
}

// ─── KPI Builder ────────────────────────────────────────────

function buildKPIs(data: YahooRawData, isETF: boolean): KPI[] {
  const f = data.financials;
  const ks = data.keyStats;

  if (isETF) {
    return [
      {
        label: 'Expense Ratio',
        value: 'See Fund',
        color: 'strong' as SignalColor,
        detail: `${data.quote.quoteType} fund`,
        bar: 90,
      },
      {
        label: 'YTD Performance',
        value: `${data.quote.fiftyTwoWeekChangePercent != null ? (data.quote.fiftyTwoWeekChangePercent).toFixed(1) + '%' : 'N/A'}`,
        color: evalSignal(data.quote.fiftyTwoWeekChangePercent, { strong: 15, caution: 0 }),
        detail: '52-week change',
        bar: barFill(data.quote.fiftyTwoWeekChangePercent, 100),
      },
      {
        label: 'Holdings P/E',
        value: ks.trailingPE != null ? ratio(ks.trailingPE) : 'N/A',
        color: evalSignal(ks.trailingPE, { strong: 20, caution: 30 }, true),
        detail: 'Weighted average',
        bar: barFill(ks.trailingPE, 60),
      },
      {
        label: 'Forward P/E',
        value: ks.forwardPE != null ? ratio(ks.forwardPE) : 'N/A',
        color: evalSignal(ks.forwardPE, { strong: 18, caution: 28 }, true),
        detail: ks.pegRatio != null ? `PEG: ${ks.pegRatio.toFixed(2)}` : '',
        bar: barFill(ks.forwardPE, 60),
      },
    ];
  }

  return [
    {
      label: 'ROE',
      value: f.returnOnEquity != null ? pct(f.returnOnEquity) : 'N/A',
      color: evalSignal(f.returnOnEquity, { strong: 0.15, caution: 0.08 }),
      detail: 'Return on equity',
      bar: barFill(f.returnOnEquity, 0.5),
    },
    {
      label: 'Free Cash Flow',
      value: f.freeCashflow != null ? formatLargeNumber(f.freeCashflow) : 'N/A',
      color: evalSignal(f.freeCashflow, { strong: 5e9, caution: 1e9 }),
      detail: 'TTM',
      bar: barFill(f.freeCashflow, 80e9),
    },
    {
      label: 'Operating Margin',
      value: f.operatingMargins != null ? pct(f.operatingMargins) : 'N/A',
      color: evalSignal(f.operatingMargins, { strong: 0.2, caution: 0.1 }),
      detail: 'TTM GAAP',
      bar: barFill(f.operatingMargins, 0.5),
    },
    {
      label: 'Forward P/E',
      value: ks.forwardPE != null ? ratio(ks.forwardPE) : 'N/A',
      color: evalSignal(ks.forwardPE, { strong: 18, caution: 28 }, true),
      detail: ks.pegRatio != null ? `PEG Ratio: ${ks.pegRatio.toFixed(2)}` : '',
      bar: barFill(ks.forwardPE, 80),
    },
  ];
}

// ─── Analysis Cards Builder ──────────────────────────────────

function buildCards(data: YahooRawData, isETF: boolean): AnalysisCard[] {
  const f = data.financials;
  const ks = data.keyStats;

  if (isETF) {
    return [
      {
        title: 'Fund Overview', badge: data.quote.quoteType, badgeColor: 'strong',
        rows: [
          { key: 'Price', value: `$${data.quote.regularMarketPrice.toFixed(2)}`, color: 'strong' },
          { key: '52w Range', value: `$${data.quote.fiftyTwoWeekLow.toFixed(0)} - $${data.quote.fiftyTwoWeekHigh.toFixed(0)}`, color: 'caution' },
          { key: 'Beta', value: ks.beta != null ? ks.beta.toFixed(2) : 'N/A', color: evalSignal(ks.beta, { strong: 0.8, caution: 1.2 }, true) },
        ],
      },
      {
        title: 'Valuation', badge: ks.trailingPE != null && ks.trailingPE > 30 ? 'Elevated' : 'Fair',
        badgeColor: evalSignal(ks.trailingPE, { strong: 20, caution: 30 }, true),
        rows: [
          { key: 'P/E Ratio', value: ks.trailingPE != null ? ratio(ks.trailingPE) : 'N/A', color: evalSignal(ks.trailingPE, { strong: 20, caution: 30 }, true) },
          { key: 'Forward P/E', value: ks.forwardPE != null ? ratio(ks.forwardPE) : 'N/A', color: evalSignal(ks.forwardPE, { strong: 18, caution: 28 }, true) },
          { key: 'PEG Ratio', value: ks.pegRatio != null ? ks.pegRatio.toFixed(2) : 'N/A', color: evalSignal(ks.pegRatio, { strong: 1.0, caution: 1.5 }, true) },
        ],
      },
      {
        title: 'Performance', badge: 'Returns', badgeColor: evalSignal(data.quote.fiftyTwoWeekChangePercent, { strong: 15, caution: 0 }),
        rows: [
          { key: '52w Change', value: `${data.quote.fiftyTwoWeekChangePercent?.toFixed(1) ?? 'N/A'}%`, color: evalSignal(data.quote.fiftyTwoWeekChangePercent, { strong: 15, caution: 0 }) },
          { key: 'Price', value: `$${data.quote.regularMarketPrice.toFixed(2)}`, color: 'strong' },
          { key: 'Day Change', value: `${data.quote.regularMarketChangePercent?.toFixed(2) ?? 'N/A'}%`, color: data.quote.regularMarketChangePercent >= 0 ? 'strong' : 'weak' },
        ],
      },
      {
        title: 'Risk Metrics', badge: 'Beta', badgeColor: 'caution',
        rows: [
          { key: 'Beta', value: ks.beta != null ? ks.beta.toFixed(2) : 'N/A', color: evalSignal(ks.beta, { strong: 0.8, caution: 1.2 }, true) },
          { key: 'P/B Ratio', value: ks.priceToBook != null ? ratio(ks.priceToBook) : 'N/A', color: evalSignal(ks.priceToBook, { strong: 3, caution: 6 }, true) },
          { key: 'EV/Rev', value: ks.enterpriseToRevenue != null ? ratio(ks.enterpriseToRevenue) : 'N/A', color: evalSignal(ks.enterpriseToRevenue, { strong: 3, caution: 8 }, true) },
        ],
      },
      {
        title: 'Market Data', badge: 'Live', badgeColor: 'strong',
        rows: [
          { key: 'Market Cap', value: formatLargeNumber(data.quote.marketCap), color: 'strong' },
          { key: '52w High', value: `$${data.quote.fiftyTwoWeekHigh.toFixed(2)}`, color: 'strong' },
          { key: '52w Low', value: `$${data.quote.fiftyTwoWeekLow.toFixed(2)}`, color: 'weak' },
        ],
      },
      {
        title: 'Momentum', badge: data.quote.regularMarketChangePercent >= 0 ? 'Positive' : 'Negative',
        badgeColor: data.quote.regularMarketChangePercent >= 0 ? 'strong' : 'weak',
        rows: [
          { key: 'Day Change', value: `$${data.quote.regularMarketChange?.toFixed(2)}`, color: data.quote.regularMarketChange >= 0 ? 'strong' : 'weak' },
          { key: 'Day %', value: `${data.quote.regularMarketChangePercent?.toFixed(2)}%`, color: data.quote.regularMarketChangePercent >= 0 ? 'strong' : 'weak' },
          { key: 'Price vs High', value: `${((data.quote.regularMarketPrice / data.quote.fiftyTwoWeekHigh - 1) * 100).toFixed(1)}%`, color: 'caution' },
        ],
      },
    ];
  }

  // Stock cards
  const deNorm = f.debtToEquity != null ? f.debtToEquity / 100 : null;
  return [
    {
      title: 'Valuation — Multiples',
      badge: ks.trailingPE != null && ks.trailingPE > 40 ? 'Expensive' : ks.trailingPE != null && ks.trailingPE > 25 ? 'Fair' : 'Cheap',
      badgeColor: evalSignal(ks.trailingPE, { strong: 20, caution: 35 }, true),
      rows: [
        { key: 'P/E Ratio', value: ks.trailingPE != null ? ratio(ks.trailingPE) : 'N/A', color: evalSignal(ks.trailingPE, { strong: 20, caution: 35 }, true) },
        { key: 'Forward P/E', value: ks.forwardPE != null ? ratio(ks.forwardPE) : 'N/A', color: evalSignal(ks.forwardPE, { strong: 18, caution: 28 }, true) },
        { key: 'P/S Ratio', value: ks.priceToSalesTrailing12Months != null ? ratio(ks.priceToSalesTrailing12Months) : 'N/A', color: evalSignal(ks.priceToSalesTrailing12Months, { strong: 5, caution: 12 }, true) },
      ],
    },
    {
      title: 'Valuation — Relative',
      badge: ks.pegRatio != null && ks.pegRatio <= 1.2 ? 'Fair' : 'Caution',
      badgeColor: evalSignal(ks.pegRatio, { strong: 1.0, caution: 1.5 }, true),
      rows: [
        { key: 'P/B Ratio', value: ks.priceToBook != null ? ratio(ks.priceToBook) : 'N/A', color: evalSignal(ks.priceToBook, { strong: 3, caution: 8 }, true) },
        { key: 'PEG Ratio', value: ks.pegRatio != null ? ks.pegRatio.toFixed(2) : 'N/A', color: evalSignal(ks.pegRatio, { strong: 1.0, caution: 1.5 }, true) },
        { key: 'EV/Sales', value: ks.enterpriseToRevenue != null ? ratio(ks.enterpriseToRevenue) : 'N/A', color: evalSignal(ks.enterpriseToRevenue, { strong: 5, caution: 12 }, true) },
      ],
    },
    {
      title: 'Balance Sheet',
      badge: deNorm != null && deNorm < 0.5 ? 'Strong' : 'Caution',
      badgeColor: evalSignal(deNorm, { strong: 0.3, caution: 0.8 }, true),
      rows: [
        { key: 'Debt/Equity', value: deNorm != null ? deNorm.toFixed(2) : 'N/A', color: evalSignal(deNorm, { strong: 0.3, caution: 0.8 }, true) },
        { key: 'Current Ratio', value: f.currentRatio != null ? f.currentRatio.toFixed(2) : 'N/A', color: evalSignal(f.currentRatio, { strong: 1.5, caution: 1.0 }) },
        { key: 'Op. Cash Flow', value: f.operatingCashflow != null ? formatLargeNumber(f.operatingCashflow) : 'N/A', color: evalSignal(f.operatingCashflow, { strong: 5e9, caution: 1e9 }) },
      ],
    },
    {
      title: 'Profitability',
      badge: f.grossMargins != null && f.grossMargins > 0.5 ? 'Strong' : 'Fair',
      badgeColor: evalSignal(f.grossMargins, { strong: 0.5, caution: 0.3 }),
      rows: [
        { key: 'Gross Margin', value: pct(f.grossMargins), color: evalSignal(f.grossMargins, { strong: 0.5, caution: 0.3 }) },
        { key: 'Profit Margin', value: pct(f.profitMargins), color: evalSignal(f.profitMargins, { strong: 0.15, caution: 0.05 }) },
        { key: 'ROE', value: pct(f.returnOnEquity), color: evalSignal(f.returnOnEquity, { strong: 0.15, caution: 0.08 }) },
      ],
    },
    {
      title: 'Growth',
      badge: f.revenueGrowth != null && f.revenueGrowth > 0.15 ? 'Strong' : f.revenueGrowth != null && f.revenueGrowth > 0 ? 'Moderate' : 'Weak',
      badgeColor: evalSignal(f.revenueGrowth, { strong: 0.15, caution: 0.05 }),
      rows: [
        { key: 'Revenue Growth', value: pct(f.revenueGrowth), color: evalSignal(f.revenueGrowth, { strong: 0.15, caution: 0.05 }) },
        { key: 'Earnings Growth', value: pct(f.earningsGrowth), color: evalSignal(f.earningsGrowth, { strong: 0.15, caution: 0.05 }) },
        { key: 'Op. Margin', value: pct(f.operatingMargins), color: evalSignal(f.operatingMargins, { strong: 0.2, caution: 0.1 }) },
      ],
    },
    {
      title: 'Cash Flow',
      badge: f.freeCashflow != null && f.freeCashflow > 0 ? 'Positive' : 'Negative',
      badgeColor: f.freeCashflow != null && f.freeCashflow > 0 ? 'strong' : 'weak',
      rows: [
        { key: 'Free Cash Flow', value: f.freeCashflow != null ? formatLargeNumber(f.freeCashflow) : 'N/A', color: evalSignal(f.freeCashflow, { strong: 5e9, caution: 1e9 }) },
        { key: 'Op. Cash Flow', value: f.operatingCashflow != null ? formatLargeNumber(f.operatingCashflow) : 'N/A', color: evalSignal(f.operatingCashflow, { strong: 5e9, caution: 1e9 }) },
        { key: 'FCF Margin', value: f.freeCashflow != null && f.totalRevenue ? pct(f.freeCashflow / f.totalRevenue) : 'N/A', color: evalSignal(f.freeCashflow != null && f.totalRevenue ? f.freeCashflow / f.totalRevenue : null, { strong: 0.15, caution: 0.05 }) },
      ],
    },
  ];
}

// ─── Auto-Generate Catalysts & Risks from Data ──────────────

function generateCatalysts(data: YahooRawData, isETF: boolean): CatalystRisk[] {
  const catalysts: CatalystRisk[] = [];
  const f = data.financials;

  if (f.revenueGrowth != null && f.revenueGrowth > 0.1) {
    catalysts.push({ title: `Strong Revenue Growth (${pct(f.revenueGrowth)})`, description: 'Above-average topline expansion signals robust demand' });
  }
  if (f.operatingMargins != null && f.operatingMargins > 0.2) {
    catalysts.push({ title: `High Operating Margins (${pct(f.operatingMargins)})`, description: 'Pricing power and operational efficiency support profitability' });
  }
  if (f.freeCashflow != null && f.freeCashflow > 5e9) {
    catalysts.push({ title: `Strong Free Cash Flow (${formatLargeNumber(f.freeCashflow)})`, description: 'Funds buybacks, dividends, and strategic investments' });
  }
  if (f.currentRatio != null && f.currentRatio > 2) {
    catalysts.push({ title: `Excellent Liquidity (CR: ${f.currentRatio.toFixed(2)})`, description: 'Strong balance sheet provides financial flexibility' });
  }
  if (data.quote.fiftyTwoWeekChangePercent > 20) {
    catalysts.push({ title: `Positive Momentum (+${data.quote.fiftyTwoWeekChangePercent.toFixed(0)}% 52w)`, description: 'Strong price trend reflects investor confidence' });
  }

  if (catalysts.length < 3) {
    catalysts.push({ title: 'Market Position', description: `${data.quote.longName} maintains competitive positioning in its sector` });
    catalysts.push({ title: 'Institutional Interest', description: 'Broad institutional ownership provides stability' });
    catalysts.push({ title: 'Sector Tailwinds', description: 'Favorable macro conditions for the sector' });
  }

  return catalysts.slice(0, 5);
}

function generateRisks(data: YahooRawData, isETF: boolean): CatalystRisk[] {
  const risks: CatalystRisk[] = [];
  const f = data.financials;
  const ks = data.keyStats;

  if (ks.trailingPE != null && ks.trailingPE > 40) {
    risks.push({ title: `Elevated Valuation (${ks.trailingPE.toFixed(0)}x P/E)`, description: 'Premium pricing leaves limited margin for execution misses' });
  }
  if (f.debtToEquity != null && f.debtToEquity > 100) {
    risks.push({ title: `High Leverage (D/E: ${(f.debtToEquity / 100).toFixed(2)})`, description: 'Elevated debt levels increase financial risk in downturns' });
  }
  if (f.revenueGrowth != null && f.revenueGrowth < 0.05) {
    risks.push({ title: 'Decelerating Growth', description: `Revenue growth at ${pct(f.revenueGrowth)} may not support current valuation` });
  }
  if (f.freeCashflow != null && f.freeCashflow < 0) {
    risks.push({ title: 'Negative Free Cash Flow', description: 'Cash burn raises sustainability concerns' });
  }
  if (data.quote.fiftyTwoWeekChangePercent < -10) {
    risks.push({ title: `Negative Momentum (${data.quote.fiftyTwoWeekChangePercent.toFixed(0)}% 52w)`, description: 'Downward price trend reflects investor concern' });
  }

  if (risks.length < 3) {
    risks.push({ title: 'Macroeconomic Uncertainty', description: 'Interest rates, inflation, and trade policy create headwinds' });
    risks.push({ title: 'Competitive Pressure', description: 'Intensifying competition could compress margins' });
    risks.push({ title: 'Regulatory Risk', description: 'Evolving regulations may impact operations' });
  }

  return risks.slice(0, 5);
}

// ─── Earnings History Builder ────────────────────────────────

function buildQuarterlyData(data: YahooRawData): QuarterlyData {
  const entries = data.earningsHistory.slice(-4);
  if (entries.length === 0) {
    return { headers: ['N/A'], rows: [{ label: 'No data available', values: ['—'], trend: 'flat' }] };
  }

  const headers = entries.map(e => {
    const d = new Date(e.date);
    return isNaN(d.getTime()) ? e.date : `${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`;
  });

  const actuals = entries.map(e => e.actual?.raw != null ? `$${e.actual.raw.toFixed(2)}` : 'N/A');
  const estimates = entries.map(e => e.estimate?.raw != null ? `$${e.estimate.raw.toFixed(2)}` : 'N/A');
  const surprises = entries.map(e => {
    if (e.actual?.raw != null && e.estimate?.raw != null && e.estimate.raw !== 0) {
      const pctVal = ((e.actual.raw - e.estimate.raw) / Math.abs(e.estimate.raw)) * 100;
      return `${pctVal >= 0 ? '+' : ''}${pctVal.toFixed(1)}%`;
    }
    return 'N/A';
  });

  return {
    headers,
    rows: [
      { label: 'EPS Actual', values: actuals, trend: 'up' },
      { label: 'EPS Estimate', values: estimates, trend: 'flat' },
      { label: 'Surprise', values: surprises, trend: 'caution' },
    ],
  };
}

function buildEarningsInfo(data: YahooRawData): EarningsInfo {
  const f = data.financials;
  const ks = data.keyStats;
  const paragraphs: string[] = [];

  if (f.totalRevenue != null) {
    paragraphs.push(`<span class="text-white font-semibold">${data.quote.longName}</span> reported TTM revenue of <span class="text-white font-semibold">${formatLargeNumber(f.totalRevenue)}</span>${f.revenueGrowth != null ? ` with ${pct(f.revenueGrowth)} year-over-year growth` : ''}.`);
  }
  if (f.operatingMargins != null && f.freeCashflow != null) {
    paragraphs.push(`Operating margins stand at <span class="text-white font-semibold">${pct(f.operatingMargins)}</span> with free cash flow of <span class="text-white font-semibold">${formatLargeNumber(f.freeCashflow)}</span>.`);
  }
  if (ks.trailingPE != null && ks.forwardPE != null) {
    paragraphs.push(`The stock trades at <span class="text-white font-semibold">${ks.trailingPE.toFixed(1)}x</span> trailing earnings and <span class="text-white font-semibold">${ks.forwardPE.toFixed(1)}x</span> forward earnings${ks.pegRatio != null ? `, with a PEG ratio of ${ks.pegRatio.toFixed(2)}` : ''}.`);
  }
  if (f.grossMargins != null && f.returnOnEquity != null) {
    paragraphs.push(`Gross margins are <span class="text-white font-semibold">${pct(f.grossMargins)}</span> and return on equity is <span class="text-white font-semibold">${pct(f.returnOnEquity)}</span>, reflecting the company's profitability profile.`);
  }

  if (paragraphs.length === 0) {
    paragraphs.push('Detailed earnings data is not available for this ticker at this time.');
  }

  return {
    title: `Financial Overview — ${data.quote.shortName}`,
    date: `As of ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`,
    paragraphs,
  };
}

// ─── Verdict Builder ────────────────────────────────────────

function buildVerdict(data: YahooRawData, scores: Scores, isETF: boolean): Verdict {
  const composite = scores.composite;
  let rating: string;
  if (composite >= 80) rating = 'Strong Buy';
  else if (composite >= 65) rating = 'Buy';
  else if (composite >= 50) rating = 'Moderate Buy';
  else if (composite >= 35) rating = 'Hold';
  else rating = 'Sell';

  const body: string[] = [];
  if (composite >= 65) {
    body.push(`${data.quote.longName} demonstrates strong fundamentals with a composite score of ${composite.toFixed(1)}/100. The combination of ${scores.health.score >= 70 ? 'solid financial health' : 'adequate financial metrics'} and ${scores.growth.score >= 70 ? 'robust growth trajectory' : 'moderate growth'} supports a favorable outlook.`);
  } else if (composite >= 50) {
    body.push(`${data.quote.longName} shows a mixed picture with a composite score of ${composite.toFixed(1)}/100. While certain aspects are promising, ${scores.valuation.score < 50 ? 'valuation concerns' : scores.growth.score < 50 ? 'growth headwinds' : 'some financial metrics'} warrant caution.`);
  } else {
    body.push(`${data.quote.longName} faces headwinds reflected in a composite score of ${composite.toFixed(1)}/100. Investors should exercise caution given the current risk profile.`);
  }

  body.push(`Valuation scores ${scores.valuation.score}/100 (${scores.valuation.note}). Financial health is at ${scores.health.score}/100 and growth at ${scores.growth.score}/100.`);

  return {
    rating,
    ratingPosition: composite,
    priceCards: [
      { label: 'Current Price', value: `$${data.quote.regularMarketPrice.toFixed(2)}` },
      { label: '52-Week High', value: `$${data.quote.fiftyTwoWeekHigh.toFixed(2)}`, sub: `${((data.quote.regularMarketPrice / data.quote.fiftyTwoWeekHigh - 1) * 100).toFixed(1)}% from high`, subColor: 'caution' },
      { label: '52-Week Low', value: `$${data.quote.fiftyTwoWeekLow.toFixed(2)}`, sub: `+${((data.quote.regularMarketPrice / data.quote.fiftyTwoWeekLow - 1) * 100).toFixed(1)}% from low`, subColor: 'strong' },
    ],
    scoreLabel: Math.round(composite),
    headline: `${rating} — Score ${composite.toFixed(1)}/100`,
    body,
    positioning: composite >= 65
      ? `Consider as a ${isETF ? 'core allocation' : 'portfolio position'} with appropriate position sizing. Monitor quarterly results for confirmation of the current trajectory.`
      : `Exercise caution and consider waiting for improved fundamentals or a more attractive entry point before adding exposure.`,
  };
}

// ─── Main Transformer (Open/Closed Principle) ────────────────

export function transformToStockData(raw: YahooRawData): StockData {
  const isETF = raw.quote.quoteType === 'ETF';
  const assetType: AssetType = isETF ? 'etf' : 'stock';

  const { prices, months } = buildPriceHistory(raw);
  const events = inferChartEvents(prices, months);

  const valuation = computeValuationScore(raw);
  const health = computeHealthScore(raw);
  const growth = computeGrowthScore(raw);
  const composite = parseFloat((valuation.score * 0.35 + health.score * 0.35 + growth.score * 0.30).toFixed(1));

  const scores: Scores = {
    valuation,
    health,
    growth,
    composite,
    formula: `(${valuation.score} × 0.35) + (${health.score} × 0.35) + (${growth.score} × 0.30) = ${composite}`,
  };

  const w52Chg = raw.quote.fiftyTwoWeekChangePercent;
  const w52Str = w52Chg >= 0 ? `+${w52Chg.toFixed(2)}%` : `${w52Chg.toFixed(2)}%`;
  const firstPrice = prices[0] ?? raw.quote.fiftyTwoWeekLow;
  const lastPrice = prices[prices.length - 1] ?? raw.quote.regularMarketPrice;
  const chartGainPct = firstPrice > 0 ? ((lastPrice / firstPrice - 1) * 100).toFixed(0) : '0';

  return {
    name: raw.quote.longName,
    ticker: raw.quote.symbol,
    exchange: raw.quote.exchange,
    type: assetType,
    price: raw.quote.regularMarketPrice,
    change: raw.quote.regularMarketChange,
    changePct: raw.quote.regularMarketChangePercent,
    marketCap: formatLargeNumber(raw.quote.marketCap),
    week52Low: raw.quote.fiftyTwoWeekLow,
    week52High: raw.quote.fiftyTwoWeekHigh,
    week52Change: w52Str,
    updated: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    kpis: buildKPIs(raw, isETF),
    priceHistory: prices,
    priceMonths: months,
    chartRange: `$${firstPrice.toFixed(2)} → $${lastPrice.toFixed(2)}`,
    chartGain: `${Number(chartGainPct) >= 0 ? '+' : ''}${chartGainPct}%`,
    events,
    cards: buildCards(raw, isETF),
    scores,
    quarterly: buildQuarterlyData(raw),
    earnings: buildEarningsInfo(raw),
    catalysts: generateCatalysts(raw, isETF),
    risks: generateRisks(raw, isETF),
    verdict: buildVerdict(raw, scores, isETF),
  };
}
