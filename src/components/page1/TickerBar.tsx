import type { StockData } from '@/types/stock';
import { Card } from '@/components/ui/Card';

interface TickerBarProps {
  data: StockData;
}

export function TickerBar({ data }: TickerBarProps) {
  const isPositive = data.changePct >= 0;
  const changeColor = isPositive ? 'text-strong' : 'text-weak';
  const prefix = isPositive ? '+' : '';

  return (
    <Card className="p-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <div>
            <div className="text-xs text-muted uppercase tracking-wider mb-1">
              {data.type === 'etf' ? 'NAV Price' : 'Stock Price'}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-data text-3xl font-bold text-white">
                ${data.price.toFixed(2)}
              </span>
              <span className={`font-data text-sm ${changeColor}`}>
                {prefix}${Math.abs(data.change).toFixed(2)} ({prefix}{data.changePct.toFixed(2)}%)
              </span>
            </div>
          </div>
          <div className="h-10 w-px bg-border" />
          <div>
            <div className="text-xs text-muted uppercase tracking-wider mb-1">
              {data.type === 'etf' ? 'AUM' : 'Market Cap'}
            </div>
            <span className="font-data text-xl font-semibold text-white">
              {data.marketCap}
            </span>
          </div>
          <div className="h-10 w-px bg-border hidden sm:block" />
          <div className="hidden sm:block">
            <div className="text-xs text-muted uppercase tracking-wider mb-1">52-Week Range</div>
            <span className="font-data text-sm text-gray-400">
              ${data.week52Low.toFixed(2)} — ${data.week52High.toFixed(2)}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted">Updated {data.updated}</div>
          <div className="text-xs text-muted">
            52w Change:{' '}
            <span className={`${data.week52Change.startsWith('+') ? 'text-strong' : 'text-weak'} font-data`}>
              {data.week52Change}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
