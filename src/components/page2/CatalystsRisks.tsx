import type { CatalystRisk } from '@/types/stock';
import { Card } from '@/components/ui/Card';

interface CatalystsRisksProps {
  catalysts: CatalystRisk[];
  risks: CatalystRisk[];
}

function ListItem({ item, color }: { item: CatalystRisk; color: 'strong' | 'weak' }) {
  return (
    <li className="flex items-start gap-3">
      <span className={`mt-1 w-1.5 h-1.5 bg-${color} rounded-full flex-shrink-0`} />
      <div>
        <p className="text-gray-200 text-sm font-medium">{item.title}</p>
        <p className="text-gray-500 text-xs">{item.description}</p>
      </div>
    </li>
  );
}

export function CatalystsRisks({ catalysts, risks }: CatalystsRisksProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      <Card className="border-strong/30 p-6">
        <div className="flex items-center gap-2 mb-4">
          <svg className="w-5 h-5 text-strong" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
          </svg>
          <h2 className="font-sans font-semibold text-strong text-lg">Catalysts</h2>
        </div>
        <ul className="space-y-3">
          {catalysts.map((c) => (
            <ListItem key={c.title} item={c} color="strong" />
          ))}
        </ul>
      </Card>

      <Card className="border-weak/30 p-6">
        <div className="flex items-center gap-2 mb-4">
          <svg className="w-5 h-5 text-weak" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <h2 className="font-sans font-semibold text-weak text-lg">Risks</h2>
        </div>
        <ul className="space-y-3">
          {risks.map((r) => (
            <ListItem key={r.title} item={r} color="weak" />
          ))}
        </ul>
      </Card>
    </div>
  );
}
