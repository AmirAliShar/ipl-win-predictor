import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus, Layers } from 'lucide-react';
import type { FeatureContribution } from '../types';

interface FeatureContributionCardProps {
  contributions: FeatureContribution[];
  battingTeam: string;
  bowlingTeam: string;
}

export const FeatureContributionCard: React.FC<FeatureContributionCardProps> = ({
  contributions,
  battingTeam,
  bowlingTeam,
}) => {
  if (!contributions || contributions.length === 0) {
    return null;
  }

  // Find max absolute contribution for relative scaling
  const maxAbs = Math.max(...contributions.map((c) => Math.abs(c.contribution)), 1);

  return (
    <div className="cricket-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2D4A] pb-3">
        <div className="flex items-center space-x-2">
          <Layers className="w-5 h-5 text-cyan-400" />
          <h3 className="text-base font-bold text-white font-heading">Explainable AI: Log-Odds Feature Attribution</h3>
        </div>
        <span className="text-xs text-slate-400">
          Scikit-Learn Logistic Regression weights (w_i × x_i)
        </span>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed">
        Below is the exact decomposition of how each match feature pushes the predicted log-odds in favor of{' '}
        <strong className="text-emerald-400">{battingTeam}</strong> (positive pull) or{' '}
        <strong className="text-cyan-400">{bowlingTeam}</strong> (negative pull).
      </p>

      <div className="space-y-3">
        {contributions.map((item) => {
          const isBatting = item.direction === 'favors_batting';
          const isBowling = item.direction === 'favors_bowling';
          const pct = Math.min(100, Math.round((Math.abs(item.contribution) / maxAbs) * 100));

          return (
            <div
              key={item.feature}
              className="bg-[#0B132B]/80 rounded-xl p-3 border border-[#1E2D4A] hover:border-[#2D4268] transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between text-xs mb-1.5 gap-2">
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-slate-200">{item.label}</span>
                  <span className="font-mono text-[11px] text-slate-400">
                    (val: {typeof item.value === 'number' && item.value % 1 !== 0 ? item.value.toFixed(2) : item.value}, coef: {item.coefficient > 0 ? `+${item.coefficient}` : item.coefficient})
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <span
                    className={`flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                      isBatting
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : isBowling
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 'bg-slate-700/30 text-slate-400'
                    }`}
                  >
                    {isBatting && <ArrowUpRight className="w-3 h-3" />}
                    {isBowling && <ArrowDownRight className="w-3 h-3" />}
                    {item.direction === 'neutral' && <Minus className="w-3 h-3" />}
                    <span>{isBatting ? `Favors ${battingTeam}` : isBowling ? `Favors ${bowlingTeam}` : 'Neutral'}</span>
                  </span>
                  <span className="font-mono font-bold text-white text-xs w-14 text-right">
                    {item.contribution > 0 ? `+${item.contribution.toFixed(2)}` : item.contribution.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-[#16223B] h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isBatting ? 'bg-emerald-400' : isBowling ? 'bg-rose-400' : 'bg-slate-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
