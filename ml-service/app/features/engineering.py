import numpy as np
import pandas as pd

PAYSIM_TRANSACTION_TYPES = ["PAYMENT", "TRANSFER", "CASH_OUT", "DEBIT", "CASH_IN"]

ENGINEERED_FEATURE_COLUMNS = [
    "amount",
    "log_amount",
    "orig_balance_diff",
    "orig_balance_error",
    "orig_zero_after_txn",
    "dest_balance_diff",
    "dest_balance_error",
    "dest_zero_before_txn",
    "hour_of_day",
    "day_index",
    "hour_sin",
    "hour_cos",
    "type_PAYMENT",
    "type_TRANSFER",
    "type_CASH_OUT",
    "type_DEBIT",
    "type_CASH_IN",
]


def engineer_paysim_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Transform raw PaySim columns into predictive features.

    Strictly uses:
    - transaction type
    - amount
    - origin balance changes (oldbalanceOrg, newbalanceOrig)
    - destination balance changes (oldbalanceDest, newbalanceDest)
    - transaction time (step)

    Excludes customer identifiers (nameOrig, nameDest) and isFlaggedFraud
    to prevent memorization and target leakage.
    """
    work = df.copy()

    amount = work["amount"].astype(float)
    old_org = work["oldbalanceOrg"].astype(float)
    new_org = work["newbalanceOrig"].astype(float)
    old_dest = work["oldbalanceDest"].astype(float)
    new_dest = work["newbalanceDest"].astype(float)
    step = work["step"].astype(int)

    features = pd.DataFrame(index=work.index)
    features["amount"] = amount
    features["log_amount"] = np.log1p(np.maximum(amount, 0.0))

    # Origin balance dynamics
    features["orig_balance_diff"] = old_org - new_org
    features["orig_balance_error"] = new_org + amount - old_org
    features["orig_zero_after_txn"] = ((new_org == 0.0) & (old_org > 0.0)).astype(int)

    # Destination balance dynamics
    features["dest_balance_diff"] = new_dest - old_dest
    features["dest_balance_error"] = old_dest + amount - new_dest
    features["dest_zero_before_txn"] = (
        (old_dest == 0.0) & (new_dest == 0.0) & (amount > 0.0)
    ).astype(int)

    # Temporal encodings from PaySim hourly step
    hour_of_day = step % 24
    features["hour_of_day"] = hour_of_day
    features["day_index"] = step // 24
    features["hour_sin"] = np.sin(2.0 * np.pi * hour_of_day / 24.0)
    features["hour_cos"] = np.cos(2.0 * np.pi * hour_of_day / 24.0)

    # One-hot encode PaySim transaction types deterministically
    tx_type = work["type"].astype(str).str.upper()
    for t in PAYSIM_TRANSACTION_TYPES:
        features[f"type_{t}"] = (tx_type == t).astype(int)

    return features[ENGINEERED_FEATURE_COLUMNS]
