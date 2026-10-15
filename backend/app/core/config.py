import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    model_config = SettingsConfigDict(case_sensitive=True)

    PROJECT_NAME: str = "IPL Match Prediction & Analytics Platform"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Model Artifact Path
    MODEL_PATH: str = os.getenv("MODEL_PATH", "IPL_model.pkl")
    
    # CORS Origins
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://localhost:4173",
        "*"
    ]
    
    # Environment
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")


settings = Settings()
