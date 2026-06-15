import type { QuarterlyData } from '@/types/stock';
import { Card } from '@/components/ui/Card';

interface QuarterlyTableProps {
  data: QuarterlyData;
  isETF: boolean;
}

function TrendIcon({ trend }: { trend: string }) {
  if (trend === 'up') return <span className="text-strong text-lg">&#8599;</span>;
  if (trend === 'caution') return <span className="text-caution text-lg">&#8599;</span>;
  return <span className="text-caution text-lg">&#8594;</span>;
}

export function QuarterlyTable({ data, isETF }: QuarterlyTableProps) {
  return (
    <Card className="p-6 mb-6">
      <h2 className="font-sans font-semibold text-white text-lg mb-4">
        {isETF ? 'Quarterly Fund Trends' : 'Quarterly Financial Trends'}
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left text-muted font-medium py-3 pr-4">Metric</th>
              {data.headers.map((h) => (
                <th key={h} className="text-right text-muted font-medium py-3 px-4 font-data">{h}</th>
              ))}
              <th className="text-right text-muted font-medium py-3 pl-4">Trend</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, ri) => (
              <tr key={row.label} className={ri < data.rows.length - 1 ? 'border-b border-border/50' : ''}>
                <td className="py-3 pr-4 text-gray-300 font-medium">{row.label}</td>
                {row.values.map((val, vi) => (
                  <td
                    key={vi}
                    className={`py-3 px-4 text-right font-data ${
                      vi === row.values.length - 1 ? 'text-white font-semibold' : 'text-gray-300'
                    }`}
                  >
                    {val}
                  </td>
                ))}
                <td className="py-3 pl-4 text-right">
                  <TrendIcon trend={row.trend} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
