from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    database_url: str = "postgresql://chatty_user:chatty123@localhost:5432/chatty_db"
    secret_key: str = "chatty-super-secret-jwt-key-for-development-only"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    arabic_ai_api_key: Optional[str] = "app-CjYegFWi08OiOr6ifIPrqpqP"
    tarjama_api_key: Optional[str] = None
    
    class Config:
        env_file = ".env"

settings = Settings()
