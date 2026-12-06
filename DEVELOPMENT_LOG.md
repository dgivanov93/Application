# Development Log

Newest entries first.

## 2026-12-06 — Milestone 1: Frontend MVP

**Added**

- Project setup: Vite 8, React 19, TypeScript 7, Vitest 5, oxlint. `.replit` and `.devcontainer` for cloud IDEs.
- Domain layer (`src/domain`): unit conversion (exact factors), baggage totals, orientations,
  input validation, aircraft data model with sourced values, fit status that never reports a fit.
- Aircraft data: Embraer Phenom 300 (EMB-505) with the four preliminary compartments supplied by
  the founder (geometry and door = `null`); fictional rectangular test compartment.
- Screens: Dashboard, New Load Plan / plan editor, Aircraft Database, Saved Plans, Settings,
  Cargo Optimization placeholder. Safety disclaimer on every screen.
- Local saving with `PlanRepository` (localStorage), schema version, corrupt-data handling.
- 35 unit tests in `src/tests`.

**Verified in the development container (Linux, Node 22)**

- `npm test`: 6 files, 35 tests passed.
- `npm run build`: type check and production build passed.
- `npm run lint`: 0 errors, 1 warning (fast-refresh hint in `AppContext.tsx`, harmless).
- The production build was opened in headless Google Chrome at 1376×1032 (iPad Pro 13" landscape)
  and 1032×1376 (portrait). Add, validation errors, duplicate, save, unit switch, edit, Saved Plans and
  Aircraft Database were exercised and screenshotted. No console errors.

**Not verified**

- Safari on iPad (real device): touch, on-screen keyboard, select pickers, localStorage behaviour.
- Running inside Replit or Codespaces.
- Screen readers.

**Known limitations**

- No packing algorithm; no 3D view.
- Leaving the plan editor through the in-app navigation with unsaved changes does not ask for
  confirmation (only a browser reload/close does).
- Plans exist only in the current browser; clearing Safari website data deletes them.
