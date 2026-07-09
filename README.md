<div align="center">
  <img src="./assets/icon.png" alt="DecisionLab Logo" width="120" height="120" />

  <h1>DecisionLab</h1>

  <p><strong>Desenhe, simule e audite políticas de decisão antes de colocá-las em produção.</strong></p>
  <p><strong>Design, simulate and audit decision policies before putting them into production.</strong></p>

  <p>
    <a href="#1-visão-geral--overview">PT-BR / English Overview</a> •
    <a href="#-product-preview">Preview</a> •
    <a href="#-screenshots">Screenshots</a> •
    <a href="#️-stack--tecnologias">Stack</a> •
    <a href="#-arquitetura--architecture">Architecture</a> •
    <a href="#-quick-start--início-rápido">Quick Start</a> •
    <a href="#-autor--author">Author</a>
  </p>

  <p>
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-React-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
    <img alt="Python" src="https://img.shields.io/badge/Python-Simulation-3776AB?style=for-the-badge&logo=python&logoColor=white" />
    <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-API-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
    <img alt="NumPy" src="https://img.shields.io/badge/NumPy-Cost%20Simulation-013243?style=for-the-badge&logo=numpy&logoColor=white" />
    <img alt="Decision Intelligence" src="https://img.shields.io/badge/Decision-Intelligence-22C55E?style=for-the-badge" />
  </p>
</div>

<p align="center">
  <img src="./assets/hero-cover.png" alt="DecisionLab product overview" width="100%" />
</p>

<p align="center">
  <a href="https://decision-lab-demo.vercel.app"><strong>🌐 Live Demo</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/BarujaFe1/DecisionLab"><strong>GitHub</strong></a>
</p>

> **Live demo note:** the public Vercel lab runs a **frontend-first** simulator in the browser (synthetic cases + 3 demo policies). The FastAPI package remains available for local/API workflows. This is a simulation lab — **not** an automated production decision engine.

---

## 1. Visão Geral / Overview

O **DecisionLab** é um ambiente para desenhar, simular e auditar políticas de decisão antes de colocá-las em produção.

Ele ajuda times a comparar regras e estratégias usando **custo esperado, restrições, sensibilidade e cenários**, em vez de decidir apenas por intuição. Em vez de pular da análise para a ação, o produto cria um laboratório prescritivo: policy builder, simulador, matriz de custo, comparação de políticas e trilha de auditoria.

O projeto foi desenvolvido por **Felipe Alirio Baruja** como peça de portfólio de decision intelligence — preenchendo a lacuna entre analytics descritivo e governança de decisões operacionais.

> **Decision Intelligence Notice**  
> O DecisionLab foi criado para simulação, comparação e auditoria de políticas. Ele **não promete decisão automática perfeita** e **não deve** ser usado para decisões automatizadas sobre indivíduos sem revisão humana e governança.

---

## ✨ Product Preview

<p align="center">
  <img src="./assets/screenshots/01-policy-builder.png" alt="DecisionLab Policy Builder" width="100%" />
</p>

O DecisionLab apresenta uma experiência de laboratório de decisão: canvas de regras, sliders de threshold, matriz de custo, curvas de sensibilidade, cartões de trade-off e comparação clara entre políticas.

---

## 2. Por que este projeto importa? / Why this project matters

* **Regras mal documentadas são caras:** Descontos, priorização de leads, revisão de pedidos e acionamento de risco costumam viver em planilhas e intuição.
* **Falso positivo e falso negativo têm preços diferentes:** Acurácia sozinha esconde o custo real da política.
* **Thresholds precisam de exploração:** Pequenas mudanças de corte alteram volume, recall e custo esperado.
* **Governança de decisão:** Audit trail e memo executivo tornam a escolha explicável antes do rollout.

---

## 🧠 O diferencial do DecisionLab / What makes DecisionLab different

### Português
O DecisionLab não é um dashboard de métricas nem uma plataforma enterprise de regras. Ele combina construção de política, simulação com matriz de custo e comunicação executiva em uma experiência navegável.

Ele mostra não apenas o que a regra faria, mas também:
- qual o custo esperado da política;
- como precision/recall mudam com o threshold;
- onde há trade-offs entre captura e erro;
- quais casos foram decididos e por quê;
- como duas políticas se comparam antes da produção.

### English
DecisionLab is not a metrics dashboard or an enterprise rules platform. It combines policy building, cost-matrix simulation and executive communication into one navigable experience.

It shows not only what a rule would do, but also:
- the policy’s expected cost;
- how precision/recall shift with the threshold;
- where capture vs error trade-offs appear;
- which cases were decided and why;
- how two policies compare before production.

---

## 🎯 Problema que resolve / The problem it solves

Muitas decisões operacionais são regras frágeis e pouco auditáveis:
- quando dar desconto;
- qual lead priorizar;
- qual pedido revisar;
- qual aluno acionar;
- qual cliente colocar em risco.

Essas decisões têm custo de falso positivo, falso negativo, atraso e injustiça. O **DecisionLab** cria uma camada para testar a política *antes* dela virar produção.

---

## 🧩 Proposta / Decision Simulation Pipeline

```txt
Synthetic Cases / Demo Dataset
  ↓
Policy Builder (rules + threshold)
  ↓
Rule Evaluation Engine
  ↓
Decision Simulation
  ↓
Cost Matrix Aggregation
  ↓
Sensitivity Sweep (thresholds)
  ↓
Policy Comparison
  ↓
Audit Trail + Executive Decision Memo
```

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%">
      <img src="./assets/screenshots/01-policy-builder.png" alt="Policy Builder" />
      <br />
      <sub><strong>Policy Builder</strong> — rules, threshold slider and default actions.</sub>
    </td>
    <td width="50%">
      <img src="./assets/screenshots/02-scenario-simulator.png" alt="Scenario Simulator" />
      <br />
      <sub><strong>Scenario Simulator</strong> — expected cost, precision, recall and action volume.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./assets/screenshots/03-cost-matrix.png" alt="Cost Matrix" />
      <br />
      <sub><strong>Cost Matrix</strong> — TP / FP / FN / TN economics for policy evaluation.</sub>
    </td>
    <td width="50%">
      <img src="./assets/screenshots/04-threshold-explorer.png" alt="Threshold Explorer" />
      <br />
      <sub><strong>Threshold Explorer</strong> — sensitivity curves for cost, precision and recall.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./assets/screenshots/05-fairness-panel.png" alt="Fairness Constraint Panel" />
      <br />
      <sub><strong>Fairness / Constraints</strong> — descriptive segment action-rate gaps for human review.</sub>
    </td>
    <td width="50%">
      <img src="./assets/screenshots/06-audit-trail.png" alt="Decision Audit Trail" />
      <br />
      <sub><strong>Decision Audit Trail</strong> — case-level action, cost and rationale.</sub>
    </td>
  </tr>
</table>

---

## 📄 Executive Decision Memo

<p align="center">
  <img src="./assets/screenshots/08-executive-memo.png" alt="DecisionLab Executive Memo" width="70%" />
</p>

O memo executivo consolida threshold, perfil de erro, custo esperado e limites de interpretação em um artefato pronto para discussão de rollout.

---

## 📌 Estudo de Caso / Case Study

### 📌 Estudo de Caso: Casos Operacionais Sintéticos
O dataset demo simula 400 casos operacionais com `risk_score`, valor do pedido, reclamações, loyalty e segmento. Há um rótulo latente `need_action` usado apenas para avaliação offline.

Duas políticas starter — **Conservative Threshold** e **Aggressive Capture** — são comparadas por custo esperado, precision/recall e gaps de action-rate por segmento. O laboratório mostra que “pegar mais casos” pode piorar o custo total quando FP é caro.

### 📌 Case Study: Synthetic Operational Cases
The demo dataset simulates 400 operational cases with `risk_score`, order value, complaints, loyalty and segment. A latent `need_action` label is used only for offline evaluation.

Two starter policies — **Conservative Threshold** and **Aggressive Capture** — are compared on expected cost, precision/recall and segment action-rate gaps. The lab shows that “catching more cases” can worsen total cost when false positives are expensive.

---

## 🧭 Visual Story / Jornada Analítica

```txt
1. Carregar o dataset sintético de casos operacionais
2. Ajustar regras e threshold no Policy Builder
3. Calibrar a Cost Matrix (FP vs FN)
4. Rodar o Scenario Simulator
5. Explorar a curva de sensibilidade no Threshold Explorer
6. Revisar gaps descritivos no painel de fairness/constraints
7. Comparar política conservadora vs agressiva
8. Auditar decisões na trilha caso a caso
9. Ler o Executive Decision Memo antes de qualquer rollout
```

---

## ⚙️ Funcionalidades Principais / Core Features

### Policy Builder
Criação visual de políticas com regras (AND/OR), ações (`escalate`, `review`, `prioritize`, `discount`…) e threshold sobre score.

### Scenario Simulator
Simula a política no dataset demo e devolve confusion counts, precision/recall/F1, volume de ação e custo esperado.

### Cost Matrix
Parametriza TP/FP/FN/TN para transformar erros em trade-offs econômicos explícitos.

### Threshold Explorer
Varre thresholds e plota custo esperado, precision e recall para apoiar a escolha do corte.

### Fairness / Constraint Panel
Mostra gaps descritivos de action-rate por segmento — sinal de revisão humana, não auditoria legal.

### Decision Audit Trail
Explica, por caso, score, ação, regras matched, custo e racional.

### Version Comparison
Compara políticas lado a lado e ranqueia por menor custo esperado.

### Executive Decision Memo
Gera um memo textual com outcome, perfil de erro e aviso de governança.

---

## 🛠️ Stack / Tecnologias

### Frontend
- **Framework:** Next.js 15 (App Router) & React 19
- **Linguagem:** TypeScript
- **Estilização:** CSS custom (lab visual)
- **Gráficos:** Recharts
- **Ícones:** Lucide Icons

### Backend
- **Framework API:** FastAPI & Uvicorn (Python 3.12)
- **Modelagem & Validação:** Pydantic v2
- **Simulação:** Pandas + NumPy
- **Suite de Testes:** Pytest

---

## 🧱 Arquitetura / Architecture

O projeto adota uma arquitetura monorepo simplificada e desacoplada:

```text
DecisionLab/
├── apps/
│   ├── web/                         # Frontend Next.js (App Router)
│   │   ├── app/                     # Página principal do laboratório
│   │   ├── lib/                     # API client
│   │   └── types/                   # Tipos TypeScript das políticas
│   │
│   └── api/                         # Backend FastAPI
│       ├── app/
│       │   ├── api/                 # Endpoints (/demo, /simulate, /compare)
│       │   ├── models/              # Schemas Pydantic
│       │   └── services/            # Rules engine + simulator
│       └── tests/                   # Testes unitários (pytest)
│
├── data/
│   └── seed/                        # Casos sintéticos (ops_decision_cases.csv)
│
├── docs/                            # Pitch e metodologia
├── assets/                          # Ícone, hero, screenshots
├── start.bat                        # Inicializador integrado Windows
└── README.md                        # Esta documentação
```

---

## 🧱 Visual Architecture

<p align="center">
  <img src="./assets/architecture-pipeline.png" alt="DecisionLab visual architecture" width="100%" />
</p>

DecisionLab follows a traceable decision-lab flow: synthetic cases enter the policy builder, rules and thresholds are evaluated, costs are aggregated, sensitivity is explored and results are exported as audit trail plus executive memo.

---

## 🔁 Decision Flow Pipeline

```txt
Case Features
  ↓
Rule Matching (ordered, AND/OR)
  ↓
Threshold Fallback
  ↓
Action + Acted Flag
  ↓
Cost Matrix Cell (TP/FP/FN/TN)
  ↓
Aggregate Metrics + Sensitivity Sweep
  ↓
Compare Policies / Audit / Memo
```

---

## 🚀 Quick Start / Início Rápido

### Live Demo
Abra o lab publicado: **[https://decision-lab-demo.vercel.app](https://decision-lab-demo.vercel.app)**

Checklist rápido na demo:
1. Carregar as 3 políticas demo
2. Comparar por custo esperado
3. Explorar custo / sensibilidade / audit trail
4. Exportar o decision memo (`.md`)

### Pré-requisitos (local)
- **Node.js** v20 ou superior.
- **Python** v3.10 ou superior (opcional — só se for usar a API FastAPI).
- **Git**

### Opção 1 — Frontend-only (mesmo modo da Vercel)
```bash
cd apps/web
npm install
npm run dev
```
*Lab em [http://localhost:3000](http://localhost:3000). A simulação roda no browser com `public/data/ops_decision_cases.json`.*

### Opção 2 — Execução integrada no Windows (web + API)
```bash
start.bat
```

### Opção 3 — API FastAPI manual (`apps/api`)
```bash
cd apps/api
python -m venv .venv
.venv\Scripts\activate            # Windows
source .venv/bin/activate          # Linux/macOS
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
*API em [http://127.0.0.1:8000](http://127.0.0.1:8000). Docs em `/docs`.*

---

## 🧪 Scripts e Testes / Scripts and Testing

### Rodar Testes de Backend (FastAPI/Pytest)
```bash
cd apps/api
.venv\Scripts\python -m pytest
```

### Validações de Frontend (Next.js)
```bash
cd apps/web
npm run lint         # Verificação de lint
npm run typecheck    # Verificação estrita de TypeScript
npm run build        # Compilação de produção
```

---

## 📊 Metodologia de Decisão / Decision Methodology

O DecisionLab usa simulação clássica de política com foco em custo e explicabilidade:
* **Rule engine leve:** condições JSONLogic-inspired com prioridade por ordem.
* **Threshold fallback:** score ≥ corte → ação de intervenção.
* **Matriz de custo:** TP/FP/FN/TN com pesos editáveis.
* **Sensitivity sweep:** grade de thresholds para custo, precision e recall.
* **Fairness descritiva:** gaps de action-rate por segmento (alerta de revisão, não certificação legal).
* **Audit trail:** racional por caso para governança e debugging da política.

Detalhes em [docs/technical_methodology.md](./docs/technical_methodology.md).

---

## 🛡️ Segurança, Governança e Boas Práticas

* **Simulação offline primeiro:** políticas são testadas antes de qualquer API de decisão em tempo real.
* **Sem promessa de automação perfeita:** o produto comunica limites e trade-offs.
* **Human-in-the-loop:** memos e audit trails existem para apoiar revisão humana.
* **Escopo consciente:** não é um BRMS enterprise; é um laboratório de decisão para portfólio e aprendizado aplicado.

---

## 🧭 Roadmap do Produto

* **MVP:** dataset sintético, policy builder, simulador, cost matrix, comparação, sensibilidade, trade-offs e audit trail.
* **Fase 2:** Monte Carlo para incerteza de parâmetros, constraints de capacidade, human review queue, versionamento de políticas.
* **Fase 3:** API de decisão em tempo real, policy registry, experimentos de rollout e monitoramento de resultado real.
* **Fora de escopo:** plataforma enterprise de regras; ML complexo quando regra + simulação já demonstra valor.

---

## 💼 Valor para Portfólio / Portfolio Value

O DecisionLab demonstra competências críticas para funções de **Decision Intelligence, Analytics Engineering e Data Product**:
- **Analytics prescritivo:** da evidência à política testável.
- **Custo de decisão:** FP/FN como linguagem de negócio.
- **Simulação e thresholds:** exploração antes do rollout.
- **Explicabilidade e responsabilidade:** audit trail + memo executivo.
- **Arquitetura full-stack:** Next.js 15 + FastAPI em monorepo.

---

## 📚 Documentação Complementar

- [docs/portfolio_pitch.md](./docs/portfolio_pitch.md) — roteiro de entrevista e demo de 5 minutos.
- [docs/technical_methodology.md](./docs/technical_methodology.md) — motor de regras, custo e sensibilidade.

---

## 🖼️ GitHub Social Preview

Uma imagem para visualização social está disponível em:
```txt
assets/social-preview.png
```
*Dimensão recomendada: 1280x640, <1MB. Faça upload em: Repository Settings → Social Preview.*

---

## 🔖 GitHub Repository Metadata

### About sugerido
```txt
Design, simulate and audit decision policies before production — cost matrix, sensitivity, rule comparison and decision audit trails.
```

### Topics sugeridos
```txt
decision-intelligence
policy-simulation
cost-sensitive-learning
rules-engine
fastapi
nextjs
typescript
python
simulation
threshold-tuning
audit-trail
portfolio-project
prescriptive-analytics
data-product
```

---

## 👤 Autor / Author

Desenvolvido por **Felipe Alirio Baruja**.

- **Portfolio:** [barujafe.vercel.app](https://barujafe.vercel.app/)
- **GitHub:** [@BarujaFe1](https://github.com/BarujaFe1)
- **LinkedIn:** [Gustavo Felipe Alirio Baruja](https://www.linkedin.com/in/barujafe/)

---

## 📄 Licença / License

MIT License. Copyright (c) 2026 Felipe Alirio Baruja.
O código está disponível sob a licença MIT caso o arquivo `LICENSE` esteja presente no repositório.
