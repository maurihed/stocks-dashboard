import type { EarningsInfo } from '@/types/stock';
import { Card } from '@/components/ui/Card';

interface EarningsSummaryProps {
  earnings: EarningsInfo;
}

export function EarningsSummary({ earnings }: EarningsSummaryProps) {
  const midpoint = Math.ceil(earnings.paragraphs.length / 2);
  const col1 = earnings.paragraphs.slice(0, midpoint);
  const col2 = earnings.paragraphs.slice(midpoint);

  return (
    <Card className="p-6 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-2 bg-strong rounded-full animate-pulse" />
        <h2 className="font-sans font-semibold text-white text-lg">{earnings.title}</h2>
        <span className="text-xs text-muted font-data">{earnings.date}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          {col1.map((p, i) => (
            <p key={i} className="text-gray-300 text-sm leading-relaxed mb-3" dangerouslySetInnerHTML={{ __html: p }} />
          ))}
        </div>
        <div>
          {col2.map((p, i) => (
            <p key={i} className="text-gray-300 text-sm leading-relaxed mb-3" dangerouslySetInnerHTML={{ __html: p }} />
          ))}
        </div>
      </div>
    </Card>
  );
}
