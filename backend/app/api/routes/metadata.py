from fastapi import APIRouter, status
from backend.app.schemas.prediction import MetadataResponse
from backend.app.services.prediction_service import get_prediction_service

router = APIRouter()


@router.get(
    "/metadata",
    response_model=MetadataResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Match Predictor Metadata",
    description="Returns verified supported teams, cities, feature ordering, and sample match data."
)
def get_metadata() -> MetadataResponse:
    service = get_prediction_service()
    return service.get_metadata()
