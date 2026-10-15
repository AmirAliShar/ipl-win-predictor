import React from 'react';
import { 
  Brain, 
  AlertTriangle, 
  FileCode2, 
  Database, 
  Layers, 
  ShieldAlert
} from 'lucide-react';
import type { ModelInfoResponse } from '../types';

interface ModelInfoPageProps {
  modelInfo: ModelInfoResponse | null;
}

export const ModelInfoPage: React.FC<ModelInfoPageProps> = ({ modelInfo: _modelInfo }) => {
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
          <Brain className="w-3.5 h-3.5" />
          <span>System Architecture & Data Science Documentation</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white font-heading tracking-tight">
          Machine Learning Model & Architecture
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          Comprehensive documentation of the machine learning pipeline, training dataset, mathematical formulations, critical bug corrections from the legacy prototype, and model limitations.
        </p>
      </div>

      {/* Critical Discovery & Bug Fix Card */}
      <div className="cricket-card p-6 border-l-4 border-l-amber-500 space-y-4 bg-gradient-to-r from-amber-950/20 via-[#16223B] to-[#16223B]">
        <div className="flex items-center space-x-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white font-heading">
            Critical Bug Discovery & Correction in Legacy Streamlit Prototype
          </h2>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          During code inspection of the original Streamlit application (<code className="text-amber-300 font-mono">08b_IPL.py</code>) and the training notebook (<code className="text-amber-300 font-mono">08_IPL_cricket_data_analysis.ipynb</code>), we uncovered a severe data pipeline discrepancy that corrupted predictions:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
          <div className="p-3.5 rounded-xl bg-[#0B132B]/90 border border-rose-800/40 space-y-1.5">
            <div className="flex items-center space-x-1.5 font-bold text-rose-400">
              <span>❌ Legacy Flawed Approach (Streamlit)</span>
            </div>
            <p className="text-slate-400">
              The legacy app assigned arbitrary sequential integers to teams and cities (<code className="font-mono text-slate-300">teams = {'{team: idx for idx, team in enumerate(selected_team)}'}</code>). Because <code className="font-mono text-slate-300">'Deccan Chargers'</code> and <code className="font-mono text-slate-300">'Delhi Daredevils'</code> were omitted, every team after index 0 was assigned an invalid numeric index (e.g., Delhi Capitals became 1 instead of 2, Gujarat Titans 2 instead of 4, KKR 3 instead of 5).
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0B132B]/90 border border-emerald-800/40 space-y-1.5">
            <div className="flex items-center space-x-1.5 font-bold text-emerald-400">
              <span>✅ Corrected Pipeline (Our Platform)</span>
            </div>
            <p className="text-slate-400">
              Our FastAPI service preserves the exact 12-class alphabetized <code className="font-mono text-emerald-300">LabelEncoder</code> mapping fitted in the training notebook. Each team and city maps precisely to its true model coefficient weights, restoring full mathematical fidelity to the trained weights.
            </p>
          </div>
        </div>
      </div>

      {/* Model Formulation & Mathematics */}
      <div className="cricket-card p-6 space-y-4">
        <div className="flex items-center space-x-2 border-b border-[#1E2D4A] pb-3">
          <Layers className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-bold text-white font-heading">Mathematical Formulation</h2>
        </div>

        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            The model is a <strong>Binary Logistic Regression</strong> classifier with L2 regularization penalty (<code className="font-mono text-emerald-400">sklearn.linear_model.LogisticRegression</code>).
          </p>
          <div className="p-4 rounded-xl bg-[#0B132B] border border-[#1E2D4A] font-mono text-center text-sm text-emerald-400 overflow-x-auto">
            P(Batting Win | X) = σ(z) = 1 / (1 + e<sup>-z</sup>)
          </div>
          <div className="p-4 rounded-xl bg-[#0B132B] border border-[#1E2D4A] font-mono text-xs text-slate-300 overflow-x-auto space-y-1">
            <p className="text-slate-400 font-sans font-semibold mb-1">Log-odds Equation:</p>
            <p>z = 0.09669 + (0.07388 × Batting) + (0.03502 × Bowling) + (0.00547 × City)</p>
            <p>- (0.00676 × Target) - (0.01655 × BallsLeft) + (0.54559 × WicketsLeft)</p>
            <p>+ (0.00387 × TotalRuns) - (0.40011 × RequiredRunRate)</p>
          </div>
          <p>
            The training target variable <code className="font-mono text-white">result</code> was generated via:
            <code className="block p-2.5 rounded-lg bg-[#0B132B] border border-[#1E2D4A] font-mono text-slate-300 mt-1">
              result = 1 if batting_team == winner else 0
            </code>
            This formally proves that <strong>Class 1 corresponds to Batting Team Win</strong>, while <strong>Class 0 corresponds to Bowling Team Win</strong> (<code className="font-mono text-slate-300">predict_proba()[0][1]</code> = Batting Win, <code className="font-mono text-slate-300">predict_proba()[0][0]</code> = Bowling Win).
          </p>
        </div>
      </div>

      {/* Feature Glossary */}
      <div className="cricket-card p-6 space-y-4">
        <div className="flex items-center space-x-2 border-b border-[#1E2D4A] pb-3">
          <FileCode2 className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white font-heading">Feature Dictionary & Engineering</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B132B] text-slate-400 uppercase tracking-wider text-[11px] border-b border-[#1E2D4A]">
              <tr>
                <th className="p-3">Feature Name</th>
                <th className="p-3">Type</th>
                <th className="p-3">Coefficient</th>
                <th className="p-3">Description & Calculation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A] text-slate-300">
              <tr>
                <td className="p-3 font-mono font-bold text-white">batting_team</td>
                <td className="p-3 text-slate-400">Categorical (Encoded)</td>
                <td className="p-3 font-mono text-emerald-400">+0.07388</td>
                <td className="p-3">Franchise chasing in the second innings (0 to 11).</td>
              </tr>
              <tr>
                <td className="p-3 font-mono font-bold text-white">bowling_team</td>
                <td className="p-3 text-slate-400">Categorical (Encoded)</td>
                <td className="p-3 font-mono text-emerald-400">+0.03502</td>
                <td className="p-3">Franchise defending the target set in 1st innings.</td>
              </tr>
              <tr>
                <td className="p-3 font-mono font-bold text-white">city</td>
                <td className="p-3 text-slate-400">Categorical (Encoded)</td>
                <td className="p-3 font-mono text-emerald-400">+0.00547</td>
                <td className="p-3">Match host city (32 venue categories).</td>
              </tr>
              <tr>
                <td className="p-3 font-mono font-bold text-white">target_runs</td>
                <td className="p-3 text-slate-400">Integer</td>
                <td className="p-3 font-mono text-rose-400">-0.00676</td>
                <td className="p-3">First innings score + 1 (runs needed to win).</td>
              </tr>
              <tr>
                <td className="p-3 font-mono font-bold text-white">balls_left</td>
                <td className="p-3 text-slate-400">Integer</td>
                <td className="p-3 font-mono text-rose-400">-0.01655</td>
                <td className="p-3">Remaining legal balls in second innings (120 - balls bowled).</td>
              </tr>
              <tr>
                <td className="p-3 font-mono font-bold text-white">wickets_left</td>
                <td className="p-3 text-slate-400">Integer</td>
                <td className="p-3 font-mono text-emerald-400 font-bold">+0.54559</td>
                <td className="p-3 font-medium text-emerald-300">Wickets in hand (10 - wickets lost). Dominant positive predictor.</td>
              </tr>
              <tr>
                <td className="p-3 font-mono font-bold text-white">total_runs</td>
                <td className="p-3 text-slate-400">Integer</td>
                <td className="p-3 font-mono text-emerald-400">+0.00387</td>
                <td className="p-3">Cumulative runs scored so far by batting team.</td>
              </tr>
              <tr>
                <td className="p-3 font-mono font-bold text-white">rrr</td>
                <td className="p-3 text-slate-400">Float</td>
                <td className="p-3 font-mono text-rose-400 font-bold">-0.40011</td>
                <td className="p-3 font-medium text-rose-300">Required run rate: (runs_required × 6) / balls_left. Dominant pressure factor.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Dataset & Scope */}
      <div className="cricket-card p-6 space-y-4">
        <div className="flex items-center space-x-2 border-b border-[#1E2D4A] pb-3">
          <Database className="w-5 h-5 text-purple-400" />
          <h2 className="text-lg font-bold text-white font-heading">Training Dataset & Extraction Scope</h2>
        </div>

        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <p>
            The training pipeline ingested <code className="font-mono text-slate-300">matches.csv</code> (1,095 IPL matches) and <code className="font-mono text-slate-300">deliveries.csv</code> (260,920 ball-by-ball records).
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li>
              <strong className="text-slate-200">2nd Innings Filter:</strong> Only 2nd innings run chases are considered (<code className="font-mono text-slate-300">inning == 2</code>).
            </li>
            <li>
              <strong className="text-slate-200">Active State Filter:</strong> Deliveries where the target was already achieved or runs left were negative were filtered out (<code className="font-mono text-slate-300">runs_left &gt; 0</code>).
            </li>
            <li>
              <strong className="text-slate-200">Franchise Filtering:</strong> Data was filtered to the 10 modern franchises plus legacy predecessors (Deccan Chargers mapped to Sunrisers, Delhi Daredevils mapped to Delhi Capitals).
            </li>
            <li>
              <strong className="text-slate-200">Final Training Rows:</strong> Exactly 68,206 delivery states across IPL seasons.
            </li>
          </ul>
        </div>
      </div>

      {/* Limitations & Calibration */}
      <div className="cricket-card p-6 space-y-4 border-l-4 border-l-blue-500">
        <div className="flex items-center space-x-2 border-b border-[#1E2D4A] pb-3">
          <ShieldAlert className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold text-white font-heading">Model Limitations & Calibration Analysis</h2>
        </div>

        <div className="space-y-2 text-xs text-slate-300 leading-relaxed">
          <p>
            While the model achieves a <strong>74.13% accuracy</strong> and <strong>0.8248 ROC-AUC</strong>, users and stakeholders should understand its technical limitations:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
            <li>
              <strong className="text-slate-200">No Batter/Bowler Micro-Matchups:</strong> The model does not take into account which specific batter is on strike (e.g. MS Dhoni or Virat Kohli) or which bowler is bowling the over (e.g. Jasprit Bumrah).
            </li>
            <li>
              <strong className="text-slate-200">Linear Boundary in Extreme Death Overs:</strong> In the final 6 balls, win probability becomes highly non-linear depending on boundary hitting capability.
            </li>
            <li>
              <strong className="text-slate-200">Weather & DLS Par Score:</strong> Matches interrupted by rain or modified under Duckworth-Lewis-Stern are not explicitly re-weighted.
            </li>
            <li>
              <strong className="text-slate-200">No Live Telemetry Claims:</strong> This platform is a probabilistic decision-support and analysis tool; it does not claim to stream unofficial live match video or real-time stadium sensors.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
