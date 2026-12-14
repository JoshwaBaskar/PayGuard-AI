"""
Train and compare Decision Tree, Random Forest, and XGBoost on the PaySim dataset.

Usage:
    python -m app.training.train --csv /path/to/PS_20174392719_1491204439457_log.csv
"""

import argparse
import json
from datetime import datetime, timezone
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    average_precision_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from xgboost import XGBClassifier

from app.core.config import settings
from app.features.engineering import ENGINEERED_FEATURE_COLUMNS, engineer_paysim_features

REQUIRED_PAYSIM_COLUMNS = {
    "step",
    "type",
    "amount",
    "nameOrig",
    "oldbalanceOrg",
    "newbalanceOrig",
    "nameDest",
    "oldbalanceDest",
    "newbalanceDest",
    "isFraud",
    "isFlaggedFraud",
}


def evaluate_classifier(name: str, model, X_test: pd.DataFrame, y_test: pd.Series) -> dict:
    y_prob = model.predict_proba(X_test)[:, 1]
    y_pred = (y_prob >= 0.5).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_test, y_pred).ravel()

    return {
        "model_name": name,
        "precision": round(float(precision_score(y_test, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(y_test, y_pred, zero_division=0)), 4),
        "f1_score": round(float(f1_score(y_test, y_pred, zero_division=0)), 4),
        "pr_auc": round(float(average_precision_score(y_test, y_prob)), 4),
        "roc_auc": round(float(roc_auc_score(y_test, y_prob)), 4),
        "confusion_matrix": {
            "true_negative": int(tn),
            "false_positive": int(fp),
            "false_negative": int(fn),
            "true_positive": int(tp),
        },
        "is_selected": False,
    }


def train_and_select(csv_path: str) -> None:
    df = pd.read_csv(csv_path)
    missing = REQUIRED_PAYSIM_COLUMNS - set(df.columns)
    if missing:
        raise ValueError(f"PaySim CSV missing required columns: {sorted(missing)}")

    X = engineer_paysim_features(df)
    y = df["isFraud"].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, stratify=y, random_state=42
    )

    neg_count = int((y_train == 0).sum())
    pos_count = max(int((y_train == 1).sum()), 1)
    scale_pos_weight = neg_count / pos_count

    candidates = {
        "Decision Tree": DecisionTreeClassifier(
            max_depth=10,
            min_samples_leaf=20,
            class_weight="balanced",
            random_state=42,
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=150,
            max_depth=14,
            min_samples_leaf=10,
            class_weight="balanced_subsample",
            n_jobs=-1,
            random_state=42,
        ),
        "XGBoost": XGBClassifier(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.08,
            subsample=0.8,
            colsample_bytree=0.8,
            scale_pos_weight=scale_pos_weight,
            eval_metric="aucpr",
            n_jobs=-1,
            random_state=42,
        ),
    }

    trained_models = {}
    evaluations = []

    for name, clf in candidates.items():
        clf.fit(X_train, y_train)
        trained_models[name] = clf
        evaluations.append(evaluate_classifier(name, clf, X_test, y_test))

    # Select best model by PR-AUC (primary metric for imbalanced fraud detection), tie-breaking on F1-score
    best_eval = max(evaluations, key=lambda m: (m["pr_auc"], m["f1_score"]))
    best_eval["is_selected"] = True
    best_name = best_eval["model_name"]
    best_model = trained_models[best_name]

    model_version = f"{best_name.lower().replace(' ', '-')}-paysim-{datetime.now(timezone.utc).strftime('%Y%m%d')}"

    settings.ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {
            "model": best_model,
            "model_name": best_name,
            "model_version": model_version,
            "feature_columns": ENGINEERED_FEATURE_COLUMNS,
        },
        settings.MODEL_PATH,
    )

    report = {
        "trained": True,
        "selected_model_version": model_version,
        "last_training_date": datetime.now(timezone.utc).isoformat(),
        "dataset_name": "PaySim Synthetic Financial Dataset",
        "total_records": int(len(df)),
        "fraud_prevalence_pct": round(float(y.mean() * 100.0), 4),
        "feature_count": len(ENGINEERED_FEATURE_COLUMNS),
        "split_strategy": "Stratified 80/20 Train-Test Split",
        "models": evaluations,
    }

    settings.REPORT_PATH.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Training complete. Selected {best_name} (PR-AUC={best_eval['pr_auc']}, F1={best_eval['f1_score']}).")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train PayGuard AI PaySim fraud models")
    parser.add_argument("--csv", required=True, help="Path to PaySim CSV dataset")
    args = parser.parse_args()
    train_and_select(args.csv)
