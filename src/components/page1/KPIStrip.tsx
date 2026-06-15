import type { KPI } from '@/types/stock';
import { colorClass, barBg } from '@/lib/utils';
import { Card } from '@/components/ui/Card';

interface KPIStripProps {
  kpis: KPI[];
}

function KPICard({ kpi }: { kpi: KPI }) {
  return (
    <Card className="p-4">
      <div className="text-xs text-muted uppercase tracking-wider mb-2">{kpi.label}</div>
      <div className={`font-data text-2xl font-bold ${colorClass(kpi.color)}`}>{kpi.value}</div>
      <div className="text-xs text-muted mt-1">{kpi.detail}</div>
      <div className="mt-2 h-1 bg-border rounded-full">
        <div className={`h-1 ${barBg(kpi.color)} rounded-full`} style={{ width: `${kpi.bar}%` }} />
      </div>
    </Card>
  );
}

export function KPIStrip({ kpis }: KPIStripProps) {
  return (
    <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
      {kpis.map((kpi) => (
        <KPICard key={kpi.label} kpi={kpi} />
      ))}
    </div>
  );
}
