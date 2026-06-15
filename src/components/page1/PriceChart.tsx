import type { StockData } from '@/types/stock';
import { Card } from '@/components/ui/Card';

interface PriceChartProps {
  data: StockData;
}

export function PriceChart({ data }: PriceChartProps) {
  const { priceHistory: prices, priceMonths: months, events } = data;
  if (prices.length < 2) return null;

  const minP = Math.min(...prices) * 0.92;
  const maxP = Math.max(...prices) * 1.08;
  const range = maxP - minP;
  const step = 800 / (prices.length - 1);
  const toY = (p: number) => 230 - ((p - minP) / range) * 200;
  const pts = prices.map((p, i) => `${60 + i * step},${toY(p).toFixed(1)}`);
  const yLabels = [maxP, maxP - range * 0.25, maxP - range * 0.5, maxP - range * 0.75, minP];

  return (
    <Card className="p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-sans font-semibold text-white text-lg">12-Month Price Chart</h2>
          <p className="text-xs text-muted">{data.chartGain} over period</p>
        </div>
        <div className={`font-data text-sm ${data.chartGain.startsWith('+') ? 'text-strong' : 'text-weak'}`}>
          {data.chartRange}
        </div>
      </div>
      <svg viewBox="0 0 900 280" className="w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="cFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[30, 80, 130, 180, 230].map((y) => (
          <line key={y} x1="60" y1={y} x2="860" y2={y} stroke="#1a1d27" strokeWidth="1" />
        ))}

        {/* Y-axis labels */}
        {yLabels.map((v, i) => (
          <text key={i} x="50" y={34 + i * 50} textAnchor="end" fill="#6b7280" fontSize="10" fontFamily="JetBrains Mono">
            ${v.toFixed(0)}
          </text>
        ))}

        {/* Area fill */}
        <polygon
          points={`${pts.join(' ')} ${60 + (prices.length - 1) * step},230 60,230`}
          fill="url(#cFill)"
        />

        {/* Line */}
        <polyline points={pts.join(' ')} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinejoin="round" />

        {/* Data dots */}
        {prices.map((p, i) => {
          const cx = 60 + i * step;
          const cy = toY(p);
          const isLast = i === prices.length - 1;
          return isLast ? (
            <circle key={i} cx={cx} cy={cy} r={4} fill="#22c55e" stroke="#fff" strokeWidth="1.5" />
          ) : (
            <circle key={i} cx={cx} cy={cy} r={3.5} fill="#3b82f6" />
          );
        })}

        {/* X-axis labels */}
        {months.map((m, i) => (
          <text key={i} x={60 + i * step} y={252} textAnchor="middle" fill="#6b7280" fontSize="10" fontFamily="JetBrains Mono">
            {m}
          </text>
        ))}

        {/* Event annotations */}
        {events.map((ev, i) => {
          const cx = 60 + ev.index * step;
          const cy = toY(prices[ev.index]);
          const ly = cy - 30;
          const w = ev.label.length * 6.5 + 16;
          return (
            <g key={i}>
              <line x1={cx} y1={cy} x2={cx} y2={ly} stroke={ev.color} strokeWidth="1" strokeDasharray="3,3" />
              <rect x={cx - w / 2} y={ly - 16} width={w} height={16} rx={4} fill={ev.color} fillOpacity="0.15" stroke={ev.color} strokeOpacity="0.4" strokeWidth="0.5" />
              <text x={cx} y={ly - 5} textAnchor="middle" fill={ev.color} fontSize="9" fontFamily="DM Sans">
                {ev.label}
              </text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}
