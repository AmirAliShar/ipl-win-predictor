import React, { useState, useEffect, useMemo } from 'react';
import { 
  Play, 
  RotateCcw, 
  AlertTriangle, 
  MapPin, 
  Sparkles, 
  Activity,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import type { MatchPredictionRequest, MatchPredictionResponse, MetadataResponse } from '../types';
import { api } from '../lib/api';
import { WinProbabilityCard } from '../components/WinProbabilityCard';
import { MatchSituationBar } from '../components/MatchSituationBar';
import { FeatureContributionCard } from '../components/FeatureContributionCard';

interface PredictorPageProps {
  metadata: MetadataResponse | null;
  initialData?: MatchPredictionRequest | null;
  onPredictionSuccess?: (res: MatchPredictionResponse) => void;
}

export const PredictorPage: React.FC<PredictorPageProps> = ({
  metadata,
  initialData,
  onPredictionSuccess,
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

  const cities = metadata?.supported_cities || [
    'Ahmedabad', 'Bangalore', 'Bengaluru', 'Chandigarh', 'Chennai', 
    'Delhi', 'Dharamsala', 'Dubai', 'Hyderabad', 'Jaipur', 'Kolkata', 
    'Lucknow', 'Mohali', 'Mumbai', 'Pune', 'Visakhapatnam'
  ];

  // Form states
  const [battingTeam, setBattingTeam] = useState<string>(initialData?.batting_team || 'Royal Challengers Bengaluru');
  const [bowlingTeam, setBowlingTeam] = useState<string>(initialData?.bowling_team || 'Chennai Super Kings');
  const [city, setCity] = useState<string>(initialData?.city || 'Bengaluru');
  const [targetRuns, setTargetRuns] = useState<number>(initialData?.target_runs || 185);
  const [currentScore, setCurrentScore] = useState<number>(initialData?.current_score || 115);
  const [ballsLeft, setBallsLeft] = useState<number>(initialData?.balls_left || 42);
  const [wicketsLeft, setWicketsLeft] = useState<number>(initialData?.wickets_left || 7);

  // Status states
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<MatchPredictionResponse | null>(null);

  // Sync initialData if passed
  useEffect(() => {
    if (initialData) {
      setBattingTeam(initialData.batting_team);
      setBowlingTeam(initialData.bowling_team);
      setCity(initialData.city);
      setTargetRuns(initialData.target_runs);
      setCurrentScore(initialData.current_score);
      setBallsLeft(initialData.balls_left);
      setWicketsLeft(initialData.wickets_left);
    }
  }, [initialData]);

  // Live situation preview calculations
  const runsRequired = Math.max(0, targetRuns - currentScore);
  const ballsBowled = 120 - ballsLeft;
  const currentRunRate = ballsBowled > 0 ? (currentScore * 6) / ballsBowled : 0;
  const requiredRunRate = ballsLeft > 0 ? (runsRequired * 6) / ballsLeft : 0;

  // Validation
  const validationError = useMemo(() => {
    if (battingTeam === bowlingTeam) {
      return 'Batting team and bowling team cannot be the same franchise.';
    }
    if (targetRuns <= 0) {
      return 'Target runs must be greater than 0.';
    }
    if (currentScore < 0) {
      return 'Current score cannot be negative.';
    }
    if (ballsLeft < 0 || ballsLeft > 120) {
      return 'Balls left must be between 0 and 120.';
    }
    if (wicketsLeft < 0 || wicketsLeft > 10) {
      return 'Wickets left must be between 0 and 10.';
    }
    if (ballsLeft === 120 && currentScore > 0) {
      return 'If 120 balls remain (start of 2nd innings), current score must be 0.';
    }
    if (ballsLeft === 120 && wicketsLeft < 10) {
      return 'If 120 balls remain, wickets in hand must be 10.';
    }
    return null;
  }, [battingTeam, bowlingTeam, targetRuns, currentScore, ballsLeft, wicketsLeft]);

  // Handle Preset Match Scenarios
  const loadScenario = (type: string) => {
    setError(null);
    switch (type) {
      case 'tight_finish':
        setBattingTeam('Chennai Super Kings');
        setBowlingTeam('Mumbai Indians');
        setCity('Mumbai');
        setTargetRuns(178);
        setCurrentScore(155);
        setBallsLeft(12);
        setWicketsLeft(5);
        break;
      case 'comfortable_chase':
        setBattingTeam('Kolkata Knight Riders');
        setBowlingTeam('Rajasthan Royals');
        setCity('Kolkata');
        setTargetRuns(160);
        setCurrentScore(112);
        setBallsLeft(48);
        setWicketsLeft(8);
        break;
      case 'death_overs_pressure':
        setBattingTeam('Royal Challengers Bengaluru');
        setBowlingTeam('Sunrisers Hyderabad');
        setCity('Bengaluru');
        setTargetRuns(215);
        setCurrentScore(145);
        setBallsLeft(24);
        setWicketsLeft(4);
        break;
      case 'target_won':
        setBattingTeam('Gujarat Titans');
        setBowlingTeam('Delhi Capitals');
        setCity('Ahmedabad');
        setTargetRuns(170);
        setCurrentScore(171);
        setBallsLeft(8);
        setWicketsLeft(6);
        break;
      default:
        break;
    }
  };

  const handleReset = () => {
    setBattingTeam('Royal Challengers Bengaluru');
    setBowlingTeam('Chennai Super Kings');
    setCity('Bengaluru');
    setTargetRuns(185);
    setCurrentScore(115);
    setBallsLeft(42);
    setWicketsLeft(7);
    setError(null);
    setPrediction(null);
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError(null);

    const payload: MatchPredictionRequest = {
      batting_team: battingTeam,
      bowling_team: bowlingTeam,
      city,
      target_runs: targetRuns,
      current_score: currentScore,
      balls_left: ballsLeft,
      wickets_left: wicketsLeft,
    };

    try {
      const res = await api.predictMatch(payload);
      setPrediction(res);
      if (onPredictionSuccess) {
        onPredictionSuccess(res);
      }
      // Scroll to results smoothly
      setTimeout(() => {
        const el = document.getElementById('prediction-results-view');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } catch (err: any) {
      setError(err.message || 'Failed to generate prediction from backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Interactive Inference Workspace</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white font-heading tracking-tight">
          Live Match Outcome Predictor
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          Configure the active second innings match state. Adjust the target, current runs, balls remaining, and wickets in hand to compute the probabilistic outcome via verified Scikit-Learn inference.
        </p>
      </div>

      {/* Scenario Presets Bar */}
      <div className="cricket-card p-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold text-slate-300">Quick Match Scenarios:</span>
          <span>Click to populate match parameters</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => loadScenario('tight_finish')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0B132B] text-slate-300 hover:text-white border border-[#1E2D4A] hover:border-emerald-500/50 transition-colors"
          >
            ⚡ Nail-Biter (23 off 12 balls, 5 wkts)
          </button>
          <button
            type="button"
            onClick={() => loadScenario('comfortable_chase')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0B132B] text-slate-300 hover:text-white border border-[#1E2D4A] hover:border-emerald-500/50 transition-colors"
          >
            🟢 Controlled Chase (48 off 48 balls, 8 wkts)
          </button>
          <button
            type="button"
            onClick={() => loadScenario('death_overs_pressure')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0B132B] text-slate-300 hover:text-white border border-[#1E2D4A] hover:border-emerald-500/50 transition-colors"
          >
            🔥 Severe Pressure (70 off 24 balls, 4 wkts)
          </button>
          <button
            type="button"
            onClick={() => loadScenario('target_won')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0B132B] text-slate-300 hover:text-white border border-[#1E2D4A] hover:border-emerald-500/50 transition-colors"
          >
            🎉 Boundary Terminal Case (Target Reached)
          </button>
        </div>
      </div>

      {/* Prediction Form */}
      <form onSubmit={handlePredict} className="cricket-card p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-[#1E2D4A] pb-4">
          <div className="flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white font-heading">Match State Parameters</h2>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center space-x-1 text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Form</span>
          </button>
        </div>

        {/* Team and City Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Batting Team */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Batting Team (Chasing)</span>
              <span className="text-[10px] text-emerald-400">2nd Innings</span>
            </label>
            <select
              value={battingTeam}
              onChange={(e) => setBattingTeam(e.target.value)}
              className="w-full bg-[#0B132B] border border-[#243456] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
            >
              {teams.map((t) => (
                <option key={t} value={t} disabled={t === bowlingTeam}>
                  {t} {t === bowlingTeam ? '(Defending)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Bowling Team */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Bowling Team (Defending)</span>
              <span className="text-[10px] text-cyan-400">1st Innings Scorer</span>
            </label>
            <select
              value={bowlingTeam}
              onChange={(e) => setBowlingTeam(e.target.value)}
              className="w-full bg-[#0B132B] border border-[#243456] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
            >
              {teams.map((t) => (
                <option key={t} value={t} disabled={t === battingTeam}>
                  {t} {t === battingTeam ? '(Chasing)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Venue / City */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Match Venue / City</span>
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-[#0B132B] border border-[#243456] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quantitative Match Parameters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
          {/* Target Runs */}
          <div className="bg-[#0B132B]/80 rounded-xl p-4 border border-[#1E2D4A] space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Target Runs</span>
              <span className="text-[10px] text-slate-500">1st Innings + 1</span>
            </div>
            <input
              type="number"
              min={1}
              max={350}
              value={targetRuns}
              onChange={(e) => setTargetRuns(parseInt(e.target.value) || 0)}
              className="w-full bg-[#16223B] border border-[#243456] rounded-lg px-3 py-2 text-xl font-bold font-mono text-white focus:outline-none focus:border-emerald-500"
            />
            <div className="text-[11px] text-slate-400">
              Chasing <strong className="text-white">{targetRuns}</strong> to win
            </div>
          </div>

          {/* Current Score */}
          <div className="bg-[#0B132B]/80 rounded-xl p-4 border border-[#1E2D4A] space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Current Score</span>
              <span className="text-[10px] text-emerald-400">Total Scored</span>
            </div>
            <input
              type="number"
              min={0}
              max={350}
              value={currentScore}
              onChange={(e) => setCurrentScore(parseInt(e.target.value) || 0)}
              className="w-full bg-[#16223B] border border-[#243456] rounded-lg px-3 py-2 text-xl font-bold font-mono text-white focus:outline-none focus:border-emerald-500"
            />
            <div className="text-[11px] text-slate-400">
              Runs Needed: <strong className="text-emerald-400">{runsRequired}</strong>
            </div>
          </div>

          {/* Balls Remaining Slider */}
          <div className="bg-[#0B132B]/80 rounded-xl p-4 border border-[#1E2D4A] space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Balls Left</span>
              <span className="font-mono font-bold text-white text-sm">{ballsLeft}</span>
            </div>
            <input
              type="range"
              min={0}
              max={120}
              step={1}
              value={ballsLeft}
              onChange={(e) => setBallsLeft(parseInt(e.target.value))}
              className="w-full h-2 bg-[#16223B] rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0 (Over 20)</span>
              <span>{(ballsLeft / 6).toFixed(1)} ov left</span>
              <span>120 (0.0 ov)</span>
            </div>
          </div>

          {/* Wickets Remaining Slider */}
          <div className="bg-[#0B132B]/80 rounded-xl p-4 border border-[#1E2D4A] space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Wickets in Hand</span>
              <span className="font-mono font-bold text-emerald-400 text-sm">{wicketsLeft} / 10</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={1}
              value={wicketsLeft}
              onChange={(e) => setWicketsLeft(parseInt(e.target.value))}
              className="w-full h-2 bg-[#16223B] rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0 (All Out)</span>
              <span>{10 - wicketsLeft} down</span>
              <span>10 (None out)</span>
            </div>
          </div>
        </div>

        {/* Live Equation Bar */}
        <div className="p-4 rounded-xl bg-[#091122] border border-[#1C2C4E] flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-300 font-semibold">Live Chase Equation:</span>
            <span className="text-white font-mono font-bold">
              {runsRequired} runs required from {ballsLeft} balls ({(ballsLeft / 6).toFixed(1)} overs) with {wicketsLeft} wickets remaining
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <div>
              <span className="text-slate-400">CRR: </span>
              <span className="font-mono font-semibold text-slate-200">{currentRunRate.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-slate-400">RRR: </span>
              <span className={`font-mono font-bold ${requiredRunRate > 11 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {requiredRunRate.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Validation Error Banner */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/50 flex items-start space-x-3 text-rose-300 text-xs animate-shake">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <strong className="font-semibold block text-white">Validation Error</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={loading || !!validationError}
            className={`w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3.5 rounded-xl font-bold text-sm transition-all ${
              loading || !!validationError
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-60'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 hover:scale-101'
            }`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>Computing Win Probabilities...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Predict Match Outcome</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Results View */}
      {prediction && (
        <div id="prediction-results-view" className="space-y-6 pt-4 animate-fadeIn">
          <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4" />
            <span>Prediction Generated Successfully</span>
          </div>

          {/* Match Situation Metrics */}
          <MatchSituationBar
            situation={prediction.situation}
            targetRuns={targetRuns}
            currentScore={currentScore}
          />

          {/* Win Probability Dual Card */}
          <WinProbabilityCard prediction={prediction} />

          {/* Explainability Log-Odds Breakdown */}
          {prediction.feature_contributions && prediction.feature_contributions.length > 0 && (
            <FeatureContributionCard
              contributions={prediction.feature_contributions}
              battingTeam={prediction.batting_team}
              bowlingTeam={prediction.bowling_team}
            />
          )}
        </div>
      )}
    </div>
  );
};
