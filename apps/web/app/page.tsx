"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchDemo, fetchDemoPolicies, runCompare, runSimulate } from "@/lib/api";
import type {
  CompareResult,
  DemoSummary,
  PolicyDefinition,
  PolicyRule,
  SimulationResult,
} from "@/types";

function newRule(): PolicyRule {
  return {
    id: `r-${Math.random().toString(36).slice(2, 7)}`,
    name: "New rule",
    action: "escalate",
    logic: "and",
    enabled: true,
    conditions: [{ field: "risk_score", op: ">=", value: 0.6 }],
  };
}

function clonePolicy(p: PolicyDefinition): PolicyDefinition {
  return {
    ...p,
    cost_matrix: { ...p.cost_matrix },
    rules: p.rules.map((r) => ({
      ...r,
      conditions: r.conditions.map((c) => ({ ...c })),
    })),
  };
}

export default function HomePage() {
  const [demo, setDemo] = useState<DemoSummary | null>(null);
  const [catalog, setCatalog] = useState<PolicyDefinition[]>([]);
  const [policy, setPolicy] = useState<PolicyDefinition | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [compare, setCompare] = useState<CompareResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [booting, setBooting] = useState(true);
  const [pending, setPending] = useState(false);

  const chartData = useMemo(
    () =>
      (result?.sensitivity ?? []).map((p) => ({
        threshold: p.threshold,
        cost: p.expected_cost,
        precision: Number((p.precision * 100).toFixed(1)),
        recall: Number((p.recall * 100).toFixed(1)),
      })),
    [result],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setBooting(true);
      setError(null);
      try {
        const [demoSummary, policiesPayload] = await Promise.all([
          fetchDemo(),
          fetchDemoPolicies(),
        ]);
        if (cancelled) return;
        setDemo(demoSummary);
        const policies = policiesPayload.policies.map(clonePolicy);
        setCatalog(policies);
        const first = policies[0] ?? null;
        setPolicy(first);
        if (first) {
          const [sim, cmp] = await Promise.all([
            runSimulate(first),
            runCompare(policies),
          ]);
          if (cancelled) return;
          setResult(sim);
          setCompare(cmp);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load demo lab");
        }
      } finally {
        if (!cancelled) setBooting(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectDemoPolicy = useCallback(
    async (id: string) => {
      const found = catalog.find((p) => p.id === id);
      if (!found) return;
      const next = clonePolicy(found);
      setPolicy(next);
      setPending(true);
      setError(null);
      try {
        setResult(await runSimulate(next));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Simulation failed");
      } finally {
        setPending(false);
      }
    },
    [catalog],
  );

  async function onSimulate() {
    if (!policy) return;
    setPending(true);
    setError(null);
    try {
      setResult(await runSimulate(policy));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Simulation failed");
    } finally {
      setPending(false);
    }
  }

  async function onCompareAll() {
    if (!catalog.length) return;
    setPending(true);
    setError(null);
    try {
      const data = await runCompare(catalog.map(clonePolicy));
      setCompare(data);
      const winner = data.results.find((r) => r.policy_id === data.winner_policy_id);
      if (winner) setResult(winner);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Compare failed");
    } finally {
      setPending(false);
    }
  }

  const busy = booting || pending;

  function exportMemo() {
    if (!result) return;
    const blob = new Blob([result.executive_memo], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `decisionlab-memo-${result.policy_id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function updateCost(key: keyof PolicyDefinition["cost_matrix"], value: number) {
    if (!policy) return;
    setPolicy({
      ...policy,
      cost_matrix: { ...policy.cost_matrix, [key]: value },
    });
  }

  function updateRule(index: number, patch: Partial<PolicyRule>) {
    if (!policy) return;
    const rules = policy.rules.map((r, i) => (i === index ? { ...r, ...patch } : r));
    setPolicy({ ...policy, rules });
  }

  function updateConditionValue(ruleIndex: number, value: number) {
    if (!policy) return;
    const rules = policy.rules.map((r, i) => {
      if (i !== ruleIndex) return r;
      const conditions = r.conditions.map((c, j) =>
        j === 0 ? { ...c, value } : c,
      );
      return { ...r, conditions };
    });
    setPolicy({ ...policy, rules });
  }

  return (
    <main>
      <section className="hero">
        <div className="brand">DecisionLab</div>
        <h1>Simule políticas de decisão antes da produção</h1>
        <p className="lead">
          MVP lab com dados sintéticos: matriz de custo, comparação de regras,
          sensibilidade de threshold e trilha de auditoria. Útil para discutir trade-offs —
          não é um motor de decisão automática em produção.
        </p>
        <div className="notice" role="note">
          <strong>Responsible notice:</strong> esta é uma simulação offline em casos
          sintéticos. <em>Simulação ≠ decisão automática em produção.</em> Não use para
          aprovar, reprovar ou ranquear pessoas reais sem governança humana.
        </div>
        <div className="btn-row">
          <button type="button" onClick={() => void onCompareAll()} disabled={busy || !catalog.length}>
            {pending ? "Running…" : "Compare 3 demo policies"}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={exportMemo}
            disabled={!result || busy}
          >
            Export memo (.md)
          </button>
        </div>
      </section>

      {error ? (
        <p className="error" role="alert" aria-live="assertive">
          {error}
        </p>
      ) : null}

      <section className="grid">
        <article className="panel">
          <h2>Demo dataset</h2>
          {booting ? (
            <p className="muted">Loading synthetic operational cases…</p>
          ) : demo ? (
            <>
              <p className="muted">{demo.description}</p>
              <p className="kpi">{demo.rows}</p>
              <p className="muted">
                cases · positive rate {(demo.positive_rate * 100).toFixed(1)}% ·{" "}
                {demo.segments.length} segments
              </p>
            </>
          ) : (
            <p className="muted">No demo dataset loaded.</p>
          )}
        </article>
        <article className="panel">
          <h2>Checklist do lab</h2>
          <ol className="list">
            <li>Carregar demos (3 políticas starter)</li>
            <li>Comparar políticas por custo esperado</li>
            <li>Ver custo, sensibilidade e audit trail</li>
            <li>Exportar o decision memo</li>
          </ol>
        </article>
      </section>

      {catalog.length ? (
        <>
          <h2 className="section-title">Demo policies</h2>
          <section className="grid" aria-label="Demo policy catalog">
            {catalog.map((p) => {
              const selected = policy?.id === p.id;
              return (
                <article
                  key={p.id}
                  className={`panel selectable ${selected ? "selected" : ""}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected}
                  onClick={() => void selectDemoPolicy(p.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      void selectDemoPolicy(p.id);
                    }
                  }}
                >
                  <h2>{p.name}</h2>
                  <p className="muted">{p.description}</p>
                  <p className="muted" style={{ marginTop: "0.65rem" }}>
                    threshold {p.threshold.toFixed(2)} · {p.rules.length} rules
                  </p>
                </article>
              );
            })}
          </section>
        </>
      ) : null}

      {policy ? (
        <>
          <h2 className="section-title">Policy Builder</h2>
          <section className="grid-2">
            <article className="panel">
              <h2>{policy.name}</h2>
              <p className="muted">{policy.description}</p>
              <div className="controls">
                <label>
                  Policy name
                  <input
                    value={policy.name}
                    onChange={(e) => setPolicy({ ...policy, name: e.target.value })}
                  />
                </label>
                <label>
                  Threshold ({policy.threshold.toFixed(2)})
                  <input
                    type="range"
                    min={0.2}
                    max={0.9}
                    step={0.01}
                    value={policy.threshold}
                    onChange={(e) =>
                      setPolicy({ ...policy, threshold: Number(e.target.value) })
                    }
                  />
                </label>
                <label>
                  Default action
                  <select
                    value={policy.default_action}
                    onChange={(e) =>
                      setPolicy({
                        ...policy,
                        default_action: e.target.value as PolicyDefinition["default_action"],
                      })
                    }
                  >
                    <option value="approve">approve</option>
                    <option value="review">review</option>
                    <option value="reject">reject</option>
                  </select>
                </label>
              </div>

              <h3>Rules</h3>
              {policy.rules.map((rule, index) => (
                <div className="rule" key={rule.id}>
                  <div className="rule-head">
                    <input
                      value={rule.name}
                      onChange={(e) => updateRule(index, { name: e.target.value })}
                    />
                    <span className={`chip ${rule.enabled ? "ok" : "warn"}`}>
                      {rule.enabled ? "enabled" : "disabled"}
                    </span>
                  </div>
                  <div className="controls">
                    <label>
                      Action
                      <select
                        value={rule.action}
                        onChange={(e) =>
                          updateRule(index, {
                            action: e.target.value as PolicyRule["action"],
                          })
                        }
                      >
                        <option value="escalate">escalate</option>
                        <option value="review">review</option>
                        <option value="prioritize">prioritize</option>
                        <option value="discount">discount</option>
                        <option value="reject">reject</option>
                        <option value="approve">approve</option>
                      </select>
                    </label>
                    <label>
                      Logic
                      <select
                        value={rule.logic}
                        onChange={(e) =>
                          updateRule(index, {
                            logic: e.target.value as PolicyRule["logic"],
                          })
                        }
                      >
                        <option value="and">AND</option>
                        <option value="or">OR</option>
                      </select>
                    </label>
                    <label>
                      Primary gate value
                      <input
                        type="number"
                        step={0.01}
                        value={Number(rule.conditions[0]?.value ?? 0)}
                        onChange={(e) =>
                          updateConditionValue(index, Number(e.target.value))
                        }
                      />
                    </label>
                  </div>
                </div>
              ))}
              <div className="btn-row">
                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    setPolicy({ ...policy, rules: [...policy.rules, newRule()] })
                  }
                >
                  Add rule
                </button>
                <button type="button" onClick={() => void onSimulate()} disabled={busy}>
                  {pending ? "Simulating…" : "Run simulator"}
                </button>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => void onCompareAll()}
                  disabled={busy}
                >
                  Compare demos
                </button>
              </div>
            </article>

            <article className="panel">
              <h2>Cost Matrix</h2>
              <p className="muted">
                Edit TP/FP/FN/TN economics. The lab optimizes trade-off conversations, not
                blind accuracy.
              </p>
              <div className="matrix">
                {(
                  [
                    ["true_positive", "True Positive"],
                    ["false_positive", "False Positive"],
                    ["false_negative", "False Negative"],
                    ["true_negative", "True Negative"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key}>
                    <span>{label}</span>
                    <input
                      type="number"
                      value={policy.cost_matrix[key]}
                      onChange={(e) => updateCost(key, Number(e.target.value))}
                    />
                  </label>
                ))}
              </div>

              <h3>Segment gap (descriptive)</h3>
              <p className="muted">
                After simulation, action-rate gaps by segment are a human-review signal —
                not a legal fairness audit.
              </p>
              {result ? (
                <div className="kpi-row" style={{ marginTop: "0.85rem" }}>
                  <div className="kpi-card">
                    <div className="label">Max segment gap</div>
                    <div className="value">
                      {(result.metrics.fairness.max_segment_gap * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="kpi-card">
                    <div className="label">Action rate</div>
                    <div className="value">
                      {(result.metrics.fairness.action_rate_overall * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              ) : null}
            </article>
          </section>
        </>
      ) : null}

      {result ? (
        <>
          <h2 className="section-title">Scenario Simulator</h2>
          <section className="grid">
            <article className="panel">
              <h2>Results — {result.policy_name}</h2>
              <div className="kpi-row">
                <div className="kpi-card">
                  <div className="label">Expected cost</div>
                  <div className="value">{result.metrics.expected_cost.toFixed(1)}</div>
                </div>
                <div className="kpi-card">
                  <div className="label">Precision</div>
                  <div className="value">
                    {(result.metrics.precision * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="kpi-card">
                  <div className="label">Recall</div>
                  <div className="value">{(result.metrics.recall * 100).toFixed(1)}%</div>
                </div>
                <div className="kpi-card">
                  <div className="label">Acted</div>
                  <div className="value">
                    {result.metrics.acted}/{result.metrics.cases}
                  </div>
                </div>
              </div>
              <h3>Confusion</h3>
              <p className="muted">
                TP {result.metrics.confusion.true_positive} · FP{" "}
                {result.metrics.confusion.false_positive} · FN{" "}
                {result.metrics.confusion.false_negative} · TN{" "}
                {result.metrics.confusion.true_negative}
              </p>
            </article>
            <article className="panel">
              <h2>Trade-offs</h2>
              <ul className="list">
                {result.tradeoffs.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </article>
          </section>

          <h2 className="section-title">Threshold Explorer</h2>
          <section className="panel">
            <h2>Sensitivity — cost vs threshold</h2>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid stroke="#2d4239" strokeDasharray="3 3" />
                  <XAxis dataKey="threshold" stroke="#9bb0a6" />
                  <YAxis stroke="#9bb0a6" />
                  <Tooltip
                    contentStyle={{
                      background: "#15201c",
                      border: "1px solid #2d4239",
                      borderRadius: 8,
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="cost"
                    stroke="#5dcaa5"
                    strokeWidth={2}
                    dot={false}
                    name="Expected cost"
                  />
                  <Line
                    type="monotone"
                    dataKey="precision"
                    stroke="#7eb8d4"
                    strokeWidth={2}
                    dot={false}
                    name="Precision %"
                  />
                  <Line
                    type="monotone"
                    dataKey="recall"
                    stroke="#e3b12f"
                    strokeWidth={2}
                    dot={false}
                    name="Recall %"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {compare && compare.rankings.length > 0 ? (
            <>
              <h2 className="section-title">Policy Comparison</h2>
              <section className="panel">
                <h2>Ranking by expected cost (synthetic demo)</h2>
                <p className="muted">{compare.summary}</p>
                <div className="table-wrap" style={{ marginTop: "0.85rem" }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Policy</th>
                        <th>Expected cost</th>
                        <th>Precision</th>
                        <th>Recall</th>
                        <th>F1</th>
                        <th>Acted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compare.rankings.map((row) => (
                        <tr key={row.policy_id}>
                          <td>
                            {row.policy_name}
                            {row.policy_id === compare.winner_policy_id ? " ★" : ""}
                          </td>
                          <td>{row.expected_cost.toFixed(2)}</td>
                          <td>{(row.precision * 100).toFixed(1)}%</td>
                          <td>{(row.recall * 100).toFixed(1)}%</td>
                          <td>{(row.f1 * 100).toFixed(1)}%</td>
                          <td>{row.acted}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : null}

          <h2 className="section-title">Decision Audit Trail</h2>
          <section className="panel">
            <h2>Sample decisions (first {Math.min(25, result.audit_trail.length)})</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Case</th>
                    <th>Score</th>
                    <th>Action</th>
                    <th>Acted</th>
                    <th>Truth</th>
                    <th>Cost</th>
                    <th>Segment</th>
                    <th>Rationale</th>
                  </tr>
                </thead>
                <tbody>
                  {result.audit_trail.slice(0, 25).map((ev) => (
                    <tr key={ev.case_id}>
                      <td>{ev.case_id}</td>
                      <td>{ev.score.toFixed(3)}</td>
                      <td>{ev.decided_action}</td>
                      <td>{ev.acted ? "yes" : "no"}</td>
                      <td>{ev.ground_truth ? "need" : "ok"}</td>
                      <td>{ev.cost.toFixed(1)}</td>
                      <td>{ev.segment}</td>
                      <td title={ev.rationale}>
                        {ev.rationale.length > 48
                          ? `${ev.rationale.slice(0, 48)}…`
                          : ev.rationale}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <h2 className="section-title">Executive Decision Memo</h2>
          <section className="panel">
            <div className="btn-row" style={{ marginBottom: "0.75rem" }}>
              <button type="button" className="secondary" onClick={exportMemo}>
                Export memo (.md)
              </button>
            </div>
            <pre className="memo">{result.executive_memo}</pre>
            <p className="muted" style={{ marginTop: "0.75rem" }}>
              {result.notice}
            </p>
          </section>
        </>
      ) : null}
    </main>
  );
}
