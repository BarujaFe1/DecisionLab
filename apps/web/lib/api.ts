import { DEMO_POLICIES } from "@/lib/engine/policies";
import {
  comparePolicies,
  loadDemoCases,
  simulatePolicy,
  summarizeCases,
} from "@/lib/engine/simulator";
import type {
  CompareResult,
  DecisionCase,
  DemoSummary,
  PolicyDefinition,
  SimulationResult,
} from "@/types";

let cachedCases: DecisionCase[] | null = null;

async function cases(): Promise<DecisionCase[]> {
  if (!cachedCases) cachedCases = await loadDemoCases();
  return cachedCases;
}

/** Client-side lab API — no remote Python required for the live demo. */
export async function fetchDemo(): Promise<DemoSummary> {
  return summarizeCases(await cases());
}

export async function fetchDemoPolicies(): Promise<{ policies: PolicyDefinition[] }> {
  return {
    policies: DEMO_POLICIES.map((p) => ({
      ...p,
      cost_matrix: { ...p.cost_matrix },
      rules: p.rules.map((r) => ({
        ...r,
        conditions: r.conditions.map((c) => ({ ...c })),
      })),
    })),
  };
}

export async function runSimulate(policy: PolicyDefinition): Promise<SimulationResult> {
  return simulatePolicy(await cases(), policy, {
    includeAudit: true,
    sensitivitySteps: 9,
  });
}

export async function runCompare(policies: PolicyDefinition[]): Promise<CompareResult> {
  return comparePolicies(await cases(), policies);
}
