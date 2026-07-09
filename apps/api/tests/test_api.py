"""API and policy engine tests."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app
from app.models.schemas import CostMatrix, PolicyDefinition, PolicyRule, RuleCondition
from app.services.rules import decide_case, evaluate_rule
from app.services.simulator import simulate_policy

client = TestClient(app)


def test_health() -> None:
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_demo_summary() -> None:
    res = client.get("/api/demo")
    assert res.status_code == 200
    body = res.json()
    assert body["rows"] > 0
    assert "risk_score" in body["columns"]


def test_rule_evaluation() -> None:
    rule = PolicyRule(
        id="r1",
        name="High risk",
        action="escalate",
        logic="and",
        conditions=[
            RuleCondition(field="risk_score", op=">=", value=0.7),
            RuleCondition(field="prior_complaints", op=">=", value=1),
        ],
    )
    assert evaluate_rule({"risk_score": 0.8, "prior_complaints": 2}, rule) is True
    assert evaluate_rule({"risk_score": 0.8, "prior_complaints": 0}, rule) is False


def test_decide_case_threshold() -> None:
    policy = PolicyDefinition(
        id="p1",
        name="T",
        threshold=0.6,
        rules=[],
        default_action="approve",
    )
    action, acted, matched, _ = decide_case({"risk_score": 0.75, "need_action": 1}, policy)
    assert action == "escalate"
    assert acted is True
    assert matched == []


def test_simulate_endpoint() -> None:
    policy = {
        "id": "policy-test",
        "name": "Test Policy",
        "threshold": 0.55,
        "score_field": "risk_score",
        "default_action": "approve",
        "cost_matrix": {
            "true_positive": 40,
            "false_positive": -50,
            "false_negative": -120,
            "true_negative": 5,
        },
        "rules": [
            {
                "id": "r1",
                "name": "Escalate high risk",
                "action": "escalate",
                "logic": "and",
                "enabled": True,
                "conditions": [{"field": "risk_score", "op": ">=", "value": 0.7}],
            }
        ],
    }
    res = client.post(
        "/api/simulate",
        json={"policy": policy, "include_audit": True, "sensitivity_steps": 5},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["metrics"]["cases"] > 0
    assert len(body["sensitivity"]) == 5
    assert "executive_memo" in body


def test_compare_endpoint() -> None:
    res = client.get("/api/demo/policies")
    policies = res.json()["policies"]
    cmp = client.post("/api/compare", json={"policies": policies})
    assert cmp.status_code == 200
    body = cmp.json()
    assert body["winner_policy_id"]
    assert len(body["rankings"]) == 3


def test_simulate_policy_service() -> None:
    policy = PolicyDefinition(
        id="svc",
        name="Service",
        threshold=0.5,
        cost_matrix=CostMatrix(),
        rules=[],
    )
    result = simulate_policy(policy, include_audit=False, sensitivity_steps=3)
    assert result.metrics.cases > 0
    assert len(result.sensitivity) == 3
