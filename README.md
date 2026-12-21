# ClauseGuard — Full-Stack AI Contract Compliance & Review Platform

**ClauseGuard** is an AI-augmented contract intelligence and compliance platform that unites two complementary workflows inside a single monorepo: a fast, serverless **React 19 + TypeScript** instant contract reviewer (`apps/quick-review`) for immediate paste-and-review triage, and an autonomous **Python + FastAPI + LangGraph** enterprise compliance engine (`apps/compliance-engine`) for deep multi-agent auditing, hybrid vector/BM25 clause indexing, regulatory crosswalks, and cryptographic audit logging.

> **Legal Disclaimer:** ClauseGuard is an automated contract analysis, issue organization, and risk detection utility designed for educational use and to assist compliance officers and legal professionals. It does not provide legal advice, create an attorney–client relationship, or replace licensed legal counsel.

---

## Live Preview & Screenshots

- **Interactive Demo (`quick-review`):** [https://clause-guard-green.vercel.app](https://clause-guard-green.vercel.app)
- **Enterprise Engine (`compliance-engine`):** Runs locally via Docker Compose (`PostgreSQL + pgvector` + FastAPI + LangGraph) to avoid persistent cloud vector-DB and LLM hosting overhead.

| Contract Input & Sample Loader | Highlighted Clauses & Risk Findings |
| :---: | :---: |
| ![Contract input and sample selector](./assets/review-input.png) | ![Highlighted clauses and findings panel](./assets/findings-view.png) |

| Word-Level Redline Diff |
| :---: |
| ![Suggested edit word-level diff](./assets/diff-view.png) |

---

## Monorepo Layout

```text
ClauseGuard/
├── apps/
│   ├── quick-review/            # Lightweight React 19 + TS + Vite reviewer (Vercel deployable)
│   │   ├── api/                 # Vercel serverless /api/review endpoint (Gemini + rate limit)
│   │   ├── public/
│   │   ├── scripts/
│   │   ├── server/
│   │   ├── src/
│   │   │   └── lib/             # schemas.ts, locate.ts, samples.ts, fallback.ts, api.ts
│   │   ├── tests/               # Vitest unit tests
│   │   ├── LICENSE              # MIT License
│   │   ├── package.json
│   │   ├── vercel.json
│   │   └── vite.config.ts
│   │
│   └── compliance-engine/       # Heavy Python + FastAPI + LangGraph enterprise platform
│       ├── backend/             # Agent graph, routers, risk, remediation, ledger, benchmark
│       ├── eval/
│       ├── frontend/            # React 18 + TS + Tailwind Drata/Vanta-style 3-pane workspace
│       ├── infra/               # Docker Compose (PostgreSQL 15 + pgvector)
│       ├── scripts/
│       ├── tests/               # Unit & adversarial prompt-injection tests (pytest)
│       └── pyproject.toml       # Ruff & pytest configuration
│
├── assets/                      # README screenshots (review-input.png, findings-view.png, diff-view.png)
├── .gitignore                   # Root ignore rules (node_modules, .venv, .env, dist)
└── README.md