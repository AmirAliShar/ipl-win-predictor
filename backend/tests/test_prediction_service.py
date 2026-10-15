import pytest
from backend.app.schemas.prediction import MatchPredictionRequest
from backend.app.services.prediction_service import get_prediction_service


@pytest.fixture
def service():
    return get_prediction_service()


def test_valid_match_prediction(service):
    req = MatchPredictionRequest(
        batting_team="Chennai Super Kings",
        bowling_team="Mumbai Indians",
        city="Mumbai",
        target_runs=180,
        current_score=135,
        balls_left=30,
        wickets_left=7
    )
    res = service.predict(req)
    
    assert res.batting_team == "Chennai Super Kings"
    assert res.bowling_team == "Mumbai Indians"
    assert res.city == "Mumbai"
    assert 0.0 <= res.batting_win_probability <= 100.0
    assert 0.0 <= res.bowling_win_probability <= 100.0
    assert abs((res.batting_win_probability + res.bowling_win_probability) - 100.0) < 0.1
    assert res.situation.runs_required == 45
    assert res.situation.balls_remaining == 30
    assert res.situation.wickets_remaining == 7
    assert res.situation.current_run_rate == 9.0  # (135 * 6) / 90 balls bowled
    assert res.situation.required_run_rate == 9.0  # (45 * 6) / 30 balls left
    assert res.situation.match_state == "in_progress"
    assert len(res.feature_contributions) == 8


def test_target_already_achieved_terminal_state(service):
    req = MatchPredictionRequest(
        batting_team="Kolkata Knight Riders",
        bowling_team="Rajasthan Royals",
        city="Kolkata",
        target_runs=160,
        current_score=162,
        balls_left=12,
        wickets_left=5
    )
    res = service.predict(req)
    assert res.batting_win_probability == 100.0
    assert res.bowling_win_probability == 0.0
    assert res.situation.match_state == "target_achieved"
    assert res.situation.runs_required == 0


def test_all_out_terminal_state(service):
    req = MatchPredictionRequest(
        batting_team="Royal Challengers Bengaluru",
        bowling_team="Sunrisers Hyderabad",
        city="Bengaluru",
        target_runs=200,
        current_score=150,
        balls_left=15,
        wickets_left=0
    )
    res = service.predict(req)
    assert res.batting_win_probability == 0.0
    assert res.bowling_win_probability == 100.0
    assert res.situation.match_state == "all_out"


def test_balls_exhausted_terminal_state(service):
    req = MatchPredictionRequest(
        batting_team="Gujarat Titans",
        bowling_team="Delhi Capitals",
        city="Ahmedabad",
        target_runs=170,
        current_score=165,
        balls_left=0,
        wickets_left=4
    )
    res = service.predict(req)
    assert res.batting_win_probability == 0.0
    assert res.bowling_win_probability == 100.0
    assert res.situation.match_state == "balls_exhausted"


def test_tied_match_state(service):
    req = MatchPredictionRequest(
        batting_team="Punjab Kings",
        bowling_team="Lucknow Super Giants",
        city="Mohali",
        target_runs=150,
        current_score=149,
        balls_left=0,
        wickets_left=5
    )
    res = service.predict(req)
    assert res.batting_win_probability == 50.0
    assert res.bowling_win_probability == 50.0
    assert res.situation.match_state == "tied"


def test_unknown_team_raises_value_error(service):
    req = MatchPredictionRequest(
        batting_team="Mars Cricket Club",
        bowling_team="Mumbai Indians",
        city="Mumbai",
        target_runs=160,
        current_score=50,
        balls_left=60,
        wickets_left=7
    )
    with pytest.raises(ValueError, match="Unknown batting team"):
        service.predict(req)


def test_history_logging(service):
    service.clear_history()
    assert len(service.get_history()) == 0
    
    req = MatchPredictionRequest(
        batting_team="Chennai Super Kings",
        bowling_team="Mumbai Indians",
        city="Chennai",
        target_runs=170,
        current_score=100,
        balls_left=50,
        wickets_left=8
    )
    service.predict(req)
    history = service.get_history()
    assert len(history) == 1
    assert history[0].request.batting_team == "Chennai Super Kings"
