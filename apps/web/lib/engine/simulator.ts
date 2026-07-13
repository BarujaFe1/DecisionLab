import type {
  AuditEvent,
  CompareResult,
  CostMatrix,
  DecisionCase,
  DemoSummary,
  PolicyDefinition,
  PolicyMetrics,
  PolicyRule,
  RuleCondition,
  SensitivityPoint,
  SimulationResult,
} from "./types";

function compare(left: unknown, op: RuleCondition["op"], right: unknown): boolean {
  try {
    switch (op) {
      case ">":
        return (left as number) > (right as number);
      case ">=":
        return (left as number) >= (right as number);
      case "<":
        return (left as number) < (right as number);
      case "<=":
        return (left as number) <= (right as number);
      case "==":
        return left === right;
      case "!=":
        return left !== right;
      default:
        return false;
    }
  } catch {
    return false;
  }
}

function evaluateCondition(row: DecisionCase, condition: RuleCondition): boolean {
  const left = (row as Record<string, unknown>)[condition.field];
  if (left === undefined) return false;
  return compare(left, condition.op, condition.value);
}

function evaluateRule(row: DecisionCase, rule: PolicyRule): boolean {
  if (!rule.enabled || rule.conditions.length === 0) return false;
  const results = rule.conditions.map((c) => evaluateCondition(row, c));
  return rule.logic === "or" ? results.some(Boolean) : results.every(Boolean);
}

function decideCase(
  row: DecisionCase,
  policy: PolicyDefinition,
): { action: string; acted: boolean; matched: string[]; rationale: string } {
  const score = Number((row as Record<string, unknown>)[policy.score_field] ?? 0);
  const matched: string[] = [];
  for (const rule of policy.rules) {
    if (evaluateRule(row, rule)) matched.push(rule.id);
  }

  if (matched.length > 0) {
    const winning = policy.rules.find((r) => r.id === matched[0])!;
    return {
      action: winning.action,
      acted: winning.action !== "approve",
      matched,
      rationale: `Matched rule \`${winning.name}\` (${winning.id}); score=${score.toFixed(3)}.`,
    };
  }

  if (score >= policy.threshold) {
    return {
      action: "escalate",
      acted: true,
      matched,
      rationale: `No rule matched; score ${score.toFixed(3)} >= threshold ${policy.threshold.toFixed(3)} → escalate.`,
    };
  }

  const action = policy.default_action;
  let acted = ["review", "reject", "escalate", "prioritize", "discount"].includes(action);
  if (action === "approve" && score < policy.threshold) acted = false;
  return {
    action,
    acted,
    matched,
    rationale: `No rule matched; score ${score.toFixed(3)} < threshold ${policy.threshold.toFixed(3)} → default \`${action}\`.`,
  };
}

function caseCost(yTrue: boolean, acted: boolean, matrix: CostMatrix): number {
  if (yTrue && acted) return matrix.true_positive;
  if (!yTrue && acted) return matrix.false_positive;
  if (yTrue && !acted) return matrix.false_negative;
  return matrix.true_negative;
}

function safeDiv(n: number, d: number): number {
  return d ? n / d : 0;
}

function metricsFromRun(
  yTrue: number[],
  acted: number[],
  actions: string[],
  costs: number[],
  segments: string[],
): PolicyMetrics {
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;
  for (let i = 0; i < yTrue.length; i++) {
    if (yTrue[i] === 1 && acted[i] === 1) tp++;
    else if (yTrue[i] === 0 && acted[i] === 1) fp++;
    else if (yTrue[i] === 1 && acted[i] === 0) fn++;
    else tn++;
  }

  const precision = safeDiv(tp, tp + fp);
  const recall = safeDiv(tp, tp + fn);
  const specificity = safeDiv(tn, tn + fp);
  const f1 = precision + recall ? safeDiv(2 * precision * recall, precision + recall) : 0;

  const actionMix: Record<string, number> = {};
  for (const a of actions) actionMix[a] = (actionMix[a] ?? 0) + 1;

  const overall = acted.length ? acted.reduce((s, v) => s + v, 0) / acted.length : 0;
  const uniqueSegs = [...new Set(segments)].sort();
  const bySeg: Record<string, number> = {};
  for (const seg of uniqueSegs) {
    let n = 0;
    let sum = 0;
    for (let i = 0; i < segments.length; i++) {
      if (segments[i] === seg) {
        n++;
        sum += acted[i];
      }
    }
    bySeg[seg] = n ? sum / n : 0;
  }
  const rates = Object.values(bySeg);
  const maxGap = rates.length ? Math.max(...rates) - Math.min(...rates) : 0;
  const expectedCost = costs.reduce((s, v) => s + v, 0);

  return {
    cases: yTrue.length,
    acted: acted.reduce((s, v) => s + v, 0),
    precision: Number(precision.toFixed(4)),
    recall: Number(recall.toFixed(4)),
    specificity: Number(specificity.toFixed(4)),
    f1: Number(f1.toFixed(4)),
    expected_cost: Number(expectedCost.toFixed(2)),
    cost_per_case: Number(safeDiv(expectedCost, yTrue.length).toFixed(4)),
    action_mix: actionMix,
    confusion: {
      true_positive: tp,
      false_positive: fp,
      false_negative: fn,
      true_negative: tn,
    },
    fairness: {
      action_rate_overall: Number(overall.toFixed(4)),
      action_rate_by_segment: Object.fromEntries(
        Object.entries(bySeg).map(([k, v]) => [k, Number(v.toFixed(4))]),
      ),
      max_segment_gap: Number(maxGap.toFixed(4)),
      note: "Descriptive segment gaps on synthetic data — not a legal fairness audit.",
    },
  };
}

function runAtThreshold(
  cases: DecisionCase[],
  policy: PolicyDefinition,
  threshold: number,
  includeAudit: boolean,
): { metrics: PolicyMetrics; audit: AuditEvent[] } {
  const local = { ...policy, threshold, cost_matrix: { ...policy.cost_matrix } };
  const yTrue: number[] = [];
  const actedArr: number[] = [];
  const actions: string[] = [];
  const costs: number[] = [];
  const segments: string[] = [];
  const audit: AuditEvent[] = [];

  for (const row of cases) {
    const { action, acted, matched, rationale } = decideCase(row, local);
    const truth = Boolean(row.need_action);
    const cost = caseCost(truth, acted, local.cost_matrix);
    yTrue.push(truth ? 1 : 0);
    actedArr.push(acted ? 1 : 0);
    actions.push(action);
    costs.push(cost);
    segments.push(row.segment);

    if (includeAudit) {
      audit.push({
        case_id: row.case_id,
        score: row.risk_score,
        ground_truth: truth,
        decided_action: action,
        acted,
        matched_rules: matched,
        cost: Number(cost.toFixed(2)),
        segment: row.segment,
        rationale,
      });
    }
  }

  return { metrics: metricsFromRun(yTrue, actedArr, actions, costs, segments), audit };
}

function tradeoffs(
  metrics: PolicyMetrics,
  sensitivity: SensitivityPoint[],
  threshold: number,
): string[] {
  const c = metrics.confusion;
  const notes = [
    `At threshold ${threshold.toFixed(2)}: TP=${c.true_positive}, FP=${c.false_positive}, FN=${c.false_negative}, TN=${c.true_negative}.`,
    `Expected total cost ${metrics.expected_cost.toFixed(2)} (${metrics.cost_per_case.toFixed(2)} per case).`,
  ];
  if (sensitivity.length) {
    const best = sensitivity.reduce((a, b) =>
      a.expected_cost <= b.expected_cost ? a : b,
    );
    notes.push(
      `Sensitivity sweep best cost at threshold ${best.threshold.toFixed(2)} (cost ${best.expected_cost.toFixed(2)}).`,
    );
    if (Math.abs(best.threshold - threshold) > 0.05) {
      notes.push(
        "Current threshold is away from the cost-minimizing point — consider exploring the threshold slider.",
      );
    }
  }
  const gap = metrics.fairness.max_segment_gap;
  notes.push(
    gap >= 0.15
      ? `Segment action-rate gap is ${gap.toFixed(2)}. Review before any real-world rollout.`
      : "Segment action-rate gap is moderate on the synthetic demo.",
  );
  return notes;
}

function executiveMemo(policy: PolicyDefinition, metrics: PolicyMetrics): string {
  const c = metrics.confusion;
  return [
    `## Decision Memo — ${policy.name}`,
    "",
    `**Policy:** ${policy.name} (v${policy.version}) at threshold **${policy.threshold.toFixed(2)}**.`,
    "",
    `**Outcome on demo cases:** acted on ${metrics.acted}/${metrics.cases} cases. Precision ${(metrics.precision * 100).toFixed(1)}%, recall ${(metrics.recall * 100).toFixed(1)}%, expected cost **${metrics.expected_cost.toFixed(2)}**.`,
    "",
    `**Error profile:** FP=${c.false_positive} (unnecessary action), FN=${c.false_negative} (missed need). Choose thresholds by comparing these costs, not by intuition alone.`,
    "",
    "**Governance:** This memo is a simulation artifact on synthetic data. It is not a production decision engine and does not replace human review.",
    "",
  ].join("\n");
}

export function summarizeCases(cases: DecisionCase[]): DemoSummary {
  const segments = [...new Set(cases.map((c) => c.segment))].sort();
  const positive = cases.filter((c) => c.need_action === 1).length;
  return {
    name: "ops_decision_cases",
    description:
      "Synthetic operational cases for policy simulation: risk scores, order value, complaints, loyalty and segment labels with a latent need-to-act ground truth used only for offline evaluation.",
    rows: cases.length,
    columns: [
      "case_id",
      "segment",
      "channel",
      "risk_score",
      "order_value",
      "days_since_signup",
      "prior_complaints",
      "loyalty_tier",
      "region_index",
      "need_action",
    ],
    positive_rate: cases.length ? positive / cases.length : 0,
    segments,
    score_field: "risk_score",
    path: "public/data/ops_decision_cases.json",
    notice:
      "Synthetic data only. Simulation ≠ automated production decisions about real people.",
  };
}

export function simulatePolicy(
  cases: DecisionCase[],
  policy: PolicyDefinition,
  options?: { includeAudit?: boolean; sensitivitySteps?: number },
): SimulationResult {
  const includeAudit = options?.includeAudit ?? true;
  const steps = options?.sensitivitySteps ?? 9;
  const { metrics, audit } = runAtThreshold(cases, policy, policy.threshold, includeAudit);

  const sensitivity: SensitivityPoint[] = [];
  for (let i = 0; i < steps; i++) {
    const t = 0.2 + ((0.9 - 0.2) * i) / Math.max(steps - 1, 1);
    const { metrics: m } = runAtThreshold(cases, policy, t, false);
    sensitivity.push({
      threshold: Number(t.toFixed(3)),
      expected_cost: m.expected_cost,
      precision: m.precision,
      recall: m.recall,
      acted: m.acted,
    });
  }

  return {
    policy_id: policy.id,
    policy_name: policy.name,
    threshold: policy.threshold,
    metrics,
    sensitivity,
    tradeoffs: tradeoffs(metrics, sensitivity, policy.threshold),
    audit_trail: includeAudit ? audit.slice(0, 80) : [],
    executive_memo: executiveMemo(policy, metrics),
    notice:
      "Simulation on synthetic cases with known need_action labels. Costs are illustrative. Not a production decision engine.",
  };
}

export function comparePolicies(
  cases: DecisionCase[],
  policies: PolicyDefinition[],
): CompareResult {
  if (policies.length === 0) {
    return {
      rankings: [],
      winner_policy_id: "",
      summary:
        "No policies to compare. Load at least two demo policies before ranking by expected cost.",
      results: [],
    };
  }

  const results = policies.map((p) =>
    simulatePolicy(cases, p, { includeAudit: false, sensitivitySteps: 9 }),
  );
  const rankings = [...results]
    .map((r) => ({
      policy_id: r.policy_id,
      policy_name: r.policy_name,
      expected_cost: r.metrics.expected_cost,
      precision: r.metrics.precision,
      recall: r.metrics.recall,
      f1: r.metrics.f1,
      acted: r.metrics.acted,
    }))
    .sort((a, b) => a.expected_cost - b.expected_cost);

  const winner = rankings[0]!;
  return {
    rankings,
    winner_policy_id: winner.policy_id,
    summary: `Lowest expected cost on this synthetic demo: **${winner.policy_name}** (${winner.expected_cost.toFixed(2)}). Validate recall/precision trade-offs before any real rollout.`,
    results,
  };
}

export async function loadDemoCases(): Promise<DecisionCase[]> {
  const res = await fetch("/data/ops_decision_cases.json", { cache: "force-cache" });
  if (!res.ok) throw new Error(`Failed to load demo cases (${res.status})`);
  return res.json() as Promise<DecisionCase[]>;
}
