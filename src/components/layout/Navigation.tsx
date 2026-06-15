'use client';

interface NavigationProps {
  ticker: string;
  tickers: string[];
  activePage: 'page1' | 'page2';
  onTickerChange: (ticker: string) => void;
  onPageChange: (page: 'page1' | 'page2') => void;
  onExport: () => void;
}

export function Navigation({
  ticker,
  tickers,
  activePage,
  onTickerChange,
  onPageChange,
  onExport,
}: NavigationProps) {
  return (
    <nav className="sticky top-0 z-50 bg-dark/90 backdrop-blur border-b border-border">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-strong/20 rounded flex items-center justify-center">
            <span className="font-mono font-bold text-strong text-sm">
              {ticker[0]}
            </span>
          </div>
          <h1 className="font-sans font-bold text-lg text-white hidden sm:block">
            {ticker} Risk Score Report
          </h1>
          <select
            value={ticker}
            onChange={(e) => onTickerChange(e.target.value)}
            className="ticker-select bg-surface border border-border text-white font-mono text-sm px-3 py-1.5 rounded-lg focus:outline-none focus:border-accent cursor-pointer"
          >
            {tickers.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-surface rounded-lg p-0.5 border border-border">
            <button
              onClick={() => onPageChange('page1')}
              className={`tab-btn text-sm px-4 py-1.5 rounded-md border border-transparent font-medium ${
                activePage === 'page1' ? 'active' : 'text-muted'
              }`}
            >
              Page 1
            </button>
            <button
              onClick={() => onPageChange('page2')}
              className={`tab-btn text-sm px-4 py-1.5 rounded-md border border-transparent font-medium ${
                activePage === 'page2' ? 'active' : 'text-muted'
              }`}
            >
              Page 2
            </button>
          </div>
          <button
            onClick={onExport}
            className="flex items-center gap-1.5 bg-accent/10 hover:bg-accent/20 text-accent text-sm px-3 py-1.5 rounded-lg border border-accent/30 transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
            </svg>
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
