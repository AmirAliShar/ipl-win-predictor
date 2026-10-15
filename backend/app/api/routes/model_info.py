from fastapi import APIRouter, status
from backend.app.schemas.prediction import ModelInfoResponse
from backend.app.services.prediction_service import get_prediction_service
from backend.app.services.model_loader import get_model_loader

router = APIRouter()


@router.get(
    "/health",
    status_code=status.HTTP_200_OK,
    summary="Service Health Check",
    description="Returns API status and ML model artifact health."
)
def health_check():
    try:
        loader = get_model_loader()
        model_status = loader.get_status()
        return {
            "status": "healthy",
            "model_status": model_status,
            "version": "1.0.0"
        }
    except Exception as e:
        return {
            "status": "degraded",
            "error": str(e),
            "version": "1.0.0"
        }


@router.get(
    "/model-info",
    response_model=ModelInfoResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Model Architecture and Verified Evaluation",
    description="Returns model architecture, coefficients, test-set metrics, calibration and limitations."
)
def get_model_info() -> ModelInfoResponse:
    service = get_prediction_service()
    return service.get_model_info()
