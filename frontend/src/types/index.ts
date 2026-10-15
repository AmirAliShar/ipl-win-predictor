export interface MatchPredictionRequest {
  batting_team: string;
  bowling_team: string;
  city: string;
  target_runs: number;
  current_score: number;
  balls_left: number;
  wickets_left: number;
}

export interface MatchSituationSummary {
  runs_required: number;
  balls_remaining: number;
  overs_remaining: number;
  overs_completed: number;
  wickets_remaining: number;
  current_run_rate: number;
  required_run_rate: number;
  match_state: 'in_progress' | 'target_achieved' | 'all_out' | 'balls_exhausted' | 'tied';
}

export interface FeatureContribution {
  feature: string;
  label: string;
  value: number;
  coefficient: number;
  contribution: number;
  direction: 'favors_batting' | 'favors_bowling' | 'neutral';
}

export interface MatchPredictionResponse {
  batting_team: string;
  bowling_team: string;
  city: string;
  batting_win_probability: number;
  bowling_win_probability: number;
  situation: MatchSituationSummary;
  feature_contributions: FeatureContribution[];
  prediction_latency_ms: number;
  model_version: string;
  methodology_note: string;
}

export interface MetadataResponse {
  supported_teams: string[];
  supported_cities: string[];
  features_in_order: string[];
  model_type: string;
  sample_match: {
    batting_team: string;
    bowling_team: string;
    city: string;
    target_runs: number;
    current_score: number;
    balls_left: number;
    wickets_left: number;
  };
}

export interface ConfusionMatrixDetails {
  true_negative: number;
  false_positive: number;
  false_negative: number;
  true_positive: number;
}

export interface ModelEvaluationMetrics {
  evaluation_split: string;
  test_samples: number;
  train_samples: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  log_loss: number;
  brier_score: number;
  confusion_matrix: ConfusionMatrixDetails;
  baseline_majority_accuracy: number;
}

export interface FeatureImportanceItem {
  feature: string;
  coefficient: number;
  description: string;
}

export interface ModelInfoResponse {
  model_name: string;
  model_type: string;
  training_framework: string;
  features: FeatureImportanceItem[];
  intercept: number;
  evaluation: ModelEvaluationMetrics;
  limitations: string[];
  calibration_analysis: string;
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  request: MatchPredictionRequest;
  response: MatchPredictionResponse;
}

export interface HealthStatus {
  status: 'healthy' | 'degraded';
  model_status?: {
    loaded: boolean;
    model_type: string;
    feature_count: number;
  };
  version: string;
  error?: string;
}

export const TYPES_VERSION = '1.0.0';

