import json
from datetime import datetime, timezone
from uuid import uuid4

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.features.engineering import ENGINEERED_FEATURE_COLUMNS, engineer_paysim_features
from app.schemas.prediction import (
    ModelPerformanceResponse,
    PaySimPredictionRequest,
    PaySimPredictionResponse,
    PredictionVerdict,
    RiskLevel,
)

app = FastAPI(title=settings.APP_NAME, version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def map_probability_to_risk(prob: float) -> tuple[RiskLevel, PredictionVerdict, int]:
    score = max(0, min(100, int(round(prob * 100))))
    if prob >= settings.RISK_THRESHOLD_CRITICAL:
        return "Critical", "HIGH_RISK", score
    if prob >= settings.RISK_THRESHOLD_HIGH:
        return "High", "HIGH_RISK", score
    if prob >= settings.RISK_THRESHOLD_MEDIUM:
        return "Medium", "SUSPICIOUS", score
    return "Low", "LEGITIMATE", score


@app.get(f"{settings.API_PREFIX}/health")
def health_check():
    model_ready = settings.MODEL_PATH.exists()
    return {
        "status": "ok",
        "model_loaded": model_ready,
        "thresholds": {
            "medium": settings.RISK_THRESHOLD_MEDIUM,
            "high": settings.RISK_THRESHOLD_HIGH,
            "critical": settings.RISK_THRESHOLD_CRITICAL,
        },
    }


@app.post(f"{settings.API_PREFIX}/predict", response_model=PaySimPredictionResponse)
def predict_fraud(payload: PaySimPredictionRequest):
    if not settings.MODEL_PATH.exists():
        raise HTTPException(
            status_code=503,
            detail="Trained PaySim model artifact not found. Run app.training.train first.",
        )

    bundle = joblib.load(settings.MODEL_PATH)
    model = bundle["model"]
    model_version = bundle["model_version"]

    raw_df = pd.DataFrame([payload.model_dump()])
    features = engineer_paysim_features(raw_df)
    fraud_prob = float(model.predict_proba(features)[:, 1][0])

    risk_level, verdict, risk_score = map_probability_to_risk(fraud_prob)

    return PaySimPredictionResponse(
        transaction_id=payload.transaction_id or f"TXN-{uuid4().hex[:8].upper()}",
        prediction=verdict,
        fraud_probability=round(fraud_prob, 6),
        risk_score=risk_score,
        risk_level=risk_level,
        model_version=model_version,
        prediction_timestamp=datetime.now(timezone.utc).isoformat(),
    )


@app.get(f"{settings.API_PREFIX}/model/performance", response_model=ModelPerformanceResponse)
def get_model_performance():
    thresholds = {
        "medium": settings.RISK_THRESHOLD_MEDIUM,
        "high": settings.RISK_THRESHOLD_HIGH,
        "critical": settings.RISK_THRESHOLD_CRITICAL,
    }

    if not settings.REPORT_PATH.exists():
        return ModelPerformanceResponse(
            trained=False,
            status_message="Model has not been trained yet. Run training pipeline on PaySim CSV to generate verified metrics.",
            feature_count=len(ENGINEERED_FEATURE_COLUMNS),
            risk_thresholds=thresholds,
        )

    report_data = json.loads(settings.REPORT_PATH.read_text(encoding="utf-8"))
    return ModelPerformanceResponse(
        **report_data,
        status_message="Loaded verified evaluation report from trained PaySim model artifacts.",
        risk_thresholds=thresholds,
    )
