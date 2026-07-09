"""Request/response schemas for DecisionLab."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


class CostMatrix(BaseModel):
    true_positive: float = Field(0.0, description="Benefit or cost when correctly acting")
    false_positive: float = Field(-50.0, description="Cost of acting when should not")
    false_negative: float = Field(-120.0, description="Cost of missing a needed action")
    true_negative: float = Field(5.0, description="Benefit of correctly not acting")


class RuleCondition(BaseModel):
    field: str
    op: Literal[">", ">=", "<", "<=", "==", "!="]
    value: float | str | bool


class PolicyRule(BaseModel):
    id: str
    name: str
    action: Literal["approve", "review", "reject", "discount", "prioritize", "escalate"]
    conditions: list[RuleCondition] = Field(default_factory=list)
    logic: Literal["and", "or"] = "and"
    enabled: bool = True


class PolicyDefinition(BaseModel):
    id: str
    name: str
    description: str = ""
    version: str = "1.0.0"
    threshold: float = Field(0.5, ge=0.0, le=1.0)
    score_field: str = "risk_score"
    rules: list[PolicyRule] = Field(default_factory=list)
    default_action: Literal["approve", "review", "reject"] = "review"
    cost_matrix: CostMatrix = Field(default_factory=CostMatrix)


class SimulateRequest(BaseModel):
    policy: PolicyDefinition
    dataset: Literal["demo"] = "demo"
    include_audit: bool = True
    sensitivity_steps: int = Field(9, ge=3, le=21)


class CompareRequest(BaseModel):
    policies: list[PolicyDefinition] = Field(min_length=2, max_length=4)
    dataset: Literal["demo"] = "demo"


class ConfusionCounts(BaseModel):
    true_positive: int
    false_positive: int
    false_negative: int
    true_negative: int


class PolicyMetrics(BaseModel):
    cases: int
    acted: int
    precision: float
    recall: float
    specificity: float
    f1: float
    expected_cost: float
    cost_per_case: float
    action_mix: dict[str, int]
    confusion: ConfusionCounts
    fairness: dict[str, Any]


class SensitivityPoint(BaseModel):
    threshold: float
    expected_cost: float
    precision: float
    recall: float
    acted: int


class AuditEvent(BaseModel):
    case_id: str
    score: float
    ground_truth: bool
    decided_action: str
    acted: bool
    matched_rules: list[str]
    cost: float
    segment: str
    rationale: str


class SimulationResult(BaseModel):
    policy_id: str
    policy_name: str
    threshold: float
    metrics: PolicyMetrics
    sensitivity: list[SensitivityPoint]
    tradeoffs: list[str]
    audit_trail: list[AuditEvent]
    executive_memo: str
    notice: str


class CompareResult(BaseModel):
    rankings: list[dict[str, Any]]
    winner_policy_id: str
    summary: str
    results: list[SimulationResult]


class DemoSummary(BaseModel):
    name: str
    description: str
    rows: int
    columns: list[str]
    positive_rate: float
    segments: list[str]
    score_field: str
    path: str
    notice: str
