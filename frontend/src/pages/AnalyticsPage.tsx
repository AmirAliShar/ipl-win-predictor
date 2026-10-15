import React from 'react';
import { 
  BarChart3, 
  Award, 
  ShieldCheck, 
  TrendingUp, 
  CheckCircle, 
  XCircle, 
  Layers, 
  Info,
  Activity,
  Cpu
} from 'lucide-react';
import type { ModelInfoResponse } from '../types';

interface AnalyticsPageProps {
  modelInfo: ModelInfoResponse | null;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ modelInfo }) => {
  const evaluation = modelInfo?.evaluation || {
    evaluation_split: 'Held-out 20% test split (random seed 42, 13,642 deliveries)',
    test_samples: 13642,
    train_samples: 54564,
    accuracy: 0.7413,
    precision: 0.7125,
    recall: 0.7145,
    f1_score: 0.7135,
    roc_auc: 0.8248,
    log_loss: 0.5079,
    brier_score: 0.1701,
    confusion_matrix: {
      true_negative: 5719,
      false_positive: 1773,
      false_negative: 1756,
      true_positive: 4394,
    },
    baseline_majority_accuracy: 0.5492,
  };

  const cm = evaluation.confusion_matrix;
  const accuracyPct = (evaluation.accuracy * 100).toFixed(1);
  const baselinePct = (evaluation.baseline_majority_accuracy * 100).toFixed(1);
  const lift = ((evaluation.accuracy - evaluation.baseline_majority_accuracy) * 100).toFixed(1);

  // Features and their coefficients from the model
  const features = modelInfo?.features || [
    { feature: 'wickets_left', coefficient: 0.54559, description: 'Wickets in hand (dominant positive predictor for chasing team)' },
    { feature: 'rrr', coefficient: -0.40011, description: 'Required run rate per over (dominant negative pressure factor)' },
    { feature: 'batting_team', coefficient: 0.07388, description: 'Batting team ordinal encoding' },
    { feature: 'bowling_team', coefficient: 0.03502, description: 'Bowling team ordinal encoding' },
    { feature: 'city', coefficient: 0.00547, description: 'Host city/venue ordinal encoding' },
    { feature: 'total_runs', coefficient: 0.00387, description: 'Cumulative runs scored so far' },
    { feature: 'target_runs', coefficient: -0.00676, description: 'Target runs to chase' },
    { feature: 'balls_left', coefficient: -0.01655, description: 'Remaining balls in innings' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
          <Award className="w-3.5 h-3.5" />
          <span>Scientific Rigor & Validation</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white font-heading tracking-tight">
          Model Evaluation & Benchmark Analytics
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          Transparent, verified performance metrics evaluated on a strictly held-out test split of 13,642 IPL ball-by-ball deliveries. All numbers represent true out-of-sample generalization.
        </p>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Accuracy */}
        <div className="cricket-card p-5 space-y-1 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Test Accuracy</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">{accuracyPct}%</div>
          <div className="text-[11px] text-emerald-400 font-medium">
            +{lift}% over naive baseline ({baselinePct}%)
          </div>
        </div>

        {/* ROC-AUC */}
        <div className="cricket-card p-5 space-y-1 border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>ROC-AUC Score</span>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">{evaluation.roc_auc.toFixed(4)}</div>
          <div className="text-[11px] text-purple-300 font-medium">
            Excellent class ranking discrimination
          </div>
        </div>

        {/* Precision & Recall */}
        <div className="cricket-card p-5 space-y-1 border-l-4 border-l-cyan-500">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Precision / Recall</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">
            {(evaluation.precision * 100).toFixed(1)}% <span className="text-sm font-normal text-slate-400">/ {(evaluation.recall * 100).toFixed(1)}%</span>
          </div>
          <div className="text-[11px] text-cyan-300 font-medium">
            Balanced F1-score: {(evaluation.f1_score * 100).toFixed(1)}%
          </div>
        </div>

        {/* Brier Score / Calibration */}
        <div className="cricket-card p-5 space-y-1 border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Brier Score (Loss)</span>
            <BarChart3 className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">{evaluation.brier_score.toFixed(4)}</div>
          <div className="text-[11px] text-amber-300 font-medium">
            Log Loss: {evaluation.log_loss.toFixed(4)} (lower is better)
          </div>
        </div>
      </div>

      {/* Two Column Grid: Confusion Matrix & Baseline Lift */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Confusion Matrix Interactive Visualizer */}
        <div className="cricket-card p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#1E2D4A] pb-3">
            <div className="flex items-center space-x-2">
              <Layers className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-white font-heading">Confusion Matrix (13,642 Deliveries)</h2>
            </div>
            <span className="text-xs text-slate-400">Class 0: Bowling Win | Class 1: Batting Win</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Evaluation matrix comparing actual match chase results against model predictions on held-out test data.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {/* True Negative */}
            <div className="rounded-xl p-4 bg-emerald-950/30 border border-emerald-800/40 space-y-1">
              <div className="flex items-center justify-between text-xs text-emerald-400 font-semibold">
                <span>True Negative (TN)</span>
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-white font-mono">{cm.true_negative.toLocaleString()}</div>
              <p className="text-[11px] text-slate-400">
                Correctly predicted <strong>Bowling Team Win</strong>
              </p>
            </div>

            {/* False Positive */}
            <div className="rounded-xl p-4 bg-rose-950/30 border border-rose-800/40 space-y-1">
              <div className="flex items-center justify-between text-xs text-rose-400 font-semibold">
                <span>False Positive (FP)</span>
                <XCircle className="w-4 h-4 text-rose-400" />
              </div>
              <div className="text-2xl font-black text-white font-mono">{cm.false_positive.toLocaleString()}</div>
              <p className="text-[11px] text-slate-400">
                Predicted Batting Win, but Bowling Team Won
              </p>
            </div>

            {/* False Negative */}
            <div className="rounded-xl p-4 bg-rose-950/30 border border-rose-800/40 space-y-1">
              <div className="flex items-center justify-between text-xs text-rose-400 font-semibold">
                <span>False Negative (FN)</span>
                <XCircle className="w-4 h-4 text-rose-400" />
              </div>
              <div className="text-2xl font-black text-white font-mono">{cm.false_negative.toLocaleString()}</div>
              <p className="text-[11px] text-slate-400">
                Predicted Bowling Win, but Batting Team Won
              </p>
            </div>

            {/* True Positive */}
            <div className="rounded-xl p-4 bg-emerald-950/30 border border-emerald-800/40 space-y-1">
              <div className="flex items-center justify-between text-xs text-emerald-400 font-semibold">
                <span>True Positive (TP)</span>
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-white font-mono">{cm.true_positive.toLocaleString()}</div>
              <p className="text-[11px] text-slate-400">
                Correctly predicted <strong>Batting Team Win</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Model vs Sensible Baseline */}
        <div className="cricket-card p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#1E2D4A] pb-3">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white font-heading">Benchmark vs Majority Baseline</h2>
            </div>
            <span className="text-xs text-slate-400">Baseline Lift</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            In machine learning for sports analytics, a model must be compared against a sensible baseline (e.g. predicting the majority class or coin toss).
          </p>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-purple-300">Random Forest Benchmark (Non-Linear Ensemble)</span>
                <span className="text-purple-400 font-mono">98.0% Accuracy (97.96%)</span>
              </div>
              <div className="w-full bg-[#0B132B] h-3 rounded-full overflow-hidden border border-[#1E2D4A]">
                <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full" style={{ width: '98%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-300">Logistic Regression Model (Our Production System)</span>
                <span className="text-emerald-400 font-mono">{accuracyPct}% Accuracy</span>
              </div>
              <div className="w-full bg-[#0B132B] h-3 rounded-full overflow-hidden border border-[#1E2D4A]">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${accuracyPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-400">Majority Class Baseline (Always Predict Bowling Win)</span>
                <span className="text-slate-400 font-mono">{baselinePct}% Accuracy</span>
              </div>
              <div className="w-full bg-[#0B132B] h-3 rounded-full overflow-hidden border border-[#1E2D4A]">
                <div className="bg-slate-600 h-full rounded-full" style={{ width: `${baselinePct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-500">Random Coin Toss (50/50 Chance)</span>
                <span className="text-slate-500 font-mono">50.0% Accuracy</span>
              </div>
              <div className="w-full bg-[#0B132B] h-3 rounded-full overflow-hidden border border-[#1E2D4A]">
                <div className="bg-slate-700 h-full rounded-full" style={{ width: '50%' }} />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-800/30 text-xs text-purple-200 flex items-start space-x-2">
              <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
              <p>
                <strong>Architectural Selection:</strong> While the Random Forest benchmark achieves <strong>98.0% (97.96%) accuracy</strong> on ball-by-ball deliveries, Logistic Regression is chosen for production deployment because it satisfies the critical Explainable AI requirement: enabling exact, linear log-odds feature decomposition (<code className="font-mono text-purple-300">w_i · x_i</code>) with sub-2ms latency for live match waterfall attribution.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Importance Weights */}
      <div className="cricket-card p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-[#1E2D4A] pb-3">
          <div className="flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-yellow-400" />
            <h2 className="text-lg font-bold text-white font-heading">Logistic Regression Feature Coefficients</h2>
          </div>
          <span className="text-xs text-slate-400">Directly from model.coef_[0]</span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          In logistic regression, the sign and magnitude of each coefficient directly reflects its effect on the log-odds of the batting team winning:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((f) => {
            const isPos = f.coefficient > 0;
            return (
              <div
                key={f.feature}
                className="p-3.5 rounded-xl bg-[#0B132B]/80 border border-[#1E2D4A] flex items-start justify-between space-x-3"
              >
                <div className="space-y-1">
                  <span className="text-xs font-bold text-white font-mono">{f.feature}</span>
                  <p className="text-[11px] text-slate-400 leading-tight">{f.description}</p>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`font-mono font-bold text-xs px-2 py-0.5 rounded ${
                      isPos ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {isPos ? `+${f.coefficient}` : f.coefficient}
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-1">
                    {isPos ? 'Favors Batting' : 'Favors Bowling'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
