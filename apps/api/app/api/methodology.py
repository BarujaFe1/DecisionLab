"""Methodology and product scope documentation."""

from fastapi import APIRouter

router = APIRouter(tags=["methodology"])


@router.get("/methodology")
def methodology() -> dict:
    return {
        "product": "DecisionLab",
        "thesis": (
            "Design, simulate and audit decision policies before production using "
            "expected cost, constraints, sensitivity and scenarios."
        ),
        "mvp_components": [
            "Synthetic case dataset",
            "Visual policy builder (rules + threshold)",
            "Decision simulator",
            "Cost matrix",
            "Policy comparison",
            "Sensitivity analysis",
            "Trade-off report / executive memo",
            "Decision audit trail",
        ],
        "evaluation": {
            "labels": "Synthetic need_action ground truth for offline simulation only",
            "metrics": ["precision", "recall", "specificity", "f1", "expected_cost"],
            "cost_matrix": ["TP", "FP", "FN", "TN"],
            "sensitivity": "Threshold sweep of expected cost / precision / recall",
            "fairness": "Descriptive segment action-rate gaps (not a legal audit)",
        },
        "out_of_scope": [
            "Enterprise rules platform",
            "Promise of perfect automated decisions",
            "Complex ML when rules + simulation already demonstrate value",
        ],
        "notice": (
            "DecisionLab is a portfolio decision-intelligence lab. "
            "It helps teams reason about policies; it does not replace human accountability."
        ),
    }
