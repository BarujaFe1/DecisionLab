export type CostMatrix = {
  true_positive: number;
  false_positive: number;
  false_negative: number;
  true_negative: number;
};

export type RuleCondition = {
  field: string;
  op: ">" | ">=" | "<" | "<=" | "==" | "!=";
  value: number | string | boolean;
};

export type PolicyRule = {
  id: string;
  name: string;
  action: "approve" | "review" | "reject" | "discount" | "prioritize" | "escalate";
  conditions: RuleCondition[];
  logic: "and" | "or";
  enabled: boolean;
};

export type PolicyDefinition = {
  id: string;
  name: string;
  description: string;
  version: string;
  threshold: number;
  score_field: string;
  rules: PolicyRule[];
  default_action: "approve" | "review" | "reject";
  cost_matrix: CostMatrix;
};

export type DecisionCase = {
  case_id: string;
  segment: string;
  channel: string;
  risk_score: number;
  order_value: number;
  days_since_signup: number;
  prior_complaints: number;
  loyalty_tier: number;
  region_index: number;
  need_action: number;
};

export type ConfusionCounts = {
  true_positive: number;
  false_positive: number;
  false_negative: number;
  true_negative: number;
};

export type PolicyMetrics = {
  cases: number;
  acted: number;
  precision: number;
  recall: number;
  specificity: number;
  f1: number;
  expected_cost: number;
  cost_per_case: number;
  action_mix: Record<string, number>;
  confusion: ConfusionCounts;
  fairness: {
    action_rate_overall: number;
    action_rate_by_segment: Record<string, number>;
    max_segment_gap: number;
    note: string;
  };
};

export type SensitivityPoint = {
  threshold: number;
  expected_cost: number;
  precision: number;
  recall: number;
  acted: number;
};

export type AuditEvent = {
  case_id: string;
  score: number;
  ground_truth: boolean;
  decided_action: string;
  acted: boolean;
  matched_rules: string[];
  cost: number;
  segment: string;
  rationale: string;
};

export type SimulationResult = {
  policy_id: string;
  policy_name: string;
  threshold: number;
  metrics: PolicyMetrics;
  sensitivity: SensitivityPoint[];
  tradeoffs: string[];
  audit_trail: AuditEvent[];
  executive_memo: string;
  notice: string;
};

export type CompareResult = {
  rankings: Array<{
    policy_id: string;
    policy_name: string;
    expected_cost: number;
    precision: number;
    recall: number;
    f1: number;
    acted: number;
  }>;
  winner_policy_id: string;
  summary: string;
  results: SimulationResult[];
};

export type DemoSummary = {
  name: string;
  description: string;
  rows: number;
  columns: string[];
  positive_rate: number;
  segments: string[];
  score_field: string;
  path: string;
  notice: string;
};
