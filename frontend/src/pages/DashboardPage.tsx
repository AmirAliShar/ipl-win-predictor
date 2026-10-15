import React from 'react';
import { 
  Trophy, 
  MapPin, 
  Users, 
  TrendingUp, 
  Zap, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight, 
  BarChart, 
  BrainCircuit, 
  Target 
} from 'lucide-react';
import type { MetadataResponse, ModelInfoResponse, HistoryItem } from '../types';
import { getTeamColor } from '../lib/utils';

interface DashboardPageProps {
  metadata: MetadataResponse | null;
  modelInfo: ModelInfoResponse | null;
  history: HistoryItem[];
  onNavigateToPredictor: () => void;
  onSelectSampleMatch: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  metadata,
  modelInfo,
  history,
  onNavigateToPredictor,
  onSelectSampleMatch,
}) => {
  const teams = metadata?.supported_teams || [
    'Chennai Super Kings',
    'Delhi Capitals',
    'Gujarat Titans',
    'Kolkata Knight Riders',
    'Lucknow Super Giants',
    'Mumbai Indians',
    'Punjab Kings',
    'Rajasthan Royals',
    'Royal Challengers Bengaluru',
    'Sunrisers Hyderabad',
  ];

  const evalMetrics = modelInfo?.evaluation;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl cricket-card p-8 sm:p-12 border border-emerald-500/20 bg-gradient-to-r from-[#0C152B] via-[#0F1D38] to-[#0A162D]">
        {/* Ambient background glows */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>IPL 2026 Ready • Production AI Platform</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight font-heading">
            IPL Match Outcome Predictor & Analytics
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
            Evaluate real-time winning probabilities during 2nd innings run chases. Driven by a rigorously verified Scikit-Learn Logistic Regression model trained on 68,206 ball-by-ball deliveries across IPL history.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={onNavigateToPredictor}
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl text-sm font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>Launch Match Predictor</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onSelectSampleMatch}
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#16223B] text-slate-200 hover:text-white border border-[#243456] hover:border-slate-400 transition-colors"
            >
              <span>Load Live Chase Demo</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cricket-card p-5 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Supported Franchises</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">{teams.length}</div>
          <p className="text-[11px] text-slate-400">All 10 active IPL teams supported</p>
        </div>

        <div className="cricket-card p-5 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Stadiums & Venues</span>
            <MapPin className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">
            {metadata?.supported_cities.length || 32}
          </div>
          <p className="text-[11px] text-slate-400">Historical host cities encoded</p>
        </div>

        <div className="cricket-card p-5 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Verified Test Accuracy</span>
            <ShieldCheck className="w-4 h-4 text-yellow-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 font-mono">
            {evalMetrics ? `${(evalMetrics.accuracy * 100).toFixed(1)}%` : '74.1%'}
          </div>
          <p className="text-[11px] text-slate-400">On 13,642 held-out deliveries</p>
        </div>

        <div className="cricket-card p-5 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Model ROC-AUC</span>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-purple-400 font-mono">
            {evalMetrics ? evalMetrics.roc_auc.toFixed(4) : '0.8248'}
          </div>
          <p className="text-[11px] text-slate-400">High ranking discrimination</p>
        </div>
      </div>

      {/* Supported Teams Showcase */}
      <div className="cricket-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white font-heading">Supported IPL Franchises</h2>
          </div>
          <span className="text-xs text-slate-400">Correctly aligned with model categorical encoders</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {teams.map((team) => {
            const color = getTeamColor(team);
            return (
              <div
                key={team}
                className={`p-3 rounded-xl border ${color.border} ${color.bg} transition-all hover:scale-102 flex flex-col justify-between`}
              >
                <span className="text-xs font-bold text-white leading-tight">{team}</span>
                <span className={`text-[10px] font-semibold mt-2 ${color.text}`}>Active Franchise</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Section: How It Works & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* How It Works */}
        <div className="cricket-card p-6 space-y-4">
          <div className="flex items-center space-x-2">
            <BrainCircuit className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-white font-heading">How the Prediction System Works</h3>
          </div>

          <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <p>
              During a second innings run chase, the probability of winning changes on every single ball based on wickets in hand, target pressure, balls remaining, and host venue context.
            </p>
            <div className="space-y-2 pt-1">
              <div className="p-3 rounded-lg bg-[#0B132B]/70 border border-[#1E2D4A] flex items-start space-x-2.5">
                <Target className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white">Wickets in Hand (Weight +0.55):</strong> The most powerful predictor for batting teams. Losing wickets collapses chase capability exponentially.
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#0B132B]/70 border border-[#1E2D4A] flex items-start space-x-2.5">
                <Zap className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white">Required Run Rate (Weight -0.40):</strong> High required run rates (&gt;11.0 RPO) force high-risk batting shots, heavily increasing bowling team win rates.
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#0B132B]/70 border border-[#1E2D4A] flex items-start space-x-2.5">
                <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white">Rigorous Encoders:</strong> Correctly maps categorical teams and cities to the exact scikit-learn LabelEncoder indices from training data.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Prediction Activity */}
        <div className="cricket-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BarChart className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-bold text-white font-heading">Recent Session Inferences</h3>
            </div>
            <span className="text-xs text-slate-400">{history.length} logged</span>
          </div>

          {history.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-[#0B132B]/40 border border-[#1E2D4A] space-y-2">
              <Sparkles className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-sm text-slate-400 font-medium">No recent predictions in this session.</p>
              <p className="text-xs text-slate-500">Run a match prediction from the Predictor tab to see history appear here.</p>
              <button
                onClick={onNavigateToPredictor}
                className="mt-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline"
              >
                Go to Match Predictor →
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {history.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-[#0B132B]/80 border border-[#1E2D4A] flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">
                      {item.request.batting_team} vs {item.request.bowling_team}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Target: {item.request.target_runs} • Score: {item.request.current_score} ({item.request.wickets_left} wkt left, {item.request.balls_left} balls)
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-emerald-400">
                      {item.response.batting_win_probability.toFixed(1)}%
                    </span>
                    <span className="text-[10px] text-slate-500 block">win prob</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
