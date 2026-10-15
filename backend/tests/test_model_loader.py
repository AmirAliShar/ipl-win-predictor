import pytest
import numpy as np
import pandas as pd
from backend.app.services.model_loader import get_model_loader, ModelLoader


def test_model_loader_singleton():
    loader1 = get_model_loader()
    loader2 = get_model_loader()
    assert loader1 is loader2


def test_model_loaded_successfully():
    loader = get_model_loader()
    assert loader.model is not None
    assert hasattr(loader.model, "predict_proba")
    assert hasattr(loader.model, "classes_")
    assert loader.classes == [0, 1]


def test_expected_features_contract():
    loader = get_model_loader()
    expected = [
        "batting_team",
        "bowling_team",
        "city",
        "target_runs",
        "balls_left",
        "wickets_left",
        "total_runs",
        "rrr"
    ]
    assert loader.expected_features == expected
    assert len(loader.coefficients) == 8


def test_model_inference_on_sample_vector():
    loader = get_model_loader()
    # Sample row matching expected features
    sample_df = pd.DataFrame([{
        "batting_team": 0,
        "bowling_team": 7,
        "city": 23,
        "target_runs": 160,
        "balls_left": 30,
        "wickets_left": 8,
        "total_runs": 120,
        "rrr": 8.0
    }])
    
    probs = loader.model.predict_proba(sample_df)[0]
    assert len(probs) == 2
    assert 0.0 <= probs[0] <= 1.0
    assert 0.0 <= probs[1] <= 1.0
    assert np.isclose(probs[0] + probs[1], 1.0)
