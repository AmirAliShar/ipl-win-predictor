import React from 'react';
import { Target, Timer, Shield, Flame, Activity } from 'lucide-react';
import type { MatchSituationSummary } from '../types';

interface MatchSituationBarProps {
  situation: MatchSituationSummary;
  targetRuns: number;
  currentScore: number;
}

export const MatchSituationBar: React.FC<MatchSituationBarProps> = ({
  situation,
  targetRuns,
  currentScore,
}) => {
  const isHighPressure = situation.required_run_rate > 10.5 && situation.balls_remaining > 0;
  const isComfortable = situation.required_run_rate > 0 && situation.required_run_rate < 7.5;

  const getStateBadge = () => {
    switch (situation.match_state) {
      case 'target_achieved':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">TARGET ACHIEVED 🎉</span>;
      case 'all_out':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40">ALL OUT 🎯</span>;
      case 'balls_exhausted':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40">20 OVERS EXHAUSTED</span>;
      case 'tied':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">MATCH TIED (SUPER OVER)</span>;
      default:
        if (isHighPressure) {
          return <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse">HIGH RRR PRESSURE ⚡</span>;
        }
        if (isComfortable) {
          return <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">CONTROLLED CHASE 🟢</span>;
        }
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/40">IN PROGRESS 🏏</span>;
    }
  };

  return (
    <div className="cricket-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2D4A] pb-3">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">Match Situation & Run Chase Dynamics</h3>
        </div>
        {getStateBadge()}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Score & Target */}
        <div className="bg-[#0B132B]/80 rounded-xl p-3 border border-[#1E2D4A]">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Score / Target</span>
            <Target className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-xl font-extrabold text-white font-mono">
            {currentScore} <span className="text-xs font-normal text-slate-400">/ {targetRuns}</span>
          </div>
          <div className="text-[11px] text-emerald-400 font-medium mt-1">
            {situation.runs_required > 0 ? `Need ${situation.runs_required} runs` : 'Target reached'}
          </div>
        </div>

        {/* Balls Left & Overs */}
        <div className="bg-[#0B132B]/80 rounded-xl p-3 border border-[#1E2D4A]">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Balls Remaining</span>
            <Timer className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-xl font-extrabold text-white font-mono">
            {situation.balls_remaining} <span className="text-xs font-normal text-slate-400">balls</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {situation.overs_remaining} overs left ({situation.overs_completed} bowled)
          </div>
        </div>

        {/* Wickets Remaining */}
        <div className="bg-[#0B132B]/80 rounded-xl p-3 border border-[#1E2D4A]">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Wickets in Hand</span>
            <Shield className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-xl font-extrabold text-white font-mono">
            {situation.wickets_remaining} <span className="text-xs font-normal text-slate-400">/ 10</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {10 - situation.wickets_remaining} wickets lost
          </div>
        </div>

        {/* Run Rates Comparison */}
        <div className="bg-[#0B132B]/80 rounded-xl p-3 border border-[#1E2D4A]">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>RRR vs CRR</span>
            <Flame className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-extrabold font-mono flex items-baseline space-x-2">
            <span className={situation.required_run_rate > 11 ? 'text-rose-400' : 'text-amber-400'}>
              {situation.required_run_rate.toFixed(2)}
            </span>
            <span className="text-xs text-slate-500">req</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Current RR: <span className="text-slate-200 font-mono">{situation.current_run_rate.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
