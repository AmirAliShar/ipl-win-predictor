import os
import pickle
import logging
from typing import Optional, Any
from pathlib import Path
from backend.app.core.config import settings

logger = logging.getLogger(__name__)


class ModelLoadError(RuntimeError):
    """Raised when the ML model artifact cannot be found or loaded."""
    pass


class ModelLoader:
    """
    Thread-safe, singleton loader for the trained IPL prediction model.
    Loads the model once into memory and provides inspection utilities.
    """
    _instance: Optional["ModelLoader"] = None
    _model: Optional[Any] = None
    _expected_features = [
        "batting_team",
        "bowling_team",
        "city",
        "target_runs",
        "balls_left",
        "wickets_left",
        "total_runs",
        "rrr"
    ]

    def __new__(cls) -> "ModelLoader":
        if cls._instance is None:
            cls._instance = super(ModelLoader, cls).__new__(cls)
            cls._instance._init_loader()
        return cls._instance

    def _init_loader(self) -> None:
        model_path = Path(settings.MODEL_PATH)
        
        # If relative path, resolve relative to project root or current working dir
        if not model_path.is_absolute():
            # Check project root, model dir, and current dir
            possible_paths = [
                model_path,
                Path(__file__).resolve().parent.parent.parent.parent / model_path,
                Path(__file__).resolve().parent.parent.parent.parent / "IPL_model.pkl",
                Path(__file__).resolve().parent.parent.parent.parent / "model" / "IPL_model.pkl"
            ]
            for p in possible_paths:
                if p.exists():
                    model_path = p
                    break

        if not model_path.exists():
            error_msg = f"Model artifact not found at: {model_path}. Please ensure IPL_model.pkl exists."
            logger.error(error_msg)
            raise ModelLoadError(error_msg)

        try:
            logger.info(f"Loading IPL model from {model_path}...")
            with open(model_path, "rb") as f:
                loaded_model = pickle.load(f)
            
            # Validate model interface
            if not hasattr(loaded_model, "predict_proba"):
                raise ModelLoadError("Loaded model does not support predict_proba().")
            
            if not hasattr(loaded_model, "classes_"):
                raise ModelLoadError("Loaded model does not specify classes_ attribute.")

            self._model = loaded_model
            self._model_path = str(model_path)
            logger.info("IPL prediction model successfully loaded and validated.")
        except Exception as e:
            error_msg = f"Failed to load model artifact from {model_path}: {str(e)}"
            logger.error(error_msg)
            raise ModelLoadError(error_msg) from e

    @property
    def model(self) -> Any:
        if self._model is None:
            self._init_loader()
        return self._model

    @property
    def expected_features(self) -> list[str]:
        return list(self._expected_features)

    @property
    def classes(self) -> list[int]:
        return self.model.classes_.tolist()

    @property
    def coefficients(self) -> list[float]:
        return self.model.coef_[0].tolist()

    @property
    def intercept(self) -> float:
        return float(self.model.intercept_[0])

    def get_status(self) -> dict:
        return {
            "loaded": self._model is not None,
            "model_path": getattr(self, "_model_path", None),
            "model_type": type(self.model).__name__,
            "classes": self.classes,
            "feature_count": len(self._expected_features)
        }


def get_model_loader() -> ModelLoader:
    return ModelLoader()
