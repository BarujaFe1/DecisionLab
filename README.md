<div align="center">
  <img src="./assets/icon.png" alt="DecisionLab Logo" width="120" height="120" />

  <h1>DecisionLab</h1>

  <p><strong>Desenhe, simule e audite políticas de decisão antes de colocá-las em produção.</strong></p>
  <p><strong>Design, simulate and audit decision policies before putting them into production.</strong></p>

  <p>
    <a href="#pt-br">PT-BR</a> ·
    <a href="#english">English</a> ·
    <a href="#live-demo">Live Demo</a> ·
    <a href="#stack">Stack</a> ·
    <a href="#architecture">Architecture</a> ·
    <a href="#quick-start">Quick Start</a> ·
    <a href="#author">Author</a>
  </p>

  <p>
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
    <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
    <img alt="NumPy" src="https://img.shields.io/badge/NumPy-013243?style=for-the-badge&logo=numpy&logoColor=white" />
    <img alt="Status" src="https://img.shields.io/badge/Status-Lab%20demo-22C55E?style=for-the-badge" />
    <img alt="License" src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" />
  </p>

  <p>
    <a href="https://decision-lab-demo.vercel.app"><strong>Live Demo</strong></a> ·
    <a href="https://github.com/BarujaFe1/DecisionLab"><strong>Repo</strong></a> ·
    <a href="https://barujafe.vercel.app/"><strong>Portfolio</strong></a> ·
    <a href="https://www.linkedin.com/in/barujafe/"><strong>LinkedIn</strong></a>
  </p>
</div>

<p align="center">
  <img src="./assets/hero-cover.png" alt="DecisionLab overview" width="100%" />
</p>

> **Lab / demo notice:** the public Vercel lab runs a **frontend-first** simulator (synthetic cases + demo policies). FastAPI remains available locally. This is **not** an automated production decision engine for individuals.

---

## PT-BR

### Visão geral
O **DecisionLab** é um laboratório para construir políticas (regras + threshold), simular custo esperado, explorar sensibilidade, comparar versões e gerar trilha de auditoria + memo executivo.

### Problema
Descontos, priorização de leads, revisão de pedidos e acionamento de risco vivem em planilhas e intuição — sem matriz de custo nem audit trail antes do rollout.

### Para quem
Analistas de decisão, ops/risk product e data professionals que precisam comparar políticas antes da produção.

### Funcionalidades
- Policy builder (regras, threshold, ações)
- Simulador com custo esperado, precision/recall e volume
- Matriz de custo e explorador de threshold
- Painel de fairness (lab) e comparação de versões
- Audit trail + executive decision memo (Markdown)
- 3 políticas demo + casos sintéticos no browser
- API FastAPI opcional (`apps/api`) com testes

### Escopo e limites (honestos)
- **Não automatiza** decisões reais sobre pessoas
- Demo pública = engine client-side + JSON sintético
- Fairness/cost são suporte à discussão, não compliance certificação
- Sem auth multi-tenant / feature store enterprise

---

## English

### Overview
**DecisionLab** is a lab to build policies (rules + threshold), simulate expected cost, explore sensitivity, compare versions and produce an audit trail + executive memo.

### Problem
Discounts, lead prioritization, order review and risk triggers often live in spreadsheets and intuition — with no cost matrix or audit trail before rollout.

### Who it is for
Decision analysts, ops/risk product folks and data professionals who need to compare policies before production.

### Features
- Policy builder (rules, threshold, actions)
- Simulator with expected cost, precision/recall and volume
- Cost matrix and threshold explorer
- Fairness panel (lab) and version comparison
- Audit trail + executive decision memo (Markdown)
- Three demo policies + synthetic cases in the browser
- Optional FastAPI package (`apps/api`) with tests

### Scope and honest limits
- **Does not automate** real decisions about individuals
- Public demo = client-side engine + synthetic JSON
- Fairness/cost support discussion — not compliance certification
- No multi-tenant auth / enterprise feature store

---

## Live Demo

| Surface | URL |
|---|---|
| **Public lab** | [https://decision-lab-demo.vercel.app](https://decision-lab-demo.vercel.app) |
| **GitHub** | [https://github.com/BarujaFe1/DecisionLab](https://github.com/BarujaFe1/DecisionLab) |

**How to try:** load the 3 demo policies → compare expected cost → explore cost / sensitivity / audit trail → export the decision memo (`.md`).

---

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="./assets/screenshots/01-policy-builder.png" alt="Policy Builder" /><br /><sub><strong>Policy Builder</strong></sub></td>
    <td width="50%"><img src="./assets/screenshots/02-scenario-simulator.png" alt="Simulator" /><br /><sub><strong>Scenario Simulator</strong></sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="./assets/screenshots/03-cost-matrix.png" alt="Cost" /><br /><sub><strong>Cost matrix</strong></sub></td>
    <td width="50%"><img src="./assets/screenshots/04-threshold-explorer.png" alt="Threshold" /><br /><sub><strong>Threshold explorer</strong></sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="./assets/screenshots/05-fairness-panel.png" alt="Fairness" /><br /><sub><strong>Fairness panel</strong></sub></td>
    <td width="50%"><img src="./assets/screenshots/06-audit-trail.png" alt="Audit" /><br /><sub><strong>Audit trail</strong></sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="./assets/screenshots/07-version-comparison.png" alt="Compare" /><br /><sub><strong>Version comparison</strong></sub></td>
    <td width="50%"><img src="./assets/screenshots/08-executive-memo.png" alt="Memo" /><br /><sub><strong>Executive memo</strong></sub></td>
  </tr>
</table>

---

## Stack

| Layer | Technology |
|---|---|
| Web | Next.js 15, React 19, TypeScript, Recharts, Lucide |
| Engine (browser) | TypeScript simulator in `apps/web/lib/engine` |
| API (optional) | FastAPI, Pandas, NumPy, SciPy, pytest |

---

## Architecture

```txt
apps/
  web/
    app/                 Next.js UI
    lib/engine/          policies, simulator, types (client-side)
    public/data/         synthetic ops decision cases
  api/
    app/services/        rules, simulator, demo_data (local API)
assets/                  icon, hero, screenshots
```

Flow: cases → policy evaluation → cost aggregation → sensitivity sweep → comparison → audit + memo.

---

## Quick Start

**Prerequisites:** Node.js 20+, Python 3.10+ (optional for API), Git.

### Frontend-only (same as Vercel)
```bash
cd apps/web
npm install
npm run dev
```

### Windows integrated (web + API)
```bash
.\start.bat
```

### FastAPI only
```bash
cd apps/api
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

---

## Technical decisions

- **Cost matrix over accuracy-only** so false positives/negatives have prices
- **Client-side engine on Vercel** for a reliable lab without hosting SciPy
- **Audit trail + memo** to make the policy choice explainable before rollout
- **Human review required** — simulation is decision support, not auto-approve

---

## Roadmap

- Policy versioning with named releases
- Richer subgroup fairness diagnostics
- Import of scored case CSVs
- Optional auth for shared lab workspaces
- Deeper coupling between web engine and FastAPI parity tests

---

## Author

**Felipe Alirio Baruja** — data / product / full-stack portfolio.

- Portfolio: [https://barujafe.vercel.app/](https://barujafe.vercel.app/)
- GitHub: [https://github.com/BarujaFe1](https://github.com/BarujaFe1)
- LinkedIn: [https://www.linkedin.com/in/barujafe/](https://www.linkedin.com/in/barujafe/)

---

## License

MIT — see [`LICENSE`](./LICENSE).
