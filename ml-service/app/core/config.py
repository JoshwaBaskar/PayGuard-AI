from pathlib import Path
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "PayGuard AI ML Service"
    API_PREFIX: str = "/api/v1"
    ARTIFACT_DIR: Path = Path(__file__).resolve().parents[2] / "artifacts"
    MODEL_PATH: Path = ARTIFACT_DIR / "model_pipeline.joblib"
    REPORT_PATH: Path = ARTIFACT_DIR / "evaluation_report.json"

    # Configurable risk classification thresholds on predicted fraud_probability [0, 1]
    RISK_THRESHOLD_MEDIUM: float = 0.25
    RISK_THRESHOLD_HIGH: float = 0.55
    RISK_THRESHOLD_CRITICAL: float = 0.80

    # Allowed CORS origins for React / Spring Boot integration
    ALLOWED_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:8080"]

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
