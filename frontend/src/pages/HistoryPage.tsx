import React, { useState } from 'react';
import { History, Trash2, ArrowRight, Search, Clock } from 'lucide-react';
import type { HistoryItem, MatchPredictionRequest } from '../types';
import { api } from '../lib/api';

interface HistoryPageProps {
  history: HistoryItem[];
  onLoadMatch: (req: MatchPredictionRequest) => void;
  onClearHistory: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  history,
  onLoadMatch,
  onClearHistory,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [clearing, setClearing] = useState(false);

  const filteredHistory = history.filter((item) => {
    const q = searchTerm.toLowerCase();
    return (
      item.request.batting_team.toLowerCase().includes(q) ||
      item.request.bowling_team.toLowerCase().includes(q) ||
      item.request.city.toLowerCase().includes(q)
    );
  });

  const handleClear = async () => {
    if (window.confirm('Are you sure you want to clear your prediction history?')) {
      setClearing(true);
      try {
        await api.clearHistory();
        onClearHistory();
      } catch (err) {
        console.error('Failed to clear history:', err);
      } finally {
        setClearing(false);
      }
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
            <History className="w-3.5 h-3.5" />
            <span>Audit Log & Inferences</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white font-heading tracking-tight mt-1">
            Prediction History
          </h1>
          <p className="text-sm text-slate-400">
            Review past predictions made during this session or reload parameters back into the predictor.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={handleClear}
            disabled={clearing}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-950/40 text-rose-400 border border-rose-800/40 hover:bg-rose-900/40 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{clearing ? 'Clearing...' : 'Clear History'}</span>
          </button>
        )}
      </div>

      {/* Search Input */}
      {history.length > 0 && (
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Filter by team or venue..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0B132B] border border-[#243456] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      )}

      {/* History List */}
      {history.length === 0 ? (
        <div className="cricket-card p-12 text-center space-y-3">
          <Clock className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-300">No predictions recorded yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Whenever you run an IPL match prediction from the Predictor tab, it will automatically be archived here with all match context and log-odds contributions.
          </p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="cricket-card p-8 text-center text-xs text-slate-400">
          No matches found matching "{searchTerm}".
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHistory.map((item) => {
            const req = item.request;
            const res = item.response;
            const isBattingFavored = res.batting_win_probability >= res.bowling_win_probability;

            return (
              <div
                key={item.id}
                className="cricket-card p-5 hover:border-[#2D4268] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {req.batting_team} <span className="text-xs text-slate-400 font-normal">vs</span> {req.bowling_team}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0B132B] text-slate-400 border border-[#1E2D4A]">
                      {req.city}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {item.timestamp}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-mono">
                    <span>Target: <strong className="text-white">{req.target_runs}</strong></span>
                    <span>•</span>
                    <span>Score: <strong className="text-white">{req.current_score}</strong></span>
                    <span>•</span>
                    <span>Balls: <strong className="text-white">{req.balls_left}</strong> ({(req.balls_left / 6).toFixed(1)} ov)</span>
                    <span>•</span>
                    <span>Wickets: <strong className="text-white">{req.wickets_left}</strong>/10</span>
                    <span>•</span>
                    <span>RRR: <strong className="text-amber-400">{res.situation.required_run_rate.toFixed(2)}</strong></span>
                  </div>
                </div>

                <div className="flex items-center space-x-4 shrink-0">
                  <div className="text-right">
                    <div className="text-xs text-slate-400 font-medium">Predicted Probability</div>
                    <div className="flex items-baseline space-x-1.5 mt-0.5">
                      <span className={`text-xl font-mono font-extrabold ${isBattingFavored ? 'text-emerald-400' : 'text-slate-300'}`}>
                        {res.batting_win_probability.toFixed(1)}%
                      </span>
                      <span className="text-xs text-slate-500">/</span>
                      <span className={`text-xl font-mono font-extrabold ${!isBattingFavored ? 'text-cyan-400' : 'text-slate-300'}`}>
                        {res.bowling_win_probability.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => onLoadMatch(req)}
                    className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#0B132B] text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/10 transition-colors"
                  >
                    <span>Load Match</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
