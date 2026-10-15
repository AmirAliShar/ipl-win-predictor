import os
import logging
from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles

from backend.app.core.config import settings
from backend.app.services.model_loader import get_model_loader
from backend.app.api.routes import predictions, metadata, model_info

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: preload and validate model
    logger.info("Initializing IPL Match Prediction API...")
    try:
        loader = get_model_loader()
        logger.info(f"Model loaded successfully: {loader.get_status()}")
    except Exception as e:
        logger.error(f"Error loading model during startup: {e}")
    yield
    logger.info("Shutting down IPL Match Prediction API...")


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Professional Full-Stack IPL Match Prediction & Analytics API serving Scikit-Learn probabilistic inference.",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(predictions.router, prefix=settings.API_V1_STR, tags=["Predictions"])
app.include_router(metadata.router, prefix=settings.API_V1_STR, tags=["Metadata"])
app.include_router(model_info.router, prefix=settings.API_V1_STR, tags=["Model Info"])

# Static web app path
static_dir = Path(__file__).resolve().parent / "static"
if static_dir.exists():
    app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")

    @app.get("/app", tags=["Frontend"])
    def get_dashboard_app():
        index_file = static_dir / "index.html"
        return FileResponse(str(index_file))


@app.get("/", tags=["Root"])
def root():
    return {
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs": "/docs",
        "interactive_app": "/app",
        "health": "/api/health",
        "metadata": "/api/metadata"
    }
