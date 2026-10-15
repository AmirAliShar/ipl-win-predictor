from fastapi import APIRouter, HTTPException, status
from typing import List
from backend.app.schemas.prediction import (
    MatchPredictionRequest,
    MatchPredictionResponse,
    HistoryItem
)
from backend.app.services.prediction_service import get_prediction_service

router = APIRouter()


@router.post(
    "/predict",
    response_model=MatchPredictionResponse,
    status_code=status.HTTP_200_OK,
    summary="Predict IPL Match 2nd Innings Win Probability",
    description="Calculates batting and bowling team win probabilities given current 2nd innings match state."
)
def predict_match(request: MatchPredictionRequest) -> MatchPredictionResponse:
    try:
        service = get_prediction_service()
        return service.predict(request)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference execution failed: {str(e)}"
        )


@router.get(
    "/history",
    response_model=List[HistoryItem],
    status_code=status.HTTP_200_OK,
    summary="Get Recent Prediction History",
    description="Retrieves a list of recent match prediction queries and their predicted outcomes."
)
def get_history() -> List[HistoryItem]:
    service = get_prediction_service()
    return service.get_history()


@router.delete(
    "/history",
    status_code=status.HTTP_200_OK,
    summary="Clear Prediction History",
    description="Clears all stored prediction history."
)
def clear_history():
    service = get_prediction_service()
    service.clear_history()
    return {"message": "Prediction history cleared successfully."}
