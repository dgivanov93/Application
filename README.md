# AeroLoad 3D

AeroLoad 3D is a load planning tool for business aviation baggage (Module A).
A future Module B will cover air cargo on pallets and in ULD containers.

> **Safety notice.** AeroLoad 3D is a planning and visualization tool only. It does not
> approve aircraft loading, airworthiness, flight safety, or weight and balance. Actual
> loading must follow approved aircraft documentation and operator procedures.

## Status

Milestone 1 — frontend MVP. There is **no packing algorithm yet**. The app never reports
that baggage fits. For aircraft without verified geometry it shows
“Fit cannot be verified — aircraft geometry required.”

## Tech stack

React 19 · TypeScript · Vite · plain responsive CSS · browser localStorage · Vitest.
No backend, no paid services.

## Run the app

### Replit

1. Import this repository at <https://replit.com/import> → GitHub.
2. Press **Run**. The `.replit` file runs `npm install && npm run dev`.
3. The app opens in the Preview pane.

### GitHub Codespaces

1. On GitHub: **Code** → **Codespaces** → **Create codespace on main**.
2. Dependencies install automatically (`.devcontainer/devcontainer.json`).
3. In the terminal run `npm run dev`, then choose **Open in Browser** for port 5173.

### Locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev       # development server on http://localhost:5173
npm test          # unit tests (Vitest)
npm run build     # type check + production build into dist/
npm run lint      # oxlint
```

## Project structure

```text
src/
  app/          App shell, hash router, navigation, global context
  pages/        Dashboard, Aircraft Database, Saved Plans, Settings, Cargo (placeholder)
  modules/
    baggage/    Module A: load plan editor
    cargo/      Module B: placeholder only
  features/     Reusable UI blocks: baggage items, load plan panels, unit toggle
  domain/       Pure TypeScript (no React): units, baggage, validation, aircraft model, fit status
  engine/       Future 3D packing engine (empty in Milestone 1)
  data/aircraft Aircraft data with sources and verification status
  storage/      PlanRepository (localStorage), settings
  components/   Shared UI components
  styles/       Theme tokens and app styles
  tests/        Vitest unit tests
```

## Project documents

- [PROJECT_SPEC.md](PROJECT_SPEC.md) — scope, decisions and rules
- [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) — what changed in each milestone
- [AIRCRAFT_DATA_SOURCES.md](AIRCRAFT_DATA_SOURCES.md) — every aircraft value and where it came from
- [TEST_PLAN.md](TEST_PLAN.md) — automated tests and manual iPad checklist
