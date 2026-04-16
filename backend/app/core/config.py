from pydantic_settings import BaseSettings
from typing import List
import os

class Settings(BaseSettings):
    ENVIRONMENT: str = "production"
    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@postgres:5432/omniclaw"
    REDIS_URL: str = "redis://redis:6379"
    QDRANT_URL: str = "http://qdrant:6333"
    
    AUTH_MODE: str = "local"
    LOCAL_AUTH_TOKEN: str = ""
    
    CORS_ORIGINS: str = "http://localhost:3000,https://*"
    BASE_URL: str = "http://localhost:8000"
    
    DB_AUTO_MIGRATE: bool = True
    
    OPENCLAW_GATEWAY_URL: str = "ws://localhost:18789"
    OPENCLAW_GATEWAY_TOKEN: str = ""
    
    # Cost calculation
    CLAUDE_OPUS_PRICE: float = 15.0  # per 1M tokens
    CLAUDE_SONNET_PRICE: float = 3.0
    GPT4_PRICE: float = 30.0
    GPT35_PRICE: float = 2.0
    GEMINI_PRICE: float = 1.25
    
    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]
    
    class Config:
        env_file = ".env"

settings = Settings()
