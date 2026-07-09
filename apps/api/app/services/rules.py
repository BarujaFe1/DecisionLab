"""Lightweight rule evaluation engine (JSONLogic-inspired)."""

from __future__ import annotations

from typing import Any

from app.models.schemas import PolicyDefinition, PolicyRule, RuleCondition


def _compare(left: Any, op: str, right: Any) -> bool:
    try:
        if op == ">":
            return left > right
        if op == ">=":
            return left >= right
        if op == "<":
            return left < right
        if op == "<=":
            return left <= right
        if op == "==":
            return left == right
        if op == "!=":
            return left != right
    except TypeError:
        return False
    return False


def evaluate_condition(row: dict[str, Any], condition: RuleCondition) -> bool:
    if condition.field not in row:
        return False
    return _compare(row[condition.field], condition.op, condition.value)


def evaluate_rule(row: dict[str, Any], rule: PolicyRule) -> bool:
    if not rule.enabled or not rule.conditions:
        return False
    results = [evaluate_condition(row, c) for c in rule.conditions]
    if rule.logic == "or":
        return any(results)
    return all(results)


def decide_case(row: dict[str, Any], policy: PolicyDefinition) -> tuple[str, bool, list[str], str]:
    """
    Returns (action, acted, matched_rule_ids, rationale).

    `acted` means the policy chose an intervention (not a pure no-op approve/pass).
    For evaluation against need_action, we treat escalate/review/prioritize/discount/reject
    as positive decisions when score also clears threshold, or when a matching rule fires.
    """
    score = float(row.get(policy.score_field, 0.0))
    matched: list[str] = []
    for rule in policy.rules:
        if evaluate_rule(row, rule):
            matched.append(rule.id)

    if matched:
        # First matching enabled rule wins (documented priority order)
        winning = next(r for r in policy.rules if r.id == matched[0])
        action = winning.action
        acted = action != "approve"
        rationale = f"Matched rule `{winning.name}` ({winning.id}); score={score:.3f}."
        return action, acted, matched, rationale

    if score >= policy.threshold:
        action = "escalate"
        acted = True
        rationale = (
            f"No rule matched; score {score:.3f} >= threshold {policy.threshold:.3f} → escalate."
        )
        return action, acted, matched, rationale

    action = policy.default_action
    acted = action in {"review", "reject", "escalate", "prioritize", "discount"}
    # Default approve below threshold = do not act
    if action == "approve" and score < policy.threshold:
        acted = False
    rationale = (
        f"No rule matched; score {score:.3f} < threshold {policy.threshold:.3f} "
        f"→ default `{action}`."
    )
    return action, acted, matched, rationale
