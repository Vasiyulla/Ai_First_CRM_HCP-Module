"""
FastAPI application entrypoint — AI-First CRM HCP Module.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import get_settings
from app.database import init_db
from app.routers import hcp_routes, interaction_routes, followup_routes, agent_routes

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    # Startup: create tables
    init_db()
    print("✅ Database tables created/verified.")
    print(f"🤖 Groq API Key: {'configured' if settings.GROQ_API_KEY else 'NOT SET (using mock responses)'}")
    yield
    # Shutdown
    print("👋 Shutting down...")


app = FastAPI(
    title="AI-First CRM — HCP Module",
    description="An AI-powered CRM for pharmaceutical field representatives to log and manage HCP interactions.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(hcp_routes.router, prefix="/api")
app.include_router(interaction_routes.router, prefix="/api")
app.include_router(followup_routes.router, prefix="/api")
app.include_router(agent_routes.router, prefix="/api")


@app.get("/")
def root():
    """Health check endpoint."""
    return {
        "status": "ok",
        "service": "AI-First CRM — HCP Module",
        "version": "1.0.0",
        "groq_configured": bool(settings.GROQ_API_KEY),
    }


@app.get("/api/health")
def health_check():
    """Detailed health check."""
    return {
        "status": "healthy",
        "database": "connected",
        "groq_api": "configured" if settings.GROQ_API_KEY else "not configured (using mock)",
        "environment": settings.APP_ENV,
    }
