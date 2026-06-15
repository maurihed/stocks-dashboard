import type { Verdict as VerdictType, Scores } from '@/types/stock';
import { colorClass, bgBadge, ratingColor } from '@/lib/utils';
import { Card } from '@/components/ui/Card';

interface VerdictProps {
  verdict: VerdictType;
  scores: Scores;
}

const RATING_LABELS = ['Strong Sell', 'Sell', 'Hold', 'Moderate Buy', 'Strong Buy'];

export function Verdict({ verdict, scores }: VerdictProps) {
  const rc = ratingColor(scores.composite);

  return (
    <Card className="p-6">
      <h2 className="font-sans font-semibold text-white text-lg mb-5">Bottom Line — Final Verdict</h2>

      {/* Rating Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            {RATING_LABELS.map((label) => {
              const isActive = verdict.rating.toLowerCase().includes(label.toLowerCase().split(' ').pop()!);
              return (
                <span
                  key={label}
                  className={`text-sm ${isActive ? `font-semibold ${colorClass(rc)}` : 'text-gray-400'}`}
                >
                  {label}
                </span>
              );
            })}
          </div>
        </div>
        <div className="relative h-5 bg-border rounded-full overflow-hidden">
          <div className="absolute inset-0 flex">
            <div className="flex-1 bg-weak/30" />
            <div className="flex-1 bg-weak/15" />
            <div className="flex-1 bg-caution/15" />
            <div className="flex-1 bg-strong/20" />
            <div className="flex-1 bg-strong/30" />
          </div>
          <div
            className="absolute top-0 h-full w-1 bg-white rounded shadow-lg shadow-white/30"
            style={{ left: `${verdict.ratingPosition}%` }}
          />
        </div>
        <div className="flex justify-between mt-1">
          {[0, 20, 40, 60, 80, 100].map((n) => (
            <span key={n} className="font-data text-xs text-muted">{n}</span>
          ))}
        </div>
      </div>

      {/* Price Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {verdict.priceCards.map((card) => (
          <div key={card.label} className="bg-dark border border-border rounded-lg p-4 text-center">
            <div className="text-xs text-muted uppercase tracking-wider mb-1">{card.label}</div>
            <div className="font-data text-xl font-bold text-white">{card.value}</div>
            {card.sub && (
              <div className={`text-xs mt-1 ${card.subColor ? colorClass(card.subColor) : 'text-muted'}`}>
                {card.sub}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Verdict Text */}
      <div className="border-t border-border pt-5">
        <div className="flex items-start gap-4">
          <div className={`w-10 h-10 border rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${bgBadge(rc)}`}>
            <span className={`font-data font-bold text-lg ${colorClass(rc)}`}>
              {verdict.scoreLabel}
            </span>
          </div>
          <div>
            <h3 className="font-sans font-semibold text-white mb-2">{verdict.headline}</h3>
            {verdict.body.map((p, i) => (
              <p key={i} className="text-gray-300 text-sm leading-relaxed mb-3">{p}</p>
            ))}
            <p className="text-gray-400 text-sm leading-relaxed">
              <span className="text-white font-medium">Positioning:</span> {verdict.positioning}
            </p>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-6 p-3 bg-dark rounded-lg border border-border/50">
        <p className="text-xs text-muted text-center">
          This report is for informational purposes only and does not constitute financial advice.
          Data sourced from Yahoo Finance API. Past performance does not guarantee future results.
        </p>
      </div>
    </Card>
  );
}
