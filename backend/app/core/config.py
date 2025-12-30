from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """애플리케이션 설정"""
    
    # Database
    DATABASE_URL: str = "postgresql+asyncpg://user:password@db:5432/playground_db"
    
    # API
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Backend Playground"
    
    # CORS
    BACKEND_CORS_ORIGINS: list = ["http://localhost:5173", "http://localhost:3000"]
    
    class Config:
        case_sensitive = True
        env_file = ".env"


settings = Settings()