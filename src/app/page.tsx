'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { StockData } from '@/types/stock';
import { Navigation } from '@/components/layout/Navigation';
import { TickerBar } from '@/components/page1/TickerBar';
import { RiskGauge } from '@/components/page1/RiskGauge';
import { KPIStrip } from '@/components/page1/KPIStrip';
import { PriceChart } from '@/components/page1/PriceChart';
import { AnalysisGrid } from '@/components/page1/AnalysisGrid';
import { ScoreBreakdown } from '@/components/page1/ScoreBreakdown';
import { QuarterlyTable } from '@/components/page2/QuarterlyTable';
import { EarningsSummary } from '@/components/page2/EarningsSummary';
import { CatalystsRisks } from '@/components/page2/CatalystsRisks';
import { Verdict } from '@/components/page2/Verdict';

const TICKERS = ['AMD', 'MSFT', 'AMZN', 'GOOGL', 'QQQM', 'SMH', 'VOO'];

export default function Dashboard() {
  const [ticker, setTicker] = useState('AMD');
  const [data, setData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<'page1' | 'page2'>('page1');
  const contentRef = useRef<HTMLDivElement>(null);

  const fetchData = useCallback(async (symbol: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/stock/${symbol}`);
      if (!res.ok) throw new Error(`Failed to fetch ${symbol}`);
      const json: StockData = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(ticker);
  }, [ticker, fetchData]);

  const handleTickerChange = (newTicker: string) => {
    setTicker(newTicker);
    setActivePage('page1');
  };

  const handleExport = () => {
    if (!contentRef.current) return;
    const text = contentRef.current.innerText;
    navigator.clipboard.writeText(text).then(() => {
      alert('Report copied to clipboard!');
    });
  };

  return (
    <>
      <Navigation
        ticker={ticker}
        tickers={TICKERS}
        activePage={activePage}
        onTickerChange={handleTickerChange}
        onPageChange={setActivePage}
        onExport={handleExport}
      />

      <main className="max-w-7xl mx-auto px-4 py-6" ref={contentRef}>
        {loading && (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-12 h-12 border-4 border-border border-t-accent rounded-full animate-spin mb-4" />
            <p className="text-muted font-data text-sm">Loading {ticker} data...</p>
          </div>
        )}

        {error && (
          <div className="bg-weak/10 border border-weak/30 rounded-xl p-6 text-center">
            <p className="text-weak font-semibold mb-2">Error loading data</p>
            <p className="text-gray-400 text-sm">{error}</p>
            <button
              onClick={() => fetchData(ticker)}
              className="mt-4 px-4 py-2 bg-accent/10 text-accent border border-accent/30 rounded-lg text-sm hover:bg-accent/20 transition-all"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && data && (
          <>
            {/* Page 1 */}
            <div className={`fade-in ${activePage !== 'page1' ? 'hidden' : ''}`}>
              <TickerBar data={data} />

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <RiskGauge scores={data.scores} rating={data.verdict.rating} />
                <KPIStrip kpis={data.kpis} />
              </div>

              <PriceChart data={data} />
              <AnalysisGrid cards={data.cards} />
              <ScoreBreakdown scores={data.scores} assetType={data.type} />
            </div>

            {/* Page 2 */}
            <div className={`fade-in ${activePage !== 'page2' ? 'hidden' : ''}`}>
              <QuarterlyTable data={data.quarterly} isETF={data.type === 'etf'} />
              <EarningsSummary earnings={data.earnings} />
              <CatalystsRisks catalysts={data.catalysts} risks={data.risks} />
              <Verdict verdict={data.verdict} scores={data.scores} />
            </div>
          </>
        )}
      </main>
    </>
  );
}
