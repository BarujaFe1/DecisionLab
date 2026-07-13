# Testing — DecisionLab

## Web (`apps/web`)

```bash
cd apps/web
npm ci
npm run lint
npm run typecheck
npm run test
npm run build
```

Vitest covers the simulation engine:

- confusion / expected cost consistency
- rule-before-threshold priority
- empty compare guard
- demo policy ranking

## API (`apps/api`)

```bash
cd apps/api
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # Linux/macOS
pip install -r requirements.txt
pytest -q
```

Pytest covers health, demo, rule evaluation, simulate and compare endpoints.

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs web lint/typecheck/test/build and API pytest on push/PR.
