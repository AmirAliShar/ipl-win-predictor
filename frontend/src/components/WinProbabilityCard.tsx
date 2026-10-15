import React from 'react';
import { Trophy, TrendingUp, Zap, ShieldAlert } from 'lucide-react';
import type { MatchPredictionResponse } from '../types';
import { getTeamColor } from '../lib/utils';

interface WinProbabilityCardProps {
  prediction: MatchPredictionResponse;
}

export const WinProbabilityCard: React.FC<WinProbabilityCardProps> = ({ prediction }) => {
  const { batting_team, bowling_team, batting_win_probability, bowling_win_probability, prediction_latency_ms } = prediction;

  const battingColor = getTeamColor(batting_team);
  const bowlingColor = getTeamColor(bowling_team);

  const battingFavored = batting_win_probability >= bowling_win_probability;
  const favoredTeam = battingFavored ? batting_team : bowling_team;
  const margin = Math.abs(batting_win_probability - bowling_win_probability).toFixed(1);

  return (
    <div className="cricket-card p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2D4A] pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-bold text-white font-heading">Win Probability Prediction</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Evaluated by Logistic Regression model trained on 68,206 IPL ball-by-ball deliveries
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-mono bg-[#0B132B] text-emerald-400 border border-emerald-500/30">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span>{prediction_latency_ms.toFixed(1)}ms inference</span>
          </span>
        </div>
      </div>

      {/* Main Probability Display: Batting vs Bowling */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Batting Team Card */}
        <div className={`rounded-2xl p-5 border ${battingColor.border} ${battingColor.bg} relative overflow-hidden transition-all`}>
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Batting (Chasing)</span>
              <h4 className="text-lg font-bold text-white mt-0.5">{batting_team}</h4>
            </div>
            {battingFavored && (
              <span className="flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-400/20 text-amber-300 border border-amber-400/30">
                <TrendingUp className="w-3 h-3" />
                <span>Favored</span>
              </span>
            )}
          </div>

          <div className="mt-4 flex items-baseline space-x-2">
            <span className="text-4xl sm:text-5xl font-black text-white font-mono tracking-tight">
              {batting_win_probability.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-300">Win Probability</span>
          </div>

          <div className="mt-3 w-full bg-black/40 h-2.5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${batting_win_probability}%`,
                backgroundColor: battingColor.accent,
              }}
            />
          </div>
        </div>

        {/* Bowling Team Card */}
        <div className={`rounded-2xl p-5 border ${bowlingColor.border} ${bowlingColor.bg} relative overflow-hidden transition-all`}>
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Bowling (Defending)</span>
              <h4 className="text-lg font-bold text-white mt-0.5">{bowling_team}</h4>
            </div>
            {!battingFavored && (
              <span className="flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-400/20 text-amber-300 border border-amber-400/30">
                <TrendingUp className="w-3 h-3" />
                <span>Favored</span>
              </span>
            )}
          </div>

          <div className="mt-4 flex items-baseline space-x-2">
            <span className="text-4xl sm:text-5xl font-black text-white font-mono tracking-tight">
              {bowling_win_probability.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-300">Win Probability</span>
          </div>

          <div className="mt-3 w-full bg-black/40 h-2.5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${bowling_win_probability}%`,
                backgroundColor: bowlingColor.accent,
              }}
            />
          </div>
        </div>
      </div>

      {/* Dual Comparative Bar */}
      <div className="bg-[#0B132B]/80 rounded-xl p-4 border border-[#1E2D4A] space-y-2">
        <div className="flex justify-between items-center text-xs font-semibold">
          <span style={{ color: battingColor.accent }}>{batting_team}: {batting_win_probability.toFixed(1)}%</span>
          <span className="text-slate-400">Head-to-Head Split</span>
          <span style={{ color: bowlingColor.accent }}>{bowling_team}: {bowling_win_probability.toFixed(1)}%</span>
        </div>
        <div className="h-4 w-full flex rounded-full overflow-hidden border border-[#243456]">
          <div
            className="h-full transition-all duration-500 ease-out"
            style={{ width: `${batting_win_probability}%`, backgroundColor: battingColor.accent }}
          />
          <div
            className="h-full transition-all duration-500 ease-out"
            style={{ width: `${bowling_win_probability}%`, backgroundColor: bowlingColor.accent }}
          />
        </div>
        <div className="text-center pt-1">
          <p className="text-xs text-slate-300">
            <strong className="text-white">{favoredTeam}</strong> is projected as favorite with a{' '}
            <strong className="text-emerald-400">{margin}%</strong> probability edge.
          </p>
        </div>
      </div>

      {/* Calibration and Responsible AI Disclaimer */}
      <div className="flex items-start space-x-2.5 p-3.5 rounded-xl bg-blue-950/30 border border-blue-800/40 text-xs text-blue-300">
        <ShieldAlert className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Statistical Notice:</strong> Predicted probabilities represent historical match likelihoods derived from 2nd innings chase trajectories. In live cricket, momentum swings from a single over or wicket can shift win probability dramatically.
        </p>
      </div>
    </div>
  );
};
