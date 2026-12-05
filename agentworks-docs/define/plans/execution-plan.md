# Execution Plan

## Detailed Analysis Summary

### Change Impact Assessment
- **User-facing changes**: Yes - entire new shop (store + admin)
- **Structural changes**: Yes - new backend, frontend, e2e, root scripts
- **Data model changes**: Yes - products + orders tables (SQLite)
- **API changes**: Yes - new JSON API (products, orders, cart rules)
- **NFR impact**: Brand styling, persistence, offline local run

### Risk Assessment
- **Risk Level**: Low-Medium (greenfield, fixed stack, complete spec; time budget is the main risk)
- **Rollback Complexity**: Easy (new files only; git)
- **Testing Complexity**: Simple-Moderate (pytest + Vitest + 1 Playwright)

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request"])

    subgraph DEFINE["DEFINE PHASE"]
        WS["Workspace Scan<br/><b>COMPLETED</b>"]
        CA["Codebase Analysis<br/><b>SKIP</b>"]
        RA["Requirements Analysis<br/><b>COMPLETED</b>"]
        US["User Stories<br/><b>SKIP</b>"]
        DP["Delivery Planning<br/><b>COMPLETED</b>"]
        SolDesign["Solution Design<br/><b>SKIP</b>"]
        WorkBrk["Work Breakdown<br/><b>SKIP</b>"]
    end

    subgraph DELIVER["DELIVER PHASE"]
        FD["Functional Design<br/><b>SKIP</b>"]
        NFRQ["Non-Functional Requirements<br/><b>SKIP</b>"]
        NFRDS["NFR Requirements Design<br/><b>SKIP</b>"]
        ID["Infrastructure Design<br/><b>SKIP</b>"]
        IMPL["Implementation<br/>(Planning + Generation)<br/><b>EXECUTE</b>"]
        BV["Build and Verify<br/><b>EXECUTE</b>"]
    end

    subgraph OPERATE["OPERATE PHASE"]
        OPR["Operate<br/><b>PLACEHOLDER</b>"]
    end

    Start --> WS
    WS --> RA
    RA --> DP
    DP --> IMPL
    IMPL --> BV
    BV --> End(["Complete"])

    style WS fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style DP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style IMPL fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BV fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style CA fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style US fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style SolDesign fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style WorkBrk fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style FD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRQ fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRDS fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style OPR fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style DEFINE fill:#BBDEFB,stroke:#1565C0,stroke-width:3px, color:#000
    style DELIVER fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px, color:#000
    style OPERATE fill:#FFF59D,stroke:#F57F17,stroke-width:3px, color:#000

    linkStyle default stroke:#333,stroke-width:2px
```

## Phases to Execute

### DEFINE PHASE
- [x] Workspace Scan (COMPLETED)
- [x] Codebase Analysis (SKIPPED - greenfield)
- [x] Requirements Analysis (COMPLETED - Lean)
- [x] User Stories (SKIPPED)
  - **Rationale**: Single stakeholder, requirements complete with acceptance criteria in docs/requirements.md; 90-minute budget.
- [x] Execution Plan (this document)
- [ ] Solution Design - SKIP
  - **Rationale**: Architecture is fixed by the tech-stack and structure rules (FastAPI backend, React/Vite frontend, SQLite, folder layout).
- [ ] Work Breakdown - SKIP
  - **Rationale**: One unit of work as requested by the user.

### DELIVER PHASE
- [ ] Functional Design - SKIP
  - **Rationale**: Business rules (shipping, stock, grades, order flow) are fully specified in the requirements; no open design decisions.
- [ ] Non-Functional Requirements - SKIP
  - **Rationale**: Tech stack and persistence requirements already settled by workspace rules.
- [ ] Non-Functional Requirements Design - SKIP
  - **Rationale**: Same as above.
- [ ] Infrastructure Design - SKIP
  - **Rationale**: Runs locally via npm scripts; no cloud infrastructure.
- [ ] Implementation - EXECUTE (ALWAYS)
  - **Rationale**: Build backend, frontend, seed, tests, e2e, root scripts.
- [ ] Build and Verify - EXECUTE (ALWAYS)
  - **Rationale**: Run `npm install`, `npm test`, verify seed and dev server, fix failures.

### OPERATE PHASE
- [ ] Operate - PLACEHOLDER

## Estimated Timeline
- **Total Phases**: Implementation + Build and Verify (one unit)
- **Estimated Duration**: ~65-70 minutes of the 90-minute budget

## Success Criteria
- **Primary Goal**: The required part of the shop works end to end and `npm test` passes.
- **Key Deliverables**: `backend/` (FastAPI, rules, seed, pytest), `frontend/` (React store + admin), `e2e/` (Playwright), root `package.json` + `pyproject.toml` + `uv.lock`, `SUBMISSION.md`.
- **Quality Gates**: all 8 success criteria in requirements.md; no console errors.

## Implementation Outline (one unit)

1. Root scaffolding: `package.json` (workspaces, scripts), `pyproject.toml`, `uv sync`.
2. Backend: `app/main.py`, `db.py`, models, routes (products, orders), rules (shipping, stock), `seed.py`; static images mount; pytest for shipping + stock.
3. Frontend: Vite + React + TS; pages (Home, Product, Cart, Checkout, Confirmation, AdminProducts, AdminOrders); components (header, grade badge, battery bar, money); `api.ts`.
4. E2E: Playwright order-placement test (Chrome channel).
5. Root scripts wired: `dev` (concurrently), `seed`, `test` (Vitest + pytest + Playwright).
6. `SUBMISSION.md`.
7. Build and verify: `npm install`, `npm run seed`, `npm test`, manual smoke via dev server.
