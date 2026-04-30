from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    OPENAI_API_KEY: str
    RESEND_API_KEY: str = ""
    DATABASE_URL: str = "sqlite:///./evalsnap.db"
    CORS_ORIGINS: str = "http://localhost:3000"
    SECRET_SALT: str = "dev-salt"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


_settings: Settings | None = None


def get_settings() -> Settings:
    global _settings
    if _settings is None:
        _settings = Settings()
    return _settings
