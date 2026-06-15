import type { Scores } from '@/types/stock';
import { bgBadge, colorClass, ratingColor } from '@/lib/utils';
import { Card } from '@/components/ui/Card';

interface RiskGaugeProps {
  scores: Scores;
  rating: string;
}

export function RiskGauge({ scores, rating }: RiskGaugeProps) {
  const gaugeTotal = 251.33;
  const gaugeOffset = gaugeTotal * (1 - scores.composite / 100);
  const rc = ratingColor(scores.composite);

  return (
    <Card className="p-6 flex flex-col items-center justify-center">
      <div className="text-xs text-muted uppercase tracking-wider mb-4">
        Composite Risk Score
      </div>
      <div className="relative w-48 h-28">
        <svg viewBox="0 0 200 110" className="w-full h-full">
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none" stroke="#1a1d27" strokeWidth="14" strokeLinecap="round"
          />
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none" stroke="url(#gaugeGrad)" strokeWidth="14" strokeLinecap="round"
            strokeDasharray={gaugeTotal}
            strokeDashoffset={gaugeOffset}
            className="gauge-arc"
          />
          <text x="14" y="108" className="fill-gray-500" fontSize="9" fontFamily="JetBrains Mono">0</text>
          <text x="93" y="18" className="fill-gray-500" fontSize="9" fontFamily="JetBrains Mono">50</text>
          <text x="178" y="108" className="fill-gray-500" fontSize="9" fontFamily="JetBrains Mono">100</text>
          <text x="100" y="80" textAnchor="middle" className="fill-white" fontSize="32" fontWeight="bold" fontFamily="JetBrains Mono">
            {Math.round(scores.composite)}
          </text>
          <text x="100" y="98" textAnchor="middle" className="fill-gray-400" fontSize="11" fontFamily="DM Sans">
            / 100
          </text>
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="40%" stopColor="#f59e0b" />
              <stop offset="70%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className={`mt-2 px-3 py-1 border rounded-full ${bgBadge(rc)}`}>
        <span className={`${colorClass(rc)} font-semibold text-sm`}>{rating}</span>
      </div>
    </Card>
  );
}
