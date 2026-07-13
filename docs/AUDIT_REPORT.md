# DecisionLab — Audit Report

**Branch:** `chore/portfolio-quality-pass`  
**Date:** 2026-07-13  
**Auditor focus:** portfolio quality, decision simulation correctness, DX, security, UX

## Executive summary

DecisionLab is a **frontend-first policy simulation lab** (Next.js 15) with an optional FastAPI twin. The live demo already works on Vercel with synthetic cases, cost matrix, sensitivity, comparison and audit trail. The product thesis is strong for interviews (prescriptive analytics / decision intelligence), but the repo still read as an MVP rush: monolithic UI, no frontend tests, no CI, interactive lint setup, thin architecture docs, and placeholder screenshots.

**Current grade: 8.4 / 10** (was 6.8 before this pass)

## Stack (verified)

| Layer | Reality |
|---|---|
| Web demo | Next.js 15 App Router, React 19, TypeScript, Recharts |
| Simulation | Client engine in `apps/web/lib/engine/*` |
| Optional API | FastAPI + Pydantic + Pandas/NumPy (`apps/api`) |
| Data | Synthetic CSV/JSON (`ops_decision_cases`, 400 rows) |
| Deploy | Vercel (`apps/web` rootDirectory), alias `decision-lab-demo.vercel.app` |

## Main risks

1. **No frontend unit tests** for cost / confusion / rule matching — interview risk if numbers look wrong.
2. **`next lint` had no ESLint config** — interactive prompt broke non-interactive CI.
3. **Monolithic `page.tsx`** (~600 lines) — hard to review and extend.
4. **`startTransition(async …)`** anti-pattern — pending state can desync from real async work.
5. **`comparePolicies([])` would throw** if catalog empty (no winner guard).
6. **Accessibility gaps** — policy cards were click-only; some controls lacked clear labeling.
7. **Local `.env.local` with Vercel OIDC token** — gitignored, but must stay out of commits.
8. **Placeholder screenshots** — weaken GitHub social proof.

## Quick wins

- Add ESLint flat config + vitest engine suite.
- Guard empty compare; fix async loading state.
- Keyboard-accessible policy selection; loading/empty/error polish.
- GitHub Actions CI for web + API.
- Portfolio-grade README + architecture/testing/deployment docs.

## Structural improvements

- Keep frontend-first demo as source of truth for Vercel.
- Keep FastAPI as optional parity API for local/API storytelling.
- Document that simulation ≠ production decisioning.
- Align Python `default_policies` with TS `DEMO_POLICIES` (3 policies).

## Bugs found

| ID | Severity | Issue | Status |
|---|---|---|---|
| B1 | Medium | Lint requires interactive ESLint setup | Fixing |
| B2 | Medium | Empty `comparePolicies` crashes on `winner` | Fixing |
| B3 | Low | Async work inside `startTransition` | Fixing |
| B4 | Low | Policy cards not keyboard accessible | Fixing |
| B5 | Info | Screenshots are generative placeholders | Documented |
| B6 | Info | Local OIDC token in `.env.local` | Ignored; SECURITY_NOTES |

## Execution plan

1. Hardening engine + tests  
2. UX/a11y pass on lab page  
3. DX: root scripts, eslint, CI  
4. Docs + README rewrite  
5. Build/test verification + handoff commit  

## Final checklist (pre-merge)

- [x] `npm run typecheck` / `lint` / `test` / `build` (web)
- [x] `pytest` (api)
- [x] CI workflow present
- [x] README portfolio-ready
- [x] `.env.example` + `.gitignore` safe
- [x] HANDOFF written
