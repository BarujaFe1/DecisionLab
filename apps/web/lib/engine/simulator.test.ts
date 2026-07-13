import { describe, expect, it } from "vitest";
import { DEMO_POLICIES } from "@/lib/engine/policies";
import {
  comparePolicies,
  simulatePolicy,
  summarizeCases,
} from "@/lib/engine/simulator";
import type { DecisionCase, PolicyDefinition } from "@/lib/engine/types";

function caseRow(partial: Partial<DecisionCase> & Pick<DecisionCase, "case_id">): DecisionCase {
  return {
    segment: "retail",
    channel: "organic",
    risk_score: 0.5,
    order_value: 100,
    days_since_signup: 30,
    prior_complaints: 0,
    loyalty_tier: 2,
    region_index: 0,
    need_action: 0,
    ...partial,
  };
}

const toyCases: DecisionCase[] = [
  caseRow({ case_id: "A", risk_score: 0.9, prior_complaints: 2, need_action: 1 }),
  caseRow({ case_id: "B", risk_score: 0.2, need_action: 0 }),
  caseRow({ case_id: "C", risk_score: 0.8, prior_complaints: 0, need_action: 1 }),
  caseRow({ case_id: "D", risk_score: 0.1, need_action: 0 }),
];

describe("summarizeCases", () => {
  it("reports rows and positive rate", () => {
    const summary = summarizeCases(toyCases);
    expect(summary.rows).toBe(4);
    expect(summary.positive_rate).toBe(0.5);
    expect(summary.segments).toContain("retail");
  });
});

describe("simulatePolicy", () => {
  it("counts confusion cells and expected cost consistently", () => {
    const policy: PolicyDefinition = {
      id: "p-threshold",
      name: "Threshold only",
      description: "test",
      version: "1.0.0",
      threshold: 0.7,
      score_field: "risk_score",
      default_action: "approve",
      cost_matrix: {
        true_positive: 10,
        false_positive: -5,
        false_negative: -20,
        true_negative: 1,
      },
      rules: [],
    };

    const result = simulatePolicy(toyCases, policy, {
      includeAudit: true,
      sensitivitySteps: 3,
    });

    // A and C score >= 0.7 → acted; both need_action=1 → TP=2
    // B and D below threshold → TN=2
    expect(result.metrics.confusion).toEqual({
      true_positive: 2,
      false_positive: 0,
      false_negative: 0,
      true_negative: 2,
    });
    expect(result.metrics.expected_cost).toBe(2 * 10 + 2 * 1);
    expect(result.sensitivity).toHaveLength(3);
    expect(result.audit_trail.length).toBeGreaterThan(0);
    expect(result.executive_memo).toContain("Decision Memo");
  });

  it("applies first matching rule before threshold fallback", () => {
    const policy: PolicyDefinition = {
      id: "p-rule",
      name: "Rule first",
      description: "test",
      version: "1.0.0",
      threshold: 0.99,
      score_field: "risk_score",
      default_action: "approve",
      cost_matrix: {
        true_positive: 1,
        false_positive: -1,
        false_negative: -1,
        true_negative: 1,
      },
      rules: [
        {
          id: "r1",
          name: "Complaints escalate",
          action: "escalate",
          logic: "and",
          enabled: true,
          conditions: [{ field: "prior_complaints", op: ">=", value: 1 }],
        },
      ],
    };

    const result = simulatePolicy(toyCases, policy, { includeAudit: true });
    const a = result.audit_trail.find((e) => e.case_id === "A");
    expect(a?.decided_action).toBe("escalate");
    expect(a?.matched_rules).toContain("r1");
  });
});

describe("comparePolicies", () => {
  it("returns empty-safe result when no policies", () => {
    const cmp = comparePolicies(toyCases, []);
    expect(cmp.rankings).toEqual([]);
    expect(cmp.winner_policy_id).toBe("");
    expect(cmp.summary.toLowerCase()).toContain("no policies");
  });

  it("ranks demo policies by expected cost", () => {
    const cmp = comparePolicies(toyCases, DEMO_POLICIES);
    expect(cmp.rankings).toHaveLength(3);
    expect(cmp.winner_policy_id).toBeTruthy();
    expect(cmp.rankings[0]?.expected_cost).toBeLessThanOrEqual(
      cmp.rankings[cmp.rankings.length - 1]!.expected_cost,
    );
  });
});
