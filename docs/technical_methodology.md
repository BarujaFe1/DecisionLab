# DecisionLab — Technical Methodology

## Decision framing
Each synthetic case has features (`risk_score`, `order_value`, complaints, loyalty, segment) and a latent `need_action` label used **only** for offline simulation.

A policy maps a case to an action via:
1. Ordered rule matching (AND/OR conditions)
2. Threshold fallback on `score_field`
3. Default action when neither fires

`acted` is true when the policy chooses an intervention (escalate/review/prioritize/discount/reject), false for a pure pass/approve below threshold.

## Cost matrix
```
cost = TP·c_tp + FP·c_fp + FN·c_fn + TN·c_tn
```
Expected cost is the sum across cases. This makes false negatives and false positives economically comparable.

## Sensitivity
Thresholds are swept on a grid (default 9 points from 0.20 to 0.90). For each point the engine recomputes expected cost, precision, recall and action volume.

## Fairness (descriptive)
Action rates are computed by `segment`. `max_segment_gap` is a review signal, not a legal fairness certification.

## Stack choices
- FastAPI + Pydantic for typed policy payloads
- Pandas/NumPy for vector-friendly evaluation helpers
- Next.js + Recharts for policy builder and sensitivity curves
- Lightweight rule evaluator (JSONLogic-inspired) instead of a heavy BRMS
