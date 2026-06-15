import type { AnalysisCard as AnalysisCardType } from '@/types/stock';
import { colorClass, bgBadge } from '@/lib/utils';
import { Card } from '@/components/ui/Card';

interface AnalysisGridProps {
  cards: AnalysisCardType[];
}

function AnalysisCardItem({ card }: { card: AnalysisCardType }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-sans font-semibold text-white text-sm">{card.title}</h3>
        <span className={`text-xs px-2 py-0.5 rounded border ${bgBadge(card.badgeColor)}`}>
          {card.badge}
        </span>
      </div>
      <div className="space-y-3">
        {card.rows.map((row) => (
          <div key={row.key} className="flex justify-between items-center">
            <span className="text-sm text-gray-400">{row.key}</span>
            <span className={`font-data text-sm font-semibold ${colorClass(row.color)}`}>
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function AnalysisGrid({ cards }: AnalysisGridProps) {
  return (
    <div className="mb-6">
      <h2 className="font-sans font-semibold text-white text-lg mb-4">Analysis Grid</h2>
      <div className="card-grid">
        {cards.map((card) => (
          <AnalysisCardItem key={card.title} card={card} />
        ))}
      </div>
    </div>
  );
}
