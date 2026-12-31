"""Application configuration and constants."""

from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings loaded from environment variables or .env."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # AI / Groq
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "openai/gpt-oss-20b"
    GROQ_STT_MODEL: str = "whisper-large-v3-turbo"
    GROQ_TIMEOUT_SECONDS: float = 30.0
    GROQ_MAX_RETRIES: int = 2

    # TTS
    TTS_PROVIDER: str = ""
    TTS_MODEL: str = ""
    TTS_VOICE: str = ""

    # Beyond Presence & LiveKit
    BEY_API_KEY: str = ""
    BEY_AVATAR_ID: str = ""
    LIVEKIT_URL: str = ""
    LIVEKIT_API_KEY: str = ""
    LIVEKIT_API_SECRET: str = ""
    MAX_VIDEO_SECONDS: int = 300
    VIDEO_ENABLED: bool = False

    # Database & Security
    DATABASE_URL: str = "sqlite:///./interviews.db"
    SESSION_SECRET: str = "dev-insecure-session-secret-change-in-prod"
    INTERNAL_AGENT_SECRET: str = "dev-insecure-agent-secret-change-in-prod"
    APP_ENV: str = "development"
    ALLOWED_ORIGINS: str = "http://localhost:8000,http://127.0.0.1:8000"
    RETENTION_DAYS: int = 30

    # Domain limits
    MAX_RESUME_BYTES: int = 5 * 1024 * 1024  # 5 MB
    MAX_RESUME_PAGES: int = 10
    MAX_ANSWER_CHARS: int = 4000
    PRIMARY_QUESTION_COUNT: int = 6
    MAX_FOLLOWUPS: int = 2
    MIN_PROVISIONAL_SCORE_ANSWERS: int = 3

    # Versioning
    RUBRIC_VERSION: str = "v1"
    PROMPT_VERSION: str = "v1"

    @property
    def allowed_origins_list(self) -> List[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]

    @property
    def is_groq_configured(self) -> bool:
        return bool(self.GROQ_API_KEY.strip())

    @property
    def is_video_configured(self) -> bool:
        return bool(
            self.VIDEO_ENABLED
            and self.LIVEKIT_URL.strip()
            and self.LIVEKIT_API_KEY.strip()
            and self.LIVEKIT_API_SECRET.strip()
            and self.BEY_API_KEY.strip()
            and self.BEY_AVATAR_ID.strip()
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
