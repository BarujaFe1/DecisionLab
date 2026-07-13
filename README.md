<div align="center">
  <img src="./assets/icon.png" alt="DecisionLab Logo" width="120" height="120" />

  <h1>DecisionLab</h1>
  <p><strong>Design, simulate and audit decision policies before production.</strong></p>
  <p>Cost matrix · threshold sensitivity · rule comparison · decision audit trails</p>

  <p>
    <a href="https://decision-lab-demo.vercel.app"><strong>🌐 Live Demo</strong></a> ·
    <a href="#problem">Problem</a> ·
    <a href="#solution">Solution</a> ·
    <a href="#architecture">Architecture</a> ·
    <a href="#quick-start">Quick Start</a> ·
    <a href="#what-this-project-demonstrates">Portfolio value</a>
  </p>

  <p>
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-React-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
    <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-Optional%20API-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
    <img alt="Decision Intelligence" src="https://img.shields.io/badge/Decision-Intelligence-22C55E?style=for-the-badge" />
  </p>
</div>

<p align="center">
  <img src="./assets/hero-cover.png" alt="DecisionLab overview" width="100%" />
</p>

> **Status:** Public MVP lab demo · synthetic data only · **simulation ≠ automated production decisions**

---

## Problem

Operational decisions often live as undocumented rules: when to discount, which lead to prioritize, which order to review. Those rules create **false-positive and false-negative costs**, capacity pressure and weak auditability. Teams usually pick thresholds by intuition.

## Solution

**DecisionLab** is a decision-intelligence lab to:

1. load synthetic operational cases;
2. edit rules + thresholds + a **cost matrix**;
3. simulate outcomes (precision/recall/expected cost);
4. explore **threshold sensitivity**;
5. compare policies;
6. inspect an **audit trail** and export an executive memo.

It is intentionally **not** an enterprise BRMS and **not** a promise of perfect automation.

---

## Main features

- **3 demo policies:** Conservative, Balanced, Aggressive
- **Policy builder** with ordered AND/OR rules
- **Cost matrix** (TP / FP / FN / TN)
- **Scenario simulator** with confusion + expected cost
- **Threshold explorer** (sensitivity curves)
- **Policy comparison** ranked by expected cost
- **Decision audit trail** with per-case rationale
- **Export memo (.md)**
- Optional **FastAPI** twin for local API workflows

---

## Architecture

```text
Synthetic cases → rules + threshold → acted?
  → cost matrix aggregation → sensitivity sweep
  → compare / audit / memo
```

- **Live demo path:** Next.js + TypeScript engine in the browser (Vercel).
- **Optional API path:** FastAPI + Pydantic + Pandas/NumPy.

Details: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) · [docs/TECHNICAL_DECISIONS.md](./docs/TECHNICAL_DECISIONS.md)

---

## Stack

| Area | Choice |
|---|---|
| Web | Next.js 15, React 19, TypeScript, Recharts |
| Engine | Client-side rules + cost simulation |
| API (optional) | FastAPI, Pydantic v2, NumPy/Pandas |
| Tests | Vitest (web engine), Pytest (API) |
| CI | GitHub Actions |
| Deploy | Vercel (`apps/web`) |

---

## Quick start

### Live demo

https://decision-lab-demo.vercel.app

Checklist: load demos → compare policies → inspect cost/sensitivity/audit → export memo.

### Local (same mode as Vercel)

```bash
cd apps/web
npm install
npm run dev
```

Open http://localhost:3000

### Optional FastAPI

```bash
cd apps/api
python -m venv .venv
.venv\Scripts\activate            # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Windows launcher (web + API): `start.bat`

### Environment

See [`.env.example`](./.env.example). No secrets are required for the public demo.

---

## Tests & quality

```bash
# Web
cd apps/web
npm run lint
npm run typecheck
npm run test
npm run build

# API
cd apps/api
pytest -q
```

Or from repo root: `npm run test` / `npm run build` (see root `package.json`).

More: [docs/TESTING.md](./docs/TESTING.md) · [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)

---

## Trade-offs

| Choice | Gain | Cost |
|---|---|---|
| Frontend-first demo | Instant public lab | Dual engine (TS + Python) |
| Rules over ML | Explainable policies | No predictive model |
| Expected-cost ranking | Business-shaped conversation | Illustrative costs only |
| Synthetic labels | Safe portfolio demo | Not real operational data |

---

## Roadmap

- **Done (MVP):** synthetic cases, builder, cost matrix, sensitivity, compare, audit, memo, Vercel demo, CI
- **Next:** capacity constraints, Monte Carlo parameter uncertainty, policy versioning UI
- **Later:** real-time decision API + monitoring (explicitly out of current MVP)

---

## What this project demonstrates

- Prescriptive analytics / decision intelligence framing
- Cost-sensitive evaluation (not accuracy theater)
- Explainable rule policies + auditability
- Full-stack product packaging (Next + optional FastAPI)
- Responsible messaging for human-in-the-loop governance

## How I would present this in an interview

1. Start from a costly operational rule (FN vs FP).
2. Show Conservative vs Aggressive on the same synthetic cohort.
3. Move the cost matrix and re-rank.
4. Open the sensitivity curve and audit a single case.
5. State limits: synthetic data, descriptive segment gaps, not production automation.

Pitch notes: [docs/portfolio_pitch.md](./docs/portfolio_pitch.md)

---

## Docs index

- [docs/AUDIT_REPORT.md](./docs/AUDIT_REPORT.md)
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- [docs/TECHNICAL_DECISIONS.md](./docs/TECHNICAL_DECISIONS.md)
- [docs/TESTING.md](./docs/TESTING.md)
- [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)
- [docs/HANDOFF.md](./docs/HANDOFF.md)
- [SECURITY_NOTES.md](./SECURITY_NOTES.md)

---

## Author

**Felipe Alirio Baruja** · [@BarujaFe1](https://github.com/BarujaFe1) · [Portfolio](https://barujafe.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/barujafe/)

## License

MIT License © 2026 Felipe Alirio Baruja
