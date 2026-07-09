"""Policy simulation, cost matrix evaluation and sensitivity analysis."""

from __future__ import annotations

from typing import Any

import numpy as np
import pandas as pd

from app.models.schemas import (
    AuditEvent,
    ConfusionCounts,
    CostMatrix,
    PolicyDefinition,
    PolicyMetrics,
    SensitivityPoint,
    SimulationResult,
)
from app.services.demo_data import load_demo_frame
from app.services.rules import decide_case


def _case_cost(y_true: bool, acted: bool, matrix: CostMatrix) -> float:
    if y_true and acted:
        return matrix.true_positive
    if (not y_true) and acted:
        return matrix.false_positive
    if y_true and (not acted):
        return matrix.false_negative
    return matrix.true_negative


def _safe_div(n: float, d: float) -> float:
    return float(n / d) if d else 0.0


def _metrics_from_arrays(
    y_true: np.ndarray,
    acted: np.ndarray,
    actions: list[str],
    costs: np.ndarray,
    segments: list[str],
) -> PolicyMetrics:
    tp = int(((y_true == 1) & (acted == 1)).sum())
    fp = int(((y_true == 0) & (acted == 1)).sum())
    fn = int(((y_true == 1) & (acted == 0)).sum())
    tn = int(((y_true == 0) & (acted == 0)).sum())

    precision = _safe_div(tp, tp + fp)
    recall = _safe_div(tp, tp + fn)
    specificity = _safe_div(tn, tn + fp)
    f1 = _safe_div(2 * precision * recall, precision + recall) if (precision + recall) else 0.0

    action_mix: dict[str, int] = {}
    for a in actions:
        action_mix[a] = action_mix.get(a, 0) + 1

    # Simple segment fairness: action rate gap vs overall
    overall_rate = float(acted.mean()) if len(acted) else 0.0
    seg_rates: dict[str, float] = {}
    for seg in sorted(set(segments)):
        mask = np.array([s == seg for s in segments])
        seg_rates[seg] = float(acted[mask].mean()) if mask.any() else 0.0
    max_gap = float(max(seg_rates.values()) - min(seg_rates.values())) if seg_rates else 0.0

    expected_cost = float(costs.sum())
    return PolicyMetrics(
        cases=int(len(y_true)),
        acted=int(acted.sum()),
        precision=round(precision, 4),
        recall=round(recall, 4),
        specificity=round(specificity, 4),
        f1=round(f1, 4),
        expected_cost=round(expected_cost, 2),
        cost_per_case=round(_safe_div(expected_cost, len(y_true)), 4),
        action_mix=action_mix,
        confusion=ConfusionCounts(
            true_positive=tp,
            false_positive=fp,
            false_negative=fn,
            true_negative=tn,
        ),
        fairness={
            "action_rate_overall": round(overall_rate, 4),
            "action_rate_by_segment": {k: round(v, 4) for k, v in seg_rates.items()},
            "max_segment_gap": round(max_gap, 4),
            "note": "Descriptive segment gaps on synthetic data — not a legal fairness audit.",
        },
    )


def _run_at_threshold(
    df: pd.DataFrame,
    policy: PolicyDefinition,
    threshold: float,
    include_audit: bool,
) -> tuple[PolicyMetrics, list[AuditEvent]]:
    local = policy.model_copy(deep=True)
    local.threshold = threshold

    y_true_list: list[int] = []
    acted_list: list[int] = []
    actions: list[str] = []
    costs: list[float] = []
    segments: list[str] = []
    audit: list[AuditEvent] = []

    for row in df.to_dict(orient="records"):
        action, acted, matched, rationale = decide_case(row, local)
        y_true = bool(int(row["need_action"]))
        cost = _case_cost(y_true, acted, local.cost_matrix)

        y_true_list.append(int(y_true))
        acted_list.append(int(acted))
        actions.append(action)
        costs.append(cost)
        segments.append(str(row.get("segment", "unknown")))

        if include_audit:
            audit.append(
                AuditEvent(
                    case_id=str(row["case_id"]),
                    score=float(row[local.score_field]),
                    ground_truth=y_true,
                    decided_action=action,
                    acted=acted,
                    matched_rules=matched,
                    cost=round(cost, 2),
                    segment=str(row.get("segment", "unknown")),
                    rationale=rationale,
                )
            )

    metrics = _metrics_from_arrays(
        np.array(y_true_list),
        np.array(acted_list),
        actions,
        np.array(costs, dtype=float),
        segments,
    )
    return metrics, audit


def _tradeoffs(metrics: PolicyMetrics, sensitivity: list[SensitivityPoint], threshold: float) -> list[str]:
    notes: list[str] = []
    c = metrics.confusion
    notes.append(
        f"At threshold {threshold:.2f}: TP={c.true_positive}, FP={c.false_positive}, "
        f"FN={c.false_negative}, TN={c.true_negative}."
    )
    notes.append(
        f"Expected total cost {metrics.expected_cost:.2f} "
        f"({metrics.cost_per_case:.2f} per case)."
    )
    if sensitivity:
        best = min(sensitivity, key=lambda p: p.expected_cost)
        notes.append(
            f"Sensitivity sweep best cost at threshold {best.threshold:.2f} "
            f"(cost {best.expected_cost:.2f})."
        )
        if abs(best.threshold - threshold) > 0.05:
            notes.append(
                "Current threshold is away from the cost-minimizing point — "
                "consider exploring the threshold slider."
            )
    gap = float(metrics.fairness.get("max_segment_gap", 0))
    if gap >= 0.15:
        notes.append(
            f"Segment action-rate gap is {gap:.2f}. Review constraint/fairness panel before rollout."
        )
    else:
        notes.append("Segment action-rate gap is moderate on the synthetic demo.")
    return notes


def _executive_memo(policy: PolicyDefinition, metrics: PolicyMetrics) -> str:
    c = metrics.confusion
    return (
        f"## Decision Memo — {policy.name}\n\n"
        f"**Policy:** {policy.name} (v{policy.version}) at threshold **{policy.threshold:.2f}**.\n\n"
        f"**Outcome on demo cases:** acted on {metrics.acted}/{metrics.cases} cases. "
        f"Precision {metrics.precision:.2%}, recall {metrics.recall:.2%}, "
        f"expected cost **{metrics.expected_cost:.2f}**.\n\n"
        f"**Error profile:** FP={c.false_positive} (unnecessary action), "
        f"FN={c.false_negative} (missed need). "
        f"Choose thresholds by comparing these costs, not by intuition alone.\n\n"
        f"**Governance:** This memo is a simulation artifact. Do not deploy without "
        f"human review, capacity constraints and monitoring of real outcomes.\n"
    )


def simulate_policy(
    policy: PolicyDefinition,
    *,
    include_audit: bool = True,
    sensitivity_steps: int = 9,
) -> SimulationResult:
    df = load_demo_frame()
    metrics, audit = _run_at_threshold(df, policy, policy.threshold, include_audit)

    thresholds = np.linspace(0.2, 0.9, sensitivity_steps)
    sensitivity: list[SensitivityPoint] = []
    for t in thresholds:
        m, _ = _run_at_threshold(df, policy, float(t), include_audit=False)
        sensitivity.append(
            SensitivityPoint(
                threshold=round(float(t), 3),
                expected_cost=m.expected_cost,
                precision=m.precision,
                recall=m.recall,
                acted=m.acted,
            )
        )

    return SimulationResult(
        policy_id=policy.id,
        policy_name=policy.name,
        threshold=policy.threshold,
        metrics=metrics,
        sensitivity=sensitivity,
        tradeoffs=_tradeoffs(metrics, sensitivity, policy.threshold),
        audit_trail=audit[:80] if include_audit else [],
        executive_memo=_executive_memo(policy, metrics),
        notice=(
            "Simulation on synthetic cases with known need_action labels. "
            "Costs are illustrative. Not a production decision engine."
        ),
    )


def compare_policies(policies: list[PolicyDefinition]) -> dict[str, Any]:
    results = [simulate_policy(p, include_audit=False) for p in policies]
    rankings = sorted(
        [
            {
                "policy_id": r.policy_id,
                "policy_name": r.policy_name,
                "expected_cost": r.metrics.expected_cost,
                "precision": r.metrics.precision,
                "recall": r.metrics.recall,
                "f1": r.metrics.f1,
                "acted": r.metrics.acted,
            }
            for r in results
        ],
        key=lambda x: x["expected_cost"],
    )
    winner = rankings[0]
    summary = (
        f"Lowest expected cost: **{winner['policy_name']}** "
        f"({winner['expected_cost']:.2f}). "
        "Validate recall/precision trade-offs and segment gaps before choosing a winner."
    )
    return {
        "rankings": rankings,
        "winner_policy_id": winner["policy_id"],
        "summary": summary,
        "results": results,
    }
