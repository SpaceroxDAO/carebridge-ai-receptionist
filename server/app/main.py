"""FastAPI application entry point."""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings

# Configure logging
log_level = logging.DEBUG if settings.environment == "development" else logging.INFO
logging.basicConfig(
    level=log_level,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    # Startup: verify Supabase connection
    if settings.supabase_url and settings.supabase_key:
        try:
            from app.database import supabase
            result = supabase.table("call_logs").select("*", count="exact").limit(0).execute()
            logger.info("Supabase connected successfully")
        except Exception as e:
            logger.warning("Supabase connection check failed: %s", e)
    else:
        logger.warning("Supabase credentials not configured — skipping connection check")

    logger.info("Server started (environment: %s)", settings.environment)
    yield
    logger.info("Server shutting down")


app = FastAPI(title="AI Receptionist", lifespan=lifespan)

# CORS — allow all in development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if settings.environment == "development" else [],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
from app.routers import webhook, api  # noqa: E402

app.include_router(webhook.router)
app.include_router(api.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
