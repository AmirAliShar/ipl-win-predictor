from pydantic import BaseModel, Field, model_validator
from typing import List, Dict, Optional, Any


class MatchPredictionRequest(BaseModel):
    batting_team: str = Field(..., description="Name of the team currently batting in the 2nd innings")
    bowling_team: str = Field(..., description="Name of the team defending the target in the 2nd innings")
    city: str = Field(..., description="Host city/venue of the match")
    target_runs: int = Field(..., ge=1, le=350, description="Target score set by bowling team in 1st innings")
    current_score: int = Field(..., ge=0, le=350, description="Runs scored so far by batting team in 2nd innings")
    balls_left: int = Field(..., ge=0, le=120, description="Legal balls remaining in the 2nd innings (0 to 120)")
    wickets_left: int = Field(..., ge=0, le=10, description="Wickets in hand for the batting team (0 to 10)")

    @model_validator(mode="after")
    def validate_match_parameters(self) -> "MatchPredictionRequest":
        if self.batting_team == self.bowling_team:
            raise ValueError("Batting team and bowling team cannot be the same.")
        
        balls_bowled = 120 - self.balls_left
        # If no balls have been bowled yet (start of 2nd innings)
        if balls_bowled == 0:
            if self.current_score > 0:
                raise ValueError("Current score must be 0 if 120 balls remain (innings has not started).")
            if self.wickets_left < 10:
                raise ValueError("Wickets remaining must be 10 if 120 balls remain (no balls bowled yet).")
                
        return self


class FeatureContribution(BaseModel):
    feature: str
    label: str
    value: float
    coefficient: float
    contribution: float
    direction: str  # "favors_batting" | "favors_bowling" | "neutral"


class MatchSituationSummary(BaseModel):
    runs_required: int
    balls_remaining: int
    overs_remaining: float
    overs_completed: float
    wickets_remaining: int
    current_run_rate: float
    required_run_rate: float
    match_state: str  # "in_progress", "target_achieved", "all_out", "balls_exhausted", "tied"


class MatchPredictionResponse(BaseModel):
    batting_team: str
    bowling_team: str
    city: str
    batting_win_probability: float  # Percentage (0-100)
    bowling_win_probability: float  # Percentage (0-100)
    situation: MatchSituationSummary
    feature_contributions: List[FeatureContribution]
    prediction_latency_ms: float
    model_version: str
    methodology_note: str


class MetadataResponse(BaseModel):
    supported_teams: List[str]
    supported_cities: List[str]
    features_in_order: List[str]
    model_type: str
    sample_match: Dict[str, Any]


class ConfusionMatrixDetails(BaseModel):
    true_negative: int
    false_positive: int
    false_negative: int
    true_positive: int


class ModelEvaluationMetrics(BaseModel):
    evaluation_split: str
    test_samples: int
    train_samples: int
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    roc_auc: float
    log_loss: float
    brier_score: float
    confusion_matrix: ConfusionMatrixDetails
    baseline_majority_accuracy: float


class FeatureImportanceItem(BaseModel):
    feature: str
    coefficient: float
    description: str


class ModelInfoResponse(BaseModel):
    model_name: str
    model_type: str
    training_framework: str
    features: List[FeatureImportanceItem]
    intercept: float
    evaluation: ModelEvaluationMetrics
    limitations: List[str]
    calibration_analysis: str


class HistoryItem(BaseModel):
    id: str
    timestamp: str
    request: MatchPredictionRequest
    response: MatchPredictionResponse
