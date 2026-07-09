"use client";

import { useEffect, useMemo, useState } from "react";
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

export default function HomePage() {
  const [demo, setDemo] = useState<DemoSummary | null>(null);
  const [policy, setPolicy] = useState<PolicyDefinition | null>(null);
  const [altPolicy, setAltPolicy] = useState<PolicyDefinition | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [compare, setCompare] = useState<CompareResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchDemo(), fetchDemoPolicies()])
      .then(([demoSummary, policiesPayload]) => {
        setDemo(demoSummary);
        const [a, b] = policiesPayload.policies;
        setPolicy(a);
        setAltPolicy(b);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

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

  async function onSimulate() {
    if (!policy) return;
    setLoading(true);
    setError(null);
    try {
      const data = await runSimulate(policy);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Simulation failed");
    } finally {
      setLoading(false);
    }
  }

  async function onCompare() {
    if (!policy || !altPolicy) return;
    setLoading(true);
    setError(null);
    try {
      const data = await runCompare([policy, altPolicy]);
      setCompare(data);
      setResult(data.results[0] ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Compare failed");
    } finally {
      setLoading(false);
    }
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
        <h1>Desenhe, simule e audite políticas de decisão antes da produção</h1>
        <p className="lead">
          Compare regras e estratégias com custo esperado, restrições, sensibilidade e
          cenários — em vez de decidir só por intuição.
        </p>
        <div className="notice">
          <strong>Decision Intelligence Notice:</strong> o DecisionLab é um laboratório de
          simulação de políticas. Ele não promete decisão automática perfeita e não deve
          ser usado para decisões automatizadas sobre indivíduos sem governança humana.
        </div>
      </section>

      <section className="grid">
        <article className="panel">
          <h2>Dataset sintético</h2>
          {demo ? (
            <>
              <p className="muted">{demo.description}</p>
              <p className="kpi">{demo.rows}</p>
              <p className="muted">
                casos · positive rate {(demo.positive_rate * 100).toFixed(1)}% ·{" "}
                {demo.segments.length} segmentos
              </p>
            </>
          ) : (
            <p className="muted">Carregando casos operacionais sintéticos…</p>
          )}
        </article>
        <article className="panel">
          <h2>Jornada do laboratório</h2>
          <ol className="list">
            <li>Policy builder (regras + threshold)</li>
            <li>Cost matrix e trade-offs</li>
            <li>Scenario simulator</li>
            <li>Sensitivity / threshold explorer</li>
            <li>Comparação de políticas + audit trail</li>
            <li>Executive decision memo</li>
          </ol>
        </article>
      </section>

      {error ? <p className="error">{error}</p> : null}

      {policy ? (
        <>
          <h2 className="section-title">Policy Builder</h2>
          <section className="grid-2">
            <article className="panel">
              <h2>{policy.name}</h2>
              <p className="muted">{policy.description}</p>
              <div className="controls">
                <label>
                  Nome da política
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
                      Score gate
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
                <button type="button" onClick={onSimulate} disabled={loading}>
                  {loading ? "Simulating…" : "Run simulator"}
                </button>
                <button
                  type="button"
                  className="secondary"
                  onClick={onCompare}
                  disabled={loading || !altPolicy}
                >
                  Compare vs aggressive
                </button>
              </div>
            </article>

            <article className="panel">
              <h2>Cost Matrix</h2>
              <p className="muted">
                Defina o custo/benefício de cada célula da confusão. O simulador otimiza
                conversas de trade-off, não “acurácia cega”.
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

              <h3>Fairness / constraint panel</h3>
              <p className="muted">
                Após simular, o painel reporta gaps de action-rate por segmento no dataset
                sintético. Use como alerta de revisão humana — não como auditoria legal.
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
              <h2>Resultados — {result.policy_name}</h2>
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
            <h2>Sensitivity — custo vs threshold</h2>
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

          {compare ? (
            <>
              <h2 className="section-title">Version Comparison</h2>
              <section className="panel">
                <h2>Policy ranking by expected cost</h2>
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
            <h2>Sample decisions (first {result.audit_trail.length})</h2>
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
