import type { SignalColor } from '@/types/stock';
import { bgBadge } from '@/lib/utils';

interface BadgeProps {
  label: string;
  color: SignalColor;
}

export function Badge({ label, color }: BadgeProps) {
  return (
    <span className={`text-xs px-2 py-0.5 rounded border ${bgBadge(color)}`}>
      {label}
    </span>
  );
}
