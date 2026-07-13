# Handoff — DecisionLab portfolio quality pass

**Branch:** `chore/portfolio-quality-pass`  
**Date:** 2026-07-13

## What was found

- Working frontend-first MVP with live Vercel demo, but thin engineering packaging.
- No ESLint config (interactive `next lint` prompt).
- No frontend unit tests for the cost/rule engine.
- No CI.
- Async simulation ran inside `startTransition` (fragile pending state).
- `comparePolicies([])` could throw on empty winner.
- Policy cards were mouse-only.
- README/docs were incomplete for recruiter review.
- Local `.env.local` may hold Vercel OIDC token (gitignored).

**Pre-pass grade:** ~6.8/10

## What was fixed / improved

- Guarded empty policy comparison.
- Replaced `startTransition(async)` with explicit `booting`/`pending` async flow + cancel on unmount.
- Keyboard-accessible policy catalog (`role="button"`, Enter/Space).
- Error alert (`role="alert"`), table captions, chart `aria-label`, focus styles.
- Vitest suite for simulation engine (5 tests).
- ESLint flat config (non-interactive) ignoring `.next`.
- GitHub Actions CI (web + API).
- Root `package.json` scripts for DX.
- Docs: AUDIT, ARCHITECTURE, TECHNICAL_DECISIONS, TESTING, DEPLOYMENT, SECURITY_NOTES.
- Portfolio-oriented README rewrite with Live Demo + interview framing.

## Commands run

```text
npm install (apps/web)
npm run typecheck  ✅
npm run lint       ✅
npm run test       ✅ 5 passed
npm run build      ✅
pytest (apps/api)  ✅ 7 passed
```

## Still open / residual risks

- Screenshots in `assets/screenshots` remain generative placeholders — replace with real UI captures.
- TS and Python engines are intentionally duplicated; drift is possible (document + smoke tests mitigate).
- `npm audit` reports moderate issues via transitive deps (Recharts/Next ecosystem) — not blocking MVP.
- Clean alias `decision-lab.vercel.app` is unavailable; public URL remains `decision-lab-demo.vercel.app`.

## Next steps

1. Capture real screenshots from the live demo and refresh README assets.
2. Optionally extract UI sections from `page.tsx` into components (maintainability).
3. Add a tiny cross-check script comparing TS vs Python simulate outputs on the seed set.
4. Merge this branch after CI is green on GitHub.

## Portfolio suggestions

- Keep Abrir demo pointing to https://decision-lab-demo.vercel.app
- In interviews: open Conservative vs Aggressive, change FN cost, re-compare, show one audit row + memo export.
- Emphasize responsible boundary: simulation lab, not production decisioning.

## Suggested commit message

```text
chore: improve portfolio quality, docs, tests and stability
```
