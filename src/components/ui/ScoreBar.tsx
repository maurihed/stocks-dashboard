'use client';

import { useEffect, useRef } from 'react';
import type { SignalColor } from '@/types/stock';
import { colorClass } from '@/lib/utils';

interface ScoreBarProps {
  label: string;
  weight: string;
  score: number;
  color: SignalColor;
  note: string;
}

export function ScoreBar({ label, weight, score, color, note }: ScoreBarProps) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    el.style.width = '0%';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.width = `${score}%`;
      });
    });
  }, [score]);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-300 font-medium">{label}</span>
          <span className="text-xs text-muted font-data">Weight: {weight}</span>
        </div>
        <span className={`font-data text-sm font-bold ${colorClass(color)}`}>
          {score} / 100
        </span>
      </div>
      <div className="h-3 bg-border rounded-full overflow-hidden">
        <div
          ref={barRef}
          className={`h-3 rounded-full bg-gradient-to-r from-${color} to-${color}/70 transition-[width] duration-1000 ease-out`}
          style={{ width: `${score}%` }}
        />
      </div>
      <p className="text-xs text-muted mt-1">{note}</p>
    </div>
  );
}
