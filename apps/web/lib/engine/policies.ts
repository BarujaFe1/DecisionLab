import type { CostMatrix, PolicyDefinition } from "./types";

const sharedCost: CostMatrix = {
  true_positive: 40,
  false_positive: -55,
  false_negative: -130,
  true_negative: 8,
};

/** Three demo policies for the live lab checklist. */
export const DEMO_POLICIES: PolicyDefinition[] = [
  {
    id: "policy-threshold-conservative",
    name: "Conservative Threshold",
    description: "Act only on high risk; prefer fewer false positives.",
    version: "1.0.0",
    threshold: 0.72,
    score_field: "risk_score",
    default_action: "approve",
    cost_matrix: { ...sharedCost },
    rules: [
      {
        id: "c-r1",
        name: "High risk escalate",
        action: "escalate",
        logic: "and",
        enabled: true,
        conditions: [
          { field: "risk_score", op: ">=", value: 0.72 },
          { field: "prior_complaints", op: ">=", value: 1 },
        ],
      },
      {
        id: "c-r2",
        name: "High value review",
        action: "review",
        logic: "and",
        enabled: true,
        conditions: [
          { field: "order_value", op: ">=", value: 250 },
          { field: "risk_score", op: ">=", value: 0.55 },
        ],
      },
    ],
  },
  {
    id: "policy-threshold-balanced",
    name: "Balanced Review Gate",
    description: "Mid threshold with review-first default for uncertain cases.",
    version: "1.0.0",
    threshold: 0.58,
    score_field: "risk_score",
    default_action: "review",
    cost_matrix: { ...sharedCost },
    rules: [
      {
        id: "b-r1",
        name: "Risk + complaints",
        action: "escalate",
        logic: "and",
        enabled: true,
        conditions: [
          { field: "risk_score", op: ">=", value: 0.58 },
          { field: "prior_complaints", op: ">=", value: 1 },
        ],
      },
      {
        id: "b-r2",
        name: "Enterprise prioritize",
        action: "prioritize",
        logic: "and",
        enabled: true,
        conditions: [
          { field: "segment", op: "==", value: "enterprise" },
          { field: "risk_score", op: ">=", value: 0.5 },
        ],
      },
    ],
  },
  {
    id: "policy-threshold-aggressive",
    name: "Aggressive Capture",
    description: "Lower threshold to catch more true needs; accept more FP cost.",
    version: "1.0.0",
    threshold: 0.45,
    score_field: "risk_score",
    default_action: "approve",
    cost_matrix: { ...sharedCost },
    rules: [
      {
        id: "a-r1",
        name: "Medium risk act",
        action: "prioritize",
        logic: "or",
        enabled: true,
        conditions: [
          { field: "risk_score", op: ">=", value: 0.45 },
          { field: "prior_complaints", op: ">=", value: 2 },
        ],
      },
      {
        id: "a-r2",
        name: "Loyalty discount gate",
        action: "discount",
        logic: "and",
        enabled: true,
        conditions: [
          { field: "loyalty_tier", op: ">=", value: 3 },
          { field: "risk_score", op: "<", value: 0.35 },
        ],
      },
    ],
  },
];
