// ─── Domain Types ────────────────────────────────────────────
export type SignalColor = 'strong' | 'weak' | 'caution';

export type AssetType = 'stock' | 'etf';

export interface KPI {
  label: string;
  value: string;
  color: SignalColor;
  detail: string;
  bar: number; // 0-100 fill percentage
}

export interface CardRow {
  key: string;
  value: string;
  color: SignalColor;
}

export interface AnalysisCard {
  title: string;
  badge: string;
  badgeColor: SignalColor;
  rows: CardRow[];
}

export interface ChartEvent {
  index: number;
  label: string;
  color: string;
}

export interface ScoreDetail {
  score: number;
  color: SignalColor;
  note: string;
}

export interface Scores {
  valuation: ScoreDetail;
  health: ScoreDetail;
  growth: ScoreDetail;
  composite: number;
  formula: string;
}

export interface QuarterlyRow {
  label: string;
  values: string[];
  trend: 'up' | 'caution' | 'flat';
}

export interface QuarterlyData {
  headers: string[];
  rows: QuarterlyRow[];
}

export interface CatalystRisk {
  title: string;
  description: string;
}

export interface PriceCard {
  label: string;
  value: string;
  sub?: string;
  subColor?: SignalColor;
}

export interface Verdict {
  rating: string;
  ratingPosition: number; // 0-100
  priceCards: PriceCard[];
  scoreLabel: number;
  headline: string;
  body: string[];
  positioning: string;
}

export interface EarningsInfo {
  title: string;
  date: string;
  paragraphs: string[];
}

export interface StockData {
  name: string;
  ticker: string;
  exchange: string;
  type: AssetType;
  price: number;
  change: number;
  changePct: number;
  marketCap: string;
  week52Low: number;
  week52High: number;
  week52Change: string;
  updated: string;
  kpis: KPI[];
  priceHistory: number[];
  priceMonths: string[];
  chartRange: string;
  chartGain: string;
  events: ChartEvent[];
  cards: AnalysisCard[];
  scores: Scores;
  quarterly: QuarterlyData;
  earnings: EarningsInfo;
  catalysts: CatalystRisk[];
  risks: CatalystRisk[];
  verdict: Verdict;
}
