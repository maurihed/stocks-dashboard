import type { SignalColor } from '@/types/stock';

export function colorClass(color: SignalColor): string {
  const map: Record<SignalColor, string> = {
    strong: 'text-strong',
    weak: 'text-weak',
    caution: 'text-caution',
  };
  return map[color];
}

export function bgBadge(color: SignalColor): string {
  const map: Record<SignalColor, string> = {
    strong: 'bg-strong/10 text-strong border-strong/30',
    weak: 'bg-weak/10 text-weak border-weak/30',
    caution: 'bg-caution/10 text-caution border-caution/30',
  };
  return map[color];
}

export function barBg(color: SignalColor): string {
  const map: Record<SignalColor, string> = {
    strong: 'bg-strong',
    weak: 'bg-weak',
    caution: 'bg-caution',
  };
  return map[color];
}

export function ratingColor(composite: number): SignalColor {
  if (composite >= 75) return 'strong';
  if (composite >= 50) return 'caution';
  return 'weak';
}

export function formatCurrency(value: number, decimals = 2): string {
  return `$${value.toFixed(decimals)}`;
}

export function formatLargeNumber(value: number): string {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  return `$${value.toFixed(2)}`;
}

export function signPrefix(value: number): string {
  return value >= 0 ? '+' : '';
}
