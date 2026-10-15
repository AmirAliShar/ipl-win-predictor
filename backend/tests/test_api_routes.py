from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "version" in data
    assert data["docs"] == "/docs"


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["model_status"]["loaded"] is True


def test_metadata_endpoint():
    response = client.get("/api/metadata")
    assert response.status_code == 200
    data = response.json()
    assert len(data["supported_teams"]) == 10
    assert "Chennai Super Kings" in data["supported_teams"]
    assert "Mumbai Indians" in data["supported_teams"]
    assert len(data["supported_cities"]) > 20
    assert "Mumbai" in data["supported_cities"]


def test_model_info_endpoint():
    response = client.get("/api/model-info")
    assert response.status_code == 200
    data = response.json()
    assert data["model_name"] == "IPL 2nd Innings Win Probability Predictor"
    assert "evaluation" in data
    assert data["evaluation"]["accuracy"] > 0.70
    assert data["evaluation"]["roc_auc"] > 0.80
    assert len(data["features"]) == 8


def test_predict_success():
    payload = {
        "batting_team": "Royal Challengers Bengaluru",
        "bowling_team": "Chennai Super Kings",
        "city": "Bengaluru",
        "target_runs": 190,
        "current_score": 120,
        "balls_left": 40,
        "wickets_left": 7
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["batting_team"] == "Royal Challengers Bengaluru"
    assert data["bowling_team"] == "Chennai Super Kings"
    assert "batting_win_probability" in data
    assert "bowling_win_probability" in data
    assert 0.0 <= data["batting_win_probability"] <= 100.0
    assert data["situation"]["runs_required"] == 70
    assert data["situation"]["match_state"] == "in_progress"


def test_predict_same_team_fails_validation():
    payload = {
        "batting_team": "Mumbai Indians",
        "bowling_team": "Mumbai Indians",
        "city": "Mumbai",
        "target_runs": 160,
        "current_score": 50,
        "balls_left": 60,
        "wickets_left": 8
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 422


def test_predict_invalid_target_fails():
    payload = {
        "batting_team": "Delhi Capitals",
        "bowling_team": "Rajasthan Royals",
        "city": "Delhi",
        "target_runs": -5,
        "current_score": 50,
        "balls_left": 60,
        "wickets_left": 8
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 422


def test_history_endpoints():
    # Make a prediction
    payload = {
        "batting_team": "Kolkata Knight Riders",
        "bowling_team": "Sunrisers Hyderabad",
        "city": "Kolkata",
        "target_runs": 175,
        "current_score": 80,
        "balls_left": 65,
        "wickets_left": 9
    }
    post_res = client.post("/api/predict", json=payload)
    assert post_res.status_code == 200

    # Get history
    get_res = client.get("/api/history")
    assert get_res.status_code == 200
    history = get_res.json()
    assert len(history) >= 1
    assert history[0]["request"]["batting_team"] == "Kolkata Knight Riders"

    # Clear history
    del_res = client.delete("/api/history")
    assert del_res.status_code == 200
    assert client.get("/api/history").json() == []
