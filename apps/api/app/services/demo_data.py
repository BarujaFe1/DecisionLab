"""Synthetic operational decision cases for DecisionLab."""

from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd

SEED_PATH = Path(__file__).resolve().parents[4] / "data" / "seed" / "ops_decision_cases.csv"


def generate_demo_frame(n: int = 400, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    segments = np.array(["retail", "smb", "enterprise", "education"])
    channels = np.array(["organic", "paid", "referral", "partner"])

    segment = rng.choice(segments, size=n, p=[0.35, 0.30, 0.20, 0.15])
    channel = rng.choice(channels, size=n, p=[0.40, 0.30, 0.20, 0.10])

    base = {
        "retail": 0.22,
        "smb": 0.35,
        "enterprise": 0.48,
        "education": 0.28,
    }
    channel_lift = {
        "organic": 0.00,
        "paid": 0.08,
        "referral": -0.04,
        "partner": 0.05,
    }

    risk_score = np.clip(
        rng.normal(
            loc=np.array([base[s] + channel_lift[c] for s, c in zip(segment, channel)]),
            scale=0.14,
        ),
        0.02,
        0.98,
    )
    order_value = np.round(rng.lognormal(mean=4.2, sigma=0.55, size=n), 2)
    days_since_signup = rng.integers(1, 365, size=n)
    prior_complaints = rng.poisson(lam=0.6, size=n)
    loyalty_tier = rng.integers(1, 5, size=n)
    region_index = rng.integers(0, 5, size=n)

    # Latent need-to-act probability (ground truth for simulation only)
    latent = (
        0.85 * risk_score
        + 0.00035 * order_value
        + 0.06 * prior_complaints
        - 0.02 * loyalty_tier
        + rng.normal(0, 0.10, size=n)
    )
    need_action = (latent > 0.38).astype(int)

    df = pd.DataFrame(
        {
            "case_id": [f"CASE-{i:04d}" for i in range(1, n + 1)],
            "segment": segment,
            "channel": channel,
            "risk_score": np.round(risk_score, 4),
            "order_value": order_value,
            "days_since_signup": days_since_signup,
            "prior_complaints": prior_complaints,
            "loyalty_tier": loyalty_tier,
            "region_index": region_index,
            "need_action": need_action,
        }
    )
    return df


def ensure_seed_csv() -> Path:
    SEED_PATH.parent.mkdir(parents=True, exist_ok=True)
    if not SEED_PATH.exists():
        generate_demo_frame().to_csv(SEED_PATH, index=False)
    return SEED_PATH


def load_demo_frame() -> pd.DataFrame:
    path = ensure_seed_csv()
    return pd.read_csv(path)


def load_demo_summary() -> dict:
    df = load_demo_frame()
    return {
        "name": "ops_decision_cases",
        "description": (
            "Synthetic operational cases for policy simulation: risk scores, "
            "order value, complaints, loyalty and segment labels with a latent "
            "need-to-act ground truth used only for offline evaluation."
        ),
        "rows": int(len(df)),
        "columns": list(df.columns),
        "positive_rate": float(df["need_action"].mean()),
        "segments": sorted(df["segment"].unique().tolist()),
        "score_field": "risk_score",
        "path": "data/seed/ops_decision_cases.csv",
        "notice": (
            "Synthetic data only. Ground truth exists for simulation and audit "
            "demos — not for automated decisions about real people."
        ),
    }


def default_policies() -> list[dict]:
    """Three starter policies for comparison demos."""
    cost = {
        "true_positive": 40.0,
        "false_positive": -55.0,
        "false_negative": -130.0,
        "true_negative": 8.0,
    }
    return [
        {
            "id": "policy-threshold-conservative",
            "name": "Conservative Threshold",
            "description": "Act only on high risk; prefer fewer false positives.",
            "version": "1.0.0",
            "threshold": 0.72,
            "score_field": "risk_score",
            "default_action": "approve",
            "cost_matrix": cost,
            "rules": [
                {
                    "id": "c-r1",
                    "name": "High risk escalate",
                    "action": "escalate",
                    "logic": "and",
                    "enabled": True,
                    "conditions": [
                        {"field": "risk_score", "op": ">=", "value": 0.72},
                        {"field": "prior_complaints", "op": ">=", "value": 1},
                    ],
                },
                {
                    "id": "c-r2",
                    "name": "High value review",
                    "action": "review",
                    "logic": "and",
                    "enabled": True,
                    "conditions": [
                        {"field": "order_value", "op": ">=", "value": 250},
                        {"field": "risk_score", "op": ">=", "value": 0.55},
                    ],
                },
            ],
        },
        {
            "id": "policy-threshold-balanced",
            "name": "Balanced Review Gate",
            "description": "Mid threshold with review-first default for uncertain cases.",
            "version": "1.0.0",
            "threshold": 0.58,
            "score_field": "risk_score",
            "default_action": "review",
            "cost_matrix": cost,
            "rules": [
                {
                    "id": "b-r1",
                    "name": "Risk + complaints",
                    "action": "escalate",
                    "logic": "and",
                    "enabled": True,
                    "conditions": [
                        {"field": "risk_score", "op": ">=", "value": 0.58},
                        {"field": "prior_complaints", "op": ">=", "value": 1},
                    ],
                },
                {
                    "id": "b-r2",
                    "name": "Enterprise prioritize",
                    "action": "prioritize",
                    "logic": "and",
                    "enabled": True,
                    "conditions": [
                        {"field": "segment", "op": "==", "value": "enterprise"},
                        {"field": "risk_score", "op": ">=", "value": 0.5},
                    ],
                },
            ],
        },
        {
            "id": "policy-threshold-aggressive",
            "name": "Aggressive Capture",
            "description": "Lower threshold to catch more true needs; accept more FP cost.",
            "version": "1.0.0",
            "threshold": 0.45,
            "score_field": "risk_score",
            "default_action": "approve",
            "cost_matrix": cost,
            "rules": [
                {
                    "id": "a-r1",
                    "name": "Medium risk act",
                    "action": "prioritize",
                    "logic": "or",
                    "enabled": True,
                    "conditions": [
                        {"field": "risk_score", "op": ">=", "value": 0.45},
                        {"field": "prior_complaints", "op": ">=", "value": 2},
                    ],
                },
                {
                    "id": "a-r2",
                    "name": "Loyalty discount gate",
                    "action": "discount",
                    "logic": "and",
                    "enabled": True,
                    "conditions": [
                        {"field": "loyalty_tier", "op": ">=", "value": 3},
                        {"field": "risk_score", "op": "<", "value": 0.35},
                    ],
                },
            ],
        },
    ]
