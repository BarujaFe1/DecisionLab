# Architecture — DecisionLab

## Overview

DecisionLab is a **monorepo** with two runnable surfaces:

1. **Web lab (primary / Vercel)** — Next.js App Router app that simulates policies entirely in the browser.
2. **API (optional / local)** — FastAPI service mirroring demo + simulate + compare endpoints for API-first workflows.

```text
DecisionLab/
├── apps/web/                 # Next.js 15 lab (source of truth for live demo)
│   ├── app/                  # UI
│   ├── lib/engine/           # Rules, cost matrix, sensitivity, compare
│   └── public/data/          # Synthetic cases JSON
├── apps/api/                 # FastAPI optional twin
├── data/seed/                # Shared CSV seed
├── docs/                     # Portfolio + engineering docs
└── .github/workflows/ci.yml
```

## Decision flow

```text
Cases (synthetic)
  → ordered rule match (AND/OR)
  → threshold fallback
  → acted flag
  → cost matrix cell (TP/FP/FN/TN)
  → aggregate metrics + sensitivity sweep
  → compare / audit / memo
```

## Why frontend-first?

Portfolio demos must load on Vercel without a paid Python runtime. The TypeScript engine keeps the checklist (load demos → compare → cost/sensitivity → export memo) available publicly. FastAPI remains for interview conversations about typed APIs and local simulation services.

## Boundaries

- Synthetic labels only (`need_action`).
- Segment gaps are descriptive, not a legal fairness audit.
- Simulation ≠ automated production decisions about people.
