import React from 'react';
import { Cpu, Database, Award } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#1E2D4A] bg-[#060A16] text-slate-400 py-10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-2">
              <span className="text-xl">🏏</span>
              <span className="text-white font-bold tracking-tight text-lg font-heading">IPL Match Prediction & Analytics</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              A production-oriented cricket data science platform transforming raw match ball-by-ball events into real-time 2nd innings win probability distributions with interpretable log-odds feature attribution.
            </p>
            <div className="flex items-center space-x-4 pt-2 text-xs text-slate-500">
              <span>FastAPI Backend</span>
              <span>•</span>
              <span>Scikit-Learn ML</span>
              <span>•</span>
              <span>React & TypeScript</span>
              <span>•</span>
              <span>Trained on 68,206 Deliveries</span>
            </div>
          </div>

          {/* Architecture Pillars */}
          <div>
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">Model Pipeline</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center space-x-2">
                <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                <span>Logistic Regression (L2)</span>
              </li>
              <li className="flex items-center space-x-2">
                <Database className="w-3.5 h-3.5 text-cyan-400" />
                <span>Matches & Deliveries Schema</span>
              </li>
              <li className="flex items-center space-x-2">
                <Award className="w-3.5 h-3.5 text-yellow-400" />
                <span>ROC-AUC 0.8248 / Acc 74.1%</span>
              </li>
            </ul>
          </div>

          {/* Responsible AI Disclaimer */}
          <div>
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">Responsible AI Note</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Predictions are statistical expectations derived from historical IPL matches. In cricket, sudden shifts (wickets, dot-ball pressure, individual brilliance) produce non-deterministic outcomes.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-[#16223B] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} IPL Match Predictor Platform. Built for Data Science & AI Engineer Portfolio.</p>
          <p className="mt-2 sm:mt-0">Production REST API on port 8000</p>
        </div>
      </div>
    </footer>
  );
};
