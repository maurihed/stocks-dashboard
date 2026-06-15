'use client';

import type { Scores, AssetType } from '@/types/stock';
import { colorClass, ratingColor } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { ScoreBar } from '@/components/ui/ScoreBar';

interface ScoreBreakdownProps {
  scores: Scores;
  assetType: AssetType;
}

export function ScoreBreakdown({ scores, assetType }: ScoreBreakdownProps) {
  const rc = ratingColor(scores.composite);
  const isETF = assetType === 'etf';

  return (
    <Card className="p-6">
      <h2 className="font-sans font-semibold text-white text-lg mb-5">Risk Score Breakdown</h2>
      <div className="space-y-5">
        <ScoreBar
          label="Valuation"
          weight="35%"
          score={scores.valuation.score}
          color={scores.valuation.color}
          note={scores.valuation.note}
        />
        <ScoreBar
          label={isETF ? 'Quality / Health' : 'Financial Health'}
          weight="35%"
          score={scores.health.score}
          color={scores.health.color}
          note={scores.health.note}
        />
        <ScoreBar
          label={isETF ? 'Growth / Momentum' : 'Growth'}
          weight="30%"
          score={scores.growth.score}
          color={scores.growth.color}
          note={scores.growth.note}
        />

        <div className="border-t border-border pt-4 mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-base text-white font-semibold">Composite Score</span>
            <span className={`font-data text-lg font-bold ${colorClass(rc)}`}>
              {scores.composite} / 100
            </span>
          </div>
          <div className="h-4 bg-border rounded-full overflow-hidden">
            <div
              className="h-4 rounded-full bg-gradient-to-r from-weak via-caution to-strong transition-[width] duration-1000 ease-out"
              style={{ width: `${scores.composite}%` }}
            />
          </div>
          <p className="text-xs text-muted mt-2">Formula: {scores.formula}</p>
        </div>
      </div>
    </Card>
  );
}
