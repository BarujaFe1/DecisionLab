# Technical decisions — DecisionLab

## ADR-001 — Frontend-first live demo

**Decision:** Ship the public demo as a Next.js client simulator.  
**Why:** Reliable free Vercel hosting; no cold-start Python dependency for recruiters.  
**Trade-off:** Two engines (TS + Python) must stay conceptually aligned.

## ADR-002 — Lightweight rule evaluator (not a BRMS)

**Decision:** Ordered JSONLogic-inspired rules with threshold fallback.  
**Why:** Demonstrates operable policies without enterprise rules-platform complexity.  
**Trade-off:** No Rete network, no hot-reload registry, no multi-tenant ACL.

## ADR-003 — Expected cost over accuracy-only ranking

**Decision:** Rank policies by expected cost from an editable TP/FP/FN/TN matrix.  
**Why:** Prescriptive analytics interviews need cost-sensitive framing.  
**Trade-off:** Costs are illustrative; domain calibration is left to the user.

## ADR-004 — Keep FastAPI as optional twin

**Decision:** Maintain `apps/api` with pytest coverage.  
**Why:** Shows API design, Pydantic schemas and Python simulation storytelling.  
**Trade-off:** Slight duplication vs TS engine; documented rather than forced into one runtime.

## ADR-005 — No complex ML in MVP

**Decision:** Rules + simulation only.  
**Why:** Scope rule from product brief; ML would overclaim and obscure the policy thesis.
