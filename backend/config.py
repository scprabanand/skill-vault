# config.py
# Production-ready configuration using Pydantic Settings

from pydantic_settings import BaseSettings
from typing import Optional
import secrets


class Settings(BaseSettings):
    """
    Application configuration using Pydantic Settings.
    
    All values are loaded from environment variables.
    Falls back to .env file in development.
    """
    
    # MongoDB Configuration (REQUIRED)
    MONGODB_URI: str
    DATABASE_NAME: str = "skillvault"
    
    # OpenAI API Key (REQUIRED for Module B)
    GROQ_API_KEY: str
    
    # Optional: Alternative LLM providers
    GEMINI_API_KEY: Optional[str] = None
    ANTHROPIC_API_KEY: Optional[str] = None
    
    # Security
    SECRET_KEY: str = secrets.token_urlsafe(32)
    
    # Environment
    ENVIRONMENT: str = "development"  # production, staging, development
    
    # CORS Origins (comma-separated URLs)
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"
    
    # API Configuration
    API_V1_PREFIX: str = "/api/v1"
    API_TITLE: str = "Skill-Vault Orchestrator API"
    API_VERSION: str = "1.0.0"
    
    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 60
    
    # Logging
    LOG_LEVEL: str = "INFO"  # DEBUG, INFO, WARNING, ERROR, CRITICAL
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True
        
    @property
    def cors_origins_list(self) -> list[str]:
        """Parse comma-separated CORS origins into a list."""
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]
    
    @property
    def is_production(self) -> bool:
        """Check if running in production environment."""
        return self.ENVIRONMENT.lower() == "production"


# Global settings instance
settings = Settings()
