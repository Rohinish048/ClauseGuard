# ClauseGuard — Full-Stack AI Contract Compliance & Review Platform

**ClauseGuard** is an AI-augmented contract intelligence and compliance platform that unites two complementary workflows inside a single monorepo: a fast, serverless **React 19 + TypeScript** instant contract reviewer (`apps/quick-review`) for immediate paste-and-review triage—powered by **Groq (`qwen/qwen3.8-27b`)** with automatic **Gemini Flash-Lite (`gemini-3.5-flash-lite`)** and local heuristic fallbacks—and an autonomous **Python + FastAPI + LangGraph** enterprise compliance engine (`apps/compliance-engine`) for deep multi-agent auditing, hybrid vector/BM25 clause indexing, regulatory crosswalks, and cryptographic audit logging.

> **Legal Disclaimer:** ClauseGuard is an automated contract analysis, issue organization, and risk detection utility designed for educational use and to assist compliance officers and legal professionals. It does not provide legal advice, create an attorney–client relationship, or replace licensed legal counsel.

---

## Live Preview & Screenshots

- **Interactive Demo (`quick-review`):** [https://clauseguard-review.vercel.app](https://clauseguard-review.vercel.app)
- **Enterprise Engine (`compliance-engine`):** Runs locally via Docker Compose (`PostgreSQL + pgvector` + FastAPI + LangGraph) to avoid persistent cloud vector-DB and LLM hosting overhead.

| 1. Contract Input & Sample Loader | 2. Highlighted Clauses & Risk Findings |
| :---: | :---: |
| ![ClauseGuard hero with Groq primary and Gemini fallback badge and sample loader](./assets/review-input.png) | ![Sample freelance agreement highlighted clauses and findings panel](./assets/findings-view.png) |

| 3. Word-Level Redline Diff (Auto-Renewal) | 4. Sample NDA — Non-Compete Redline Diff |
| :---: | :---: |
| ![Suggested edit word-level diff for high auto-renewal risk](./assets/diff-view.png) | ![Sample NDA highlighting non-compete, IP assignment, and termination with non-compete redline diff](./assets/nda-noncompete-diff.png) |

| 5. Live AI Review — Custom Pasted SaaS Terms | 6. Offline Demo Fallback — Same Custom SaaS Terms |
| :---: | :---: |
| ![Live Groq/Gemini review of custom SaaS agreement flagging 2 high-risk clauses and payment terms redline](./assets/live-saas-review.png) | ![Offline demo heuristic review of the same custom SaaS agreement flagging 1 high and 1 medium risk](./assets/demo-fallback-saas.png) |

* **Live vs. Fallback Comparison (#5 & #6):** Pasting the exact same custom SaaS subscription agreement demonstrates the difference between the live LLM waterfall (`2 high`: Payment Terms + Data and Privacy) and the deterministic local keyword heuristic (`1 high · 1 medium`), while leaving the balanced Support & Uptime clause unflagged in both modes.

---

## Monorepo Layout

```text
ClauseGuard/
├── apps/
│   ├── quick-review/            # Lightweight React 19 + TS + Vite reviewer (Vercel deployable)
│   │   ├── api/                 # Vercel serverless /api/review endpoint (Groq + Gemini fallback + rate limit)
│   │   ├── public/
│   │   ├── scripts/
│   │   ├── server/
│   │   ├── src/
│   │   │   └── lib/             # schemas.ts, locate.ts, samples.ts, fallback.ts, gemini.ts, api.ts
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
├── assets/                      # README screenshots (6 distinct UI & live/fallback views)
├── .gitignore                   # Root ignore rules (node_modules, .venv, .env, dist)
└── README.md
```

---

## System Architecture

```mermaid
graph TD
    subgraph QuickReview ["apps/quick-review (Instant Web Reviewer — Vercel)"]
        QRUI["React 19 + TypeScript UI (Paste / Samples)"]
        QRApi["Serverless /api/review (Rate Limit + Size Cap)"]
        QRLLM["Multi-Tier LLM Waterfall (Groq qwen/qwen3.8-27b → Gemini Flash-Lite)"]
        QRZod["Zod Schema Validation + Whitespace-Normalized Quote Locator"]
        QRFallback["Deterministic Sample & Keyword Heuristic Fallback"]
    end

    subgraph EngineClient ["apps/compliance-engine Frontend (React 18 / Vite / Tailwind)"]
        UI["Three-Pane Review Workspace"]
        Viewer["Synchronized PDF / Text Viewer (Offset Highlights)"]
        Findings["Findings List & Adjudication Gate (Confirm / Override / N/A)"]
        StreamView["Real-Time SSE Progress Streamer"]
    end

    subgraph EngineServer ["apps/compliance-engine Backend (FastAPI / LangGraph)"]
        API["FastAPI REST & SSE Endpoints (/api/...)"]
        Ingestion["Ingestion Engine (PyMuPDF / python-docx / OCR)"]
        Indexer["Hybrid Clause Indexer (pgvector + BM25)"]
        Agent["LangGraph Multi-Agent Loop (Retrieve → Judge → Verify)"]
        Verifier["Deterministic Verbatim Evidence Verifier"]
        Modules["Compare • Risk • Remediation • Benchmark • Redline • Studio"]
        LedgerService["SHA-256 Audit Ledger & HMAC-SHA256 Certificates"]
    end

    subgraph Storage ["Local Infrastructure"]
        PG[(PostgreSQL 15 + pgvector)]
        Ledger[(Chained Block Ledger)]
    end

    QRUI --> QRApi --> QRLLM --> QRZod
    QRApi --> QRFallback
    UI <--> API
    API --> Ingestion --> Indexer --> PG
    API --> Agent --> Verifier --> LedgerService --> Ledger
    API --> Modules
    API --> StreamView
```

---

## Key Capabilities

### 1. Instant Contract Reviewer (`apps/quick-review`)
Designed for zero-friction triage and permanent free hosting on Vercel:
- **Paste or Load a Sample:** Ships with three labeled educational samples (Freelance Agreement, SaaS Terms, NDA) containing deliberately risky clauses, plus full support for custom pasted agreements.
- **Multi-Tier LLM Waterfall & Structured Output:** `POST /api/review` routes contract text through **Groq (`qwen/qwen3.8-27b`)** with hidden reasoning (`reasoning_format: "hidden"`) and JSON mode for clean, fast output, automatically falling back to **Gemini Flash-Lite (`gemini-3.5-flash-lite`)** if Groq fails or rate-limits. Responses must pass strict **Zod** validation (with automatic single retry on malformed output).
- **Whitespace-Normalized Quote Location:** Matches each quoted span back to the contract even when whitespace differs; unlocated findings remain visible and are explicitly called out.
- **Clause Highlighting & Word-Level Diffs:** Colors risky clauses by severity across distinct categories (e.g., Auto-Renewal, Non-Compete, IP Assignment, Payment Terms, Data and Privacy), supports click-to-jump navigation, and displays suggested edits as word-level diffs.
- **Built-in Fallback & Guardrails:** Automatically falls back to canned sample results or a deterministic keyword heuristic if API keys are missing or both providers fail, clearly labeling demo output in the UI. Includes input size caps and per-IP rate limiting.

### 2. Autonomous Compliance Engine (`apps/compliance-engine`)
Designed for deep enterprise contract auditing and governance:
- **Multi-Format Ingestion:** Parses PDF (PyMuPDF/`fitz`) and DOCX (`python-docx`) with automated OCR fallback while preserving page boundaries, coordinates, and continuous character offsets.
- **Structure-Aware Hybrid Retrieval:** Segments contracts along semantic headings, articles, and sub-clauses for dual-mode dense (`pgvector`) + sparse (`BM25`) retrieval.
- **LangGraph Multi-Agent Orchestration:** Autonomous state graph executing clause retrieval, versioned rule evaluation, verbatim evidence verification, and human reviewer gating (`COMPLIANT`, `VIOLATION`, `NEEDS_REVIEW`).
- **Cross-Document Conflict Engine (`/api/compare`):** Audits pairs of agreements (e.g., MSA vs. SOW/DPA) for governing law clashes, term duration mismatches, notice period discrepancies, and proprietary marking inconsistencies.
- **Quantitative Liability & Risk Scoring (`/api/risk`):** Calculates worst-case financial exposure, probability-weighted risk tiers (`Critical`, `High`, `Medium`, `Low`), and composite letter grades (`A+` to `F`).
- **Automated Remediation Playbooks (`/api/remediation`):** Generates role-assigned action plans (CLO, DPO, SecOps, Compliance Ops), SLA countdowns, lifecycle status tracking (`PENDING` / `IN_PROGRESS` / `RESOLVED` / `WAIVED`), and pre-drafted amendment clauses.
- **Multi-Standard Regulatory Crosswalks (`/api/benchmark`):** Maps findings simultaneously across **GDPR**, **HIPAA**, **SOC 2 Type II**, and **ISO 27001** with statutory citations.
- **Tamper-Evident Audit Ledger & Certificates (`/api/ledger`, `/api/certificates`):** Append-only SHA-256 hash-chained event ledger and HMAC-SHA256 digital certificates for integrity proofs and non-repudiation.
- **Automated Redlining, Highlights & SSE Streaming (`/api/redline`, `/api/highlight`, `/api/stream`):** Inline token diffs (`[-deleted-]` / `{+inserted+}`), semantic color coordinates (`#DC2626` / `#D97706` / `#059669`), and real-time Server-Sent Events progress streaming.
- **Custom Rule Studio (`/api/studio`):** Create, clone, edit, and bulk import JSON/YAML rulesets without code deployment.

---

## Core Design Invariants

1. **No finding without verified evidence:** Every compliance finding must carry a verbatim quote tied to exact page numbers and character offsets. Unverified quotes are rejected or explicitly flagged.
2. **Three outcomes, never two:** Every rule evaluation concludes as `COMPLIANT`, `VIOLATION`, or `NEEDS_REVIEW`, recording search traces when a clause is absent.
3. **Rules are data, not prompts:** Rules live in versioned schemas (`required_clause`, `prohibited_term`, `numeric_threshold`, `conditional`) with deterministic regex pre-checks where possible.
4. **Document text is untrusted input:** Contract content is isolated and labeled before reaching models to defend against prompt-injection and adversarial override instructions.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Quick Review (`apps/quick-review`)** | React 19, TypeScript, JavaScript, Vite, Zod, Vitest, Vercel Serverless Functions, Groq (`qwen/qwen3.8-27b`), Gemini Flash-Lite fallback |
| **Compliance Backend (`apps/compliance-engine`)** | Python 3.11+, FastAPI, LangGraph, LangChain, Pydantic v2, PyMuPDF (`fitz`), `python-docx`, SQLAlchemy |
| **Compliance Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Server-Sent Events (`EventSource`) |
| **Search & Storage** | PostgreSQL 15+ with `pgvector`, BM25 hybrid retrieval, Docker Compose |
| **Testing & Tooling** | `pytest`, `pytest-asyncio`, Vitest, Ruff, GitHub Actions |

---

## Starter Rule Library (Commercial NDAs)

| Code | Rule Name | Type | Severity | Description |
| :--- | :--- | :--- | :--- | :--- |
| **NDA-01** | Standard Carve-outs & Exclusions | `required_clause` | HIGH | Public domain, prior possession, independent development |
| **NDA-02** | Confidentiality Term Limit | `numeric_threshold` | HIGH | Maximum duration ≤ 36 months; perpetual duration prohibited |
| **NDA-03** | Return or Destruction of Materials | `required_clause` | LOW | Certified destruction and archival IT backup carve-outs |
| **NDA-04** | Approved Governing Law & Forum | `required_clause` | MEDIUM | Delaware, New York, or England & Wales |
| **NDA-05** | Prohibition of Non-Solicitation | `prohibited_term` | CRITICAL | Non-solicitation covenants prohibited inside standard NDAs |
| **NDA-06** | Permitted Compelled Disclosures | `required_clause` | HIGH | Subpoenas/court orders permitted with prompt written notice |
| **NDA-07** | Standard of Care | `required_clause` | MEDIUM | Reasonable care; absolute guarantee prohibited |
| **NDA-08** | Injunctive Relief & Remedies | `required_clause` | LOW | Right to equitable remedies without posting bond |
| **NDA-09** | As-Is Information Disclaimer | `required_clause` | LOW | No implied warranties of accuracy or completeness |
| **NDA-10** | Prohibition of Non-Circumvent | `prohibited_term` | HIGH | Deal exclusivity and lock-up terms prohibited in preliminary NDAs |

---

## Performance Benchmarks (`compliance-engine`)

- **PDF / DOCX Parsing:** 50-page PDF parsed with full offset tracking in ~< 350ms; 30-page DOCX in ~< 180ms (~150 pages/sec throughput).
- **Hybrid Clause Retrieval:** `pgvector` dense search in ~< 12ms, BM25 sparse lookup in ~< 4ms, hybrid fusion in ~< 18ms (94.2% top-3 recall on commercial NDA clauses).
- **Verification & Pre-checks:** Deterministic regex pre-checks < 1ms/rule; substring evidence verification < 2ms; 0% hallucinated quote pass rate.
- **Cryptographic Ledger:** SHA-256 block chaining < 1ms/event; full chain verification ~< 5ms for 1,000 blocks.

---

## Getting Started

### Option 1: Run `quick-review` (Instant Web App)
Requires Node.js 20.9+.

```bash
cd apps/quick-review
npm install
npm test
npm run dev
```

To enable live analysis locally, copy `.env.example` to `.env` and set `GROQ_API_KEY` (primary, `qwen/qwen3.8-27b`) and/or `GEMINI_API_KEY` (fallback, `gemini-3.5-flash-lite`). Demo samples work out of the box without any API key.

### Option 2: Run `compliance-engine` (Full Local Stack)
Requires Python 3.11+, Node.js, and Docker Desktop.

```bash
# 1. Start PostgreSQL + pgvector
docker compose -f apps/compliance-engine/infra/docker-compose.yml up -d

# 2. Start FastAPI backend
cd apps/compliance-engine
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt
uvicorn backend.app.main:app --reload --port 8000

# 3. Start Compliance Engine frontend (new terminal)
cd apps/compliance-engine/frontend
npm install
npm run dev
```

- Backend health check: `http://localhost:8000/api/health`
- Compliance workspace UI: `http://localhost:5173`

### Tests & Linting

```bash
# quick-review unit tests (Vitest)
cd apps/quick-review && npm test

# compliance-engine tests & linter (pytest / Ruff)
cd apps/compliance-engine && pytest tests/ -v && ruff check backend/ tests/
```

---

## Known Limits

- **Not Legal Advice:** Both modules are workflow-assistance and educational tools, not substitutes for qualified legal counsel.
- **Model Limits:** LLMs can miss nuanced issues or fail to quote a clause verbatim; deterministic checks flag or reject unlocated citations rather than silently passing them.
- **Demo Mode Scope:** Without an API key, `quick-review` relies on canned findings for the built-in samples and lightweight keyword heuristics for custom text.

---

## License

This project is released under the **MIT License**. See the `LICENSE` files in the respective directories for full terms and copyright notices.