# PayGuard AI — Python ML Service (PaySim Dataset)

FastAPI + Scikit-learn + XGBoost fraud scoring and model evaluation service using the PaySim synthetic financial dataset.

## Setup & Training

```bash
cd ml-service
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# 1. Train & compare Decision Tree, Random Forest, and XGBoost on PaySim CSV
python -m app.training.train --csv /path/to/paysim.csv

# 2. Start FastAPI service on port 8000
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## Risk Threshold Strategy

Configurable via environment variables (`RISK_THRESHOLD_MEDIUM`, `RISK_THRESHOLD_HIGH`, `RISK_THRESHOLD_CRITICAL`):

- `Low`: `fraud_probability < 0.25`
- `Medium`: `0.25 <= fraud_probability < 0.55`
- `High`: `0.55 <= fraud_probability < 0.80`
- `Critical`: `fraud_probability >= 0.80`
