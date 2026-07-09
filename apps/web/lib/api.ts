import type {
  CompareResult,
  DemoSummary,
  PolicyDefinition,
  SimulationResult,
} from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${path} failed: ${res.status} ${text}`);
  }
  return res.json() as Promise<T>;
}

export function fetchDemo(): Promise<DemoSummary> {
  return getJson("/api/demo");
}

export function fetchDemoPolicies(): Promise<{ policies: PolicyDefinition[] }> {
  return getJson("/api/demo/policies");
}

export function runSimulate(policy: PolicyDefinition): Promise<SimulationResult> {
  return postJson("/api/simulate", {
    policy,
    include_audit: true,
    sensitivity_steps: 9,
  });
}

export function runCompare(policies: PolicyDefinition[]): Promise<CompareResult> {
  return postJson("/api/compare", { policies });
}
