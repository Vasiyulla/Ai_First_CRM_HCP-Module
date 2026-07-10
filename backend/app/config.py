"""
Application configuration — loads environment variables via pydantic-settings.
"""

from pydantic_settings import BaseSettings
from functools import lru_cache
import os


class Settings(BaseSettings):
    """Application settings loaded from .env file."""

    # API Keys
    GROQ_API_KEY: str = ""

    # Database
    DATABASE_URL: str = "sqlite:///./crm.db"

    # App
    SECRET_KEY: str = "dev-secret-key-change-in-production"
    APP_ENV: str = "development"
    DEBUG: bool = True

    # CORS
    FRONTEND_URL: str = "http://localhost:5173"

    # Groq Model Config
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    GROQ_FALLBACK_MODEL: str = "llama-3.1-8b-instant"

    model_config = {
        "env_file": os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env"),
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance."""
    settings = Settings()
    
    # Force read from .env to bypass Windows system environment variables overriding the .env file!
    env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                if line.startswith("GROQ_API_KEY="):
                    settings.GROQ_API_KEY = line.split("=", 1)[1].strip()
                    
    return settings
