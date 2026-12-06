# AeroLoad 3D — Project Specification

Last updated: 2026-12-06 (Milestone 1)

## 1. Product

Commercial aviation software with two independent modules sharing one reusable 3D packing engine:

- **Module A — Business Aviation Baggage Optimization.** Determine whether passenger baggage
  can fit in specific aircraft baggage compartments, considering dimensions, geometry, door
  openings, weight limits, allowed rotations and physical loading feasibility.
- **Module B — Air Cargo Optimization (future).** Pallets and ULD containers, irregular
  contours, stacking restrictions, weight distribution, shipment priorities.

First aircraft: Embraer Phenom 300 (EMB-505).

## 2. Non-negotiable rules

1. **Never invent aircraft specifications.** Unknown values are stored as `null` and shown as “Unknown”.
2. Every aircraft value has source references, document revision, configuration applicability
   and a verification status (`unverified`, `preliminary`, `verified`, `fictional`).
3. The fictional rectangular test compartment is flagged `isFictional: true` and is never presented as real aircraft geometry.
4. **No fake optimization.** A fit result is never derived from total volume.
5. If geometry is missing the app shows exactly: “Fit cannot be verified — aircraft geometry required.”
6. A heuristic algorithm never claims a solution is optimal or that a load is impossible unless proven.
7. The app is a planning and visualization tool only. It never claims to approve loading,
   airworthiness, flight safety or weight and balance. A disclaimer is visible on every screen.
8. Internal units are millimetres (mm), kilograms (kg) and cubic millimetres (mm³).
9. Code, UI and technical documents are in English.
10. Code is never described as executed or tested unless it actually was.

## 3. Architecture decisions

| Decision | Reason |
| --- | --- |
| React + TypeScript + Vite, no UI framework | Simple, free, fast to build in the browser |
| Hash-based router written in-house | No dependency; works in Replit/Codespaces previews and on any static host |
| `domain/` and `engine/` contain no React code | Testable; can later move to a package or a Python/FastAPI service |
| Aircraft data in typed TypeScript files (`src/data/aircraft/*.ts`) | Type checking catches missing fields; no database needed yet |
| `PlanRepository` interface over localStorage | Supabase can replace it later without changing screens |
| Stored plans carry `schemaVersion`; invalid records are skipped, corrupt data is backed up | Old or damaged data never crashes the app |
| Form fields the user did not change keep their exact stored value | Switching units never introduces rounding drift |
| Rotations modelled as allowed vertical axes (height / width / length) | Maps to the 6 axis-aligned box orientations the engine will use; 90° turns on the floor are always allowed |

## 4. Milestone plan

1. **Frontend MVP** (this milestone) — navigation, aircraft/compartment selection, baggage entry,
   totals, units, validation, local save, data status, disclaimer, documents.
2. **Packing engine core** — boxes, orientations, collision and boundary checks, one heuristic,
   independent verifier, unplaced-item report. Fictional test compartment only.
3. **3D visualization** — React Three Fiber view of compartment and placements, tuned for iPad.
4. **Real constraints** — weight limits, stacking and support, loading sequence, door clearance
   and loading path, irregular geometry.
5. **PWA and export** — install to home screen, offline use, export/print plans.
6. **Accounts and cloud** — Supabase authentication and plan sync.

Later, only if needed: Module B, Python/FastAPI optimization service. Real Phenom 300 geometry
is added only from approved documents with a known revision.

## 5. Milestone 1 scope

In scope: items listed in TEST_PLAN.md section 2. Out of scope: any packing calculation,
3D view, accounts, cloud storage, import/export, PWA.

## 6. Design

Dark navy background, white and light-gray text, subtle blue accents, system font,
touch targets ≥ 44–48 px, sidebar navigation in iPad landscape and a top tab bar in portrait.
