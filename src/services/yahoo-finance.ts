import YahooFinance from 'yahoo-finance2';

const yahooFinance = new YahooFinance();

export interface YahooQuote {
  symbol: string;
  shortName: string;
  longName: string;
  exchange: string;
  quoteType: string;
  regularMarketPrice: number;
  regularMarketChange: number;
  regularMarketChangePercent: number;
  marketCap: number;
  fiftyTwoWeekLow: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekChangePercent: number;
}

export interface YahooFinancials {
  returnOnEquity: number | null;
  returnOnAssets: number | null;
  operatingMargins: number | null;
  profitMargins: number | null;
  grossMargins: number | null;
  freeCashflow: number | null;
  operatingCashflow: number | null;
  totalRevenue: number | null;
  revenueGrowth: number | null;
  currentRatio: number | null;
  debtToEquity: number | null;
  earningsGrowth: number | null;
}

export interface YahooKeyStats {
  forwardPE: number | null;
  trailingPE: number | null;
  priceToBook: number | null;
  priceToSalesTrailing12Months: number | null;
  pegRatio: number | null;
  enterpriseToRevenue: number | null;
  enterpriseToEbitda: number | null;
  beta: number | null;
  netIncomeToCommon: number | null;
}

export interface YahooChartPoint {
  date: Date;
  close: number;
}

export interface YahooEarningsEntry {
  date: string;
  actual: { raw: number } | null;
  estimate: { raw: number } | null;
}

export interface YahooRawData {
  quote: YahooQuote;
  financials: YahooFinancials;
  keyStats: YahooKeyStats;
  chartData: YahooChartPoint[];
  earningsHistory: YahooEarningsEntry[];
}

export async function fetchYahooData(ticker: string): Promise<YahooRawData> {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const yf = yahooFinance as any;
  const [quoteResult, summaryResult, chartResult] = await Promise.all([
    yf.quote(ticker),
    yf.quoteSummary(ticker, {
      modules: ['financialData', 'defaultKeyStatistics', 'earningsHistory', 'summaryDetail'],
    }),
    yf.chart(ticker, {
      period1: getDateMonthsAgo(12),
      period2: new Date(),
      interval: '1mo',
    }),
  ]);
  /* eslint-enable @typescript-eslint/no-explicit-any */

  const summary = summaryResult;
  const fd = summary.financialData ?? {};
  const ks = summary.defaultKeyStatistics ?? {};
  const sd = summary.summaryDetail ?? {};
  const eh = summary.earningsHistory?.history ?? [];

  const quote: YahooQuote = {
    symbol: quoteResult.symbol ?? ticker,
    shortName: quoteResult.shortName ?? ticker,
    longName: quoteResult.longName ?? quoteResult.shortName ?? ticker,
    exchange: quoteResult.exchange ?? 'UNKNOWN',
    quoteType: quoteResult.quoteType ?? 'EQUITY',
    regularMarketPrice: quoteResult.regularMarketPrice ?? 0,
    regularMarketChange: quoteResult.regularMarketChange ?? 0,
    regularMarketChangePercent: quoteResult.regularMarketChangePercent ?? 0,
    marketCap: quoteResult.marketCap ?? sd.totalAssets ?? 0,
    fiftyTwoWeekLow: quoteResult.fiftyTwoWeekLow ?? 0,
    fiftyTwoWeekHigh: quoteResult.fiftyTwoWeekHigh ?? 0,
    fiftyTwoWeekChangePercent: quoteResult.fiftyTwoWeekChangePercent ?? 0,
  };

  const financials: YahooFinancials = {
    returnOnEquity: fd.returnOnEquity ?? null,
    returnOnAssets: fd.returnOnAssets ?? null,
    operatingMargins: fd.operatingMargins ?? null,
    profitMargins: fd.profitMargins ?? null,
    grossMargins: fd.grossMargins ?? null,
    freeCashflow: fd.freeCashflow ?? null,
    operatingCashflow: fd.operatingCashflow ?? null,
    totalRevenue: fd.totalRevenue ?? null,
    revenueGrowth: fd.revenueGrowth ?? null,
    currentRatio: fd.currentRatio ?? null,
    debtToEquity: fd.debtToEquity ?? null,
    earningsGrowth: fd.earningsGrowth ?? null,
  };

  const keyStats: YahooKeyStats = {
    forwardPE: sd.forwardPE ?? ks.forwardPE ?? null,
    trailingPE: sd.trailingPE ?? ks.trailingPE ?? null,
    priceToBook: ks.priceToBook ?? null,
    priceToSalesTrailing12Months: ks.priceToSalesTrailing12Months ?? sd.priceToSalesTrailing12Months ?? null,
    pegRatio: ks.pegRatio ?? sd.pegRatio ?? null,
    enterpriseToRevenue: ks.enterpriseToRevenue ?? null,
    enterpriseToEbitda: ks.enterpriseToEbitda ?? null,
    beta: ks.beta ?? sd.beta ?? null,
    netIncomeToCommon: ks.netIncomeToCommon ?? null,
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chartData: YahooChartPoint[] = (chartResult.quotes ?? [])
    .filter((q: any) => q.close != null)
    .map((q: any) => ({ date: new Date(q.date), close: q.close as number }));

  const earningsHistory: YahooEarningsEntry[] = eh.map((e: Record<string, unknown>) => ({
    date: String((e.quarter as Date)?.toISOString?.() ?? e.quarter ?? ''),
    actual: e.epsActual != null ? { raw: Number(e.epsActual) } : null,
    estimate: e.epsEstimate != null ? { raw: Number(e.epsEstimate) } : null,
  }));

  return { quote, financials, keyStats, chartData, earningsHistory };
}

function getDateMonthsAgo(months: number): Date {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  return d;
}
