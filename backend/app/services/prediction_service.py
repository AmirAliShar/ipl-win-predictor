import time
import uuid
import logging
from datetime import datetime, timezone
from typing import List, Dict, Optional, Any
import pandas as pd
import numpy as np

from backend.app.schemas.prediction import (
    MatchPredictionRequest,
    MatchPredictionResponse,
    MatchSituationSummary,
    FeatureContribution,
    HistoryItem,
    ModelEvaluationMetrics,
    ModelInfoResponse,
    FeatureImportanceItem,
    ConfusionMatrixDetails,
    MetadataResponse
)
from backend.app.services.model_loader import get_model_loader

logger = logging.getLogger(__name__)

# Verified encoding dictionaries from 08_IPL_cricket_data_analysis.ipynb training dataset
TEAM_ENCODING: Dict[str, int] = {
    'Chennai Super Kings': 0,
    'Deccan Chargers': 1,
    'Delhi Capitals': 2,
    'Delhi Daredevils': 3,
    'Gujarat Titans': 4,
    'Kolkata Knight Riders': 5,
    'Lucknow Super Giants': 6,
    'Mumbai Indians': 7,
    'Punjab Kings': 8,
    'Rajasthan Royals': 9,
    'Royal Challengers Bengaluru': 10,
    'Sunrisers Hyderabad': 11
}

# The 10 modern IPL active teams
ACTIVE_TEAMS: List[str] = [
    'Chennai Super Kings',
    'Delhi Capitals',
    'Gujarat Titans',
    'Kolkata Knight Riders',
    'Lucknow Super Giants',
    'Mumbai Indians',
    'Punjab Kings',
    'Rajasthan Royals',
    'Royal Challengers Bengaluru',
    'Sunrisers Hyderabad'
]

# Verified 32 cities from training LabelEncoder
CITY_ENCODING: Dict[str, int] = {
    'Abu Dhabi': 0,
    'Ahmedabad': 1,
    'Bangalore': 2,
    'Bengaluru': 3,
    'Bloemfontein': 4,
    'Cape Town': 5,
    'Centurion': 6,
    'Chandigarh': 7,
    'Chennai': 8,
    'Cuttack': 9,
    'Delhi': 10,
    'Dharamsala': 11,
    'Dubai': 12,
    'Durban': 13,
    'East London': 14,
    'Guwahati': 15,
    'Hyderabad': 16,
    'Jaipur': 17,
    'Johannesburg': 18,
    'Kimberley': 19,
    'Kolkata': 20,
    'Lucknow': 21,
    'Mohali': 22,
    'Mumbai': 23,
    'Nagpur': 24,
    'Navi Mumbai': 25,
    'Port Elizabeth': 26,
    'Pune': 27,
    'Raipur': 28,
    'Ranchi': 29,
    'Sharjah': 30,
    'Visakhapatnam': 31
}

# Verified evaluation metrics computed on the test dataset (13,642 deliveries)
VERIFIED_EVALUATION = ModelEvaluationMetrics(
    evaluation_split="Held-out 20% test split (random seed 42, 13,642 deliveries)",
    test_samples=13642,
    train_samples=54564,
    accuracy=0.7413,
    precision=0.7125,
    recall=0.7145,
    f1_score=0.7135,
    roc_auc=0.8248,
    log_loss=0.5079,
    brier_score=0.1701,
    confusion_matrix=ConfusionMatrixDetails(
        true_negative=5719,
        false_positive=1773,
        false_negative=1756,
        true_positive=4394
    ),
    baseline_majority_accuracy=0.5492
)


class PredictionService:
    def __init__(self) -> None:
        self.loader = get_model_loader()
        self.history: List[HistoryItem] = []
        self._max_history = 50

    def get_metadata(self) -> MetadataResponse:
        return MetadataResponse(
            supported_teams=ACTIVE_TEAMS,
            supported_cities=sorted(list(CITY_ENCODING.keys())),
            features_in_order=self.loader.expected_features,
            model_type="LogisticRegression (L2 Penalty)",
            sample_match={
                "batting_team": "Royal Challengers Bengaluru",
                "bowling_team": "Chennai Super Kings",
                "city": "Bengaluru",
                "target_runs": 185,
                "current_score": 110,
                "balls_left": 42,
                "wickets_left": 7
            }
        )

    def get_model_info(self) -> ModelInfoResponse:
        coefs = self.loader.coefficients
        feature_names = self.loader.expected_features
        descriptions = {
            "batting_team": "Categorical team encoding (index in training vocabulary)",
            "bowling_team": "Categorical bowling team encoding (index in training vocabulary)",
            "city": "Host city venue index",
            "target_runs": "Total target runs set by bowling team in 1st innings",
            "balls_left": "Remaining legal deliveries in 2nd innings",
            "wickets_left": "Remaining wickets in hand (most critical positive factor)",
            "total_runs": "Cumulative runs scored so far by batting team",
            "rrr": "Required run rate (runs required per 6 balls remaining; critical negative factor)"
        }
        
        feature_items = [
            FeatureImportanceItem(
                feature=name,
                coefficient=round(coefs[i], 5),
                description=descriptions.get(name, "")
            )
            for i, name in enumerate(feature_names)
        ]

        return ModelInfoResponse(
            model_name="IPL 2nd Innings Win Probability Predictor",
            model_type="Binary Logistic Regression (Scikit-Learn)",
            training_framework="Scikit-Learn 1.5+ with Pandas & NumPy",
            features=feature_items,
            intercept=round(self.loader.intercept, 5),
            evaluation=VERIFIED_EVALUATION,
            limitations=[
                "Model only evaluates 2nd innings run chases; 1st innings predictions are not supported.",
                "Individual player matchups (e.g. batter vs bowler head-to-head, current form) are not modeled.",
                "Weather changes, DLS method adjustments, and pitch deterioration are not captured.",
                "Label encoding imposes an arbitrary ordinal distance between teams and venues.",
                "Predictions are statistical probabilities based on historical delivery patterns, not guarantees."
            ],
            calibration_analysis=(
                "With a Brier score of 0.1701 and ROC-AUC of 0.8248, predicted probabilities represent "
                "well-ordered relative likelihoods across match phases. However, in extreme death overs "
                "(< 6 balls), linear log-odds can be sharp. Users should interpret probabilities as "
                "probabilistic win confidence rather than exact point forecasts."
            )
        )

    def predict(self, req: MatchPredictionRequest) -> MatchPredictionResponse:
        start_time = time.perf_counter()

        # Validate team names
        if req.batting_team not in TEAM_ENCODING:
            raise ValueError(f"Unknown batting team '{req.batting_team}'. Supported: {ACTIVE_TEAMS}")
        if req.bowling_team not in TEAM_ENCODING:
            raise ValueError(f"Unknown bowling team '{req.bowling_team}'. Supported: {ACTIVE_TEAMS}")
        
        # Validate city
        if req.city not in CITY_ENCODING:
            raise ValueError(f"Unknown venue/city '{req.city}'. Supported cities include: {list(CITY_ENCODING.keys())[:5]}...")

        batting_enc = TEAM_ENCODING[req.batting_team]
        bowling_enc = TEAM_ENCODING[req.bowling_team]
        city_enc = CITY_ENCODING[req.city]

        runs_required = max(0, req.target_runs - req.current_score)
        balls_bowled = 120 - req.balls_left
        overs_completed = round(balls_bowled / 6.0, 1)
        overs_remaining = round(req.balls_left / 6.0, 1)
        
        current_rr = round((req.current_score * 6.0) / balls_bowled, 2) if balls_bowled > 0 else 0.0
        required_rr = round((runs_required * 6.0) / req.balls_left, 2) if req.balls_left > 0 else 0.0

        # Boundary / Terminal State Handlers
        if req.current_score >= req.target_runs:
            # Target already achieved! Batting team has won.
            batting_prob = 100.0
            bowling_prob = 0.0
            match_state = "target_achieved"
            feature_contributions = []
        elif req.wickets_left == 0:
            # All 10 wickets lost without reaching target! Bowling team has won.
            batting_prob = 0.0
            bowling_prob = 100.0
            match_state = "all_out"
            feature_contributions = []
        elif req.balls_left == 0:
            # 20 overs finished
            if req.current_score == req.target_runs - 1:
                # Match tied!
                batting_prob = 50.0
                bowling_prob = 50.0
                match_state = "tied"
            else:
                batting_prob = 0.0
                bowling_prob = 100.0
                match_state = "balls_exhausted"
            feature_contributions = []
        else:
            # Match is in progress: feed feature vector to trained model
            match_state = "in_progress"
            
            # Feature DataFrame preserving exact training pipeline order:
            # ['batting_team', 'bowling_team', 'city', 'target_runs', 'balls_left', 'wickets_left', 'total_runs', 'rrr']
            feature_dict = {
                'batting_team': [batting_enc],
                'bowling_team': [bowling_enc],
                'city': [city_enc],
                'target_runs': [req.target_runs],
                'balls_left': [req.balls_left],
                'wickets_left': [req.wickets_left],
                'total_runs': [req.current_score],
                'rrr': [required_rr]
            }
            input_df = pd.DataFrame(feature_dict)

            # Predict probabilities
            model = self.loader.model
            probabilities = model.predict_proba(input_df)[0]
            
            # classes_ are [0, 1] where 1 = batting team win, 0 = bowling team win
            bowling_prob = round(float(probabilities[0]) * 100.0, 2)
            batting_prob = round(float(probabilities[1]) * 100.0, 2)
            
            # Normalize to sum exactly to 100.0%
            total_prob = batting_prob + bowling_prob
            if total_prob > 0:
                batting_prob = round((batting_prob / total_prob) * 100.0, 2)
                bowling_prob = round(100.0 - batting_prob, 2)

            # Compute feature contributions to log-odds
            coefs = self.loader.coefficients
            feature_keys = self.loader.expected_features
            raw_values = [
                batting_enc, bowling_enc, city_enc,
                req.target_runs, req.balls_left, req.wickets_left,
                req.current_score, required_rr
            ]
            labels = [
                "Batting Team Encoding",
                "Bowling Team Defending",
                "Venue / City Factor",
                "Target Runs Set",
                "Balls Remaining",
                "Wickets in Hand",
                "Current Score Accumulated",
                "Required Run Rate (RRR)"
            ]
            
            feature_contributions = []
            for i in range(len(feature_keys)):
                c = coefs[i]
                v = raw_values[i]
                contrib = c * v
                if abs(contrib) < 0.05:
                    direction = "neutral"
                elif contrib > 0:
                    direction = "favors_batting"
                else:
                    direction = "favors_bowling"
                
                feature_contributions.append(FeatureContribution(
                    feature=feature_keys[i],
                    label=labels[i],
                    value=float(v),
                    coefficient=round(c, 5),
                    contribution=round(contrib, 3),
                    direction=direction
                ))
            
            # Sort contributions by absolute impact descending
            feature_contributions.sort(key=lambda x: abs(x.contribution), reverse=True)

        latency_ms = round((time.perf_counter() - start_time) * 1000.0, 2)

        situation = MatchSituationSummary(
            runs_required=runs_required,
            balls_remaining=req.balls_left,
            overs_remaining=overs_remaining,
            overs_completed=overs_completed,
            wickets_remaining=req.wickets_left,
            current_run_rate=current_rr,
            required_run_rate=required_rr,
            match_state=match_state
        )

        response = MatchPredictionResponse(
            batting_team=req.batting_team,
            bowling_team=req.bowling_team,
            city=req.city,
            batting_win_probability=batting_prob,
            bowling_win_probability=bowling_prob,
            situation=situation,
            feature_contributions=feature_contributions,
            prediction_latency_ms=latency_ms,
            model_version="1.0.0-logistic-regression",
            methodology_note=(
                f"Probabilities computed via verified Scikit-learn Logistic Regression pipeline. "
                f"Class 1 represents batting team ({req.batting_team}), Class 0 represents bowling team ({req.bowling_team})."
            )
        )

        # Store in recent history
        self.add_to_history(req, response)

        return response

    def add_to_history(self, req: MatchPredictionRequest, res: MatchPredictionResponse) -> None:
        item = HistoryItem(
            id=str(uuid.uuid4())[:8],
            timestamp=datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
            request=req,
            response=res
        )
        self.history.insert(0, item)
        if len(self.history) > self._max_history:
            self.history.pop()

    def get_history(self) -> List[HistoryItem]:
        return list(self.history)

    def clear_history(self) -> None:
        self.history.clear()


_service_instance: Optional[PredictionService] = None


def get_prediction_service() -> PredictionService:
    global _service_instance
    if _service_instance is None:
        _service_instance = PredictionService()
    return _service_instance
