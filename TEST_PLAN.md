# Test Plan

## 1. Automated tests (Vitest)

Run with `npm test`. Files in `src/tests/`:

| File | Covers |
| --- | --- |
| `units.test.ts` | Exact conversions (in, lb, ft³), round trips, display formatting |
| `baggage.test.ts` | Totals with quantities, orientations (incl. cube de-duplication), ID suggestions, duplication |
| `validation.test.ts` | Decimal parsing (dot/comma), every invalid field, unique IDs, quantity range, no drift when editing in other units |
| `fitStatus.test.ts` | Exact geometry-required message; never claims a fit; reference limit checks |
| `aircraftData.test.ts` | Source references exist; verified ⇒ revision; fictional flags; Phenom 300 values and `null` geometry |
| `planRepository.test.ts` | Save/list/update/delete, reload, corrupt data, invalid records, settings |

Also run `npm run build` (type check + build) before each pull request.

## 2. Manual test checklist — Milestone 1 (iPad Pro 13", Safari)

Test in both landscape and portrait.

### Navigation and layout
- [ ] Menu shows Dashboard, New Load Plan, Aircraft Database, Saved Plans, Settings, Cargo Optimization (“Coming soon”).
- [ ] Landscape: menu on the left. Portrait: menu at the top and scrolls sideways.
- [ ] No page scrolls sideways; all buttons are easy to tap.
- [ ] The yellow safety disclaimer is visible at the bottom of every page.

### Aircraft and compartment
- [ ] New Load Plan: Embraer Phenom 300 (EMB-505) is selected by default.
- [ ] All four compartments can be selected; values: 66/8/6/4 ft³ and 210/50/20/15 kg.
- [ ] Volume and weight show “Preliminary — not validated”; geometry and door show “Unknown” / “Unverified”.
- [ ] Selecting “Fictional Test Aircraft — FICTIONAL TEST DATA” shows the purple “Fictional test compartment — not real aircraft data” notice.

### Baggage items
- [ ] “Add item” → press “Add item” with empty fields: red messages appear under name, dimensions and weight.
- [ ] Enter `75`, `50`, `30`, `23,5` (comma) → item is added.
- [ ] Quantity + / − work; `0`, `1.5` and `100` are rejected.
- [ ] Unticking all rotations shows “Allow at least one orientation.”
- [ ] Using an ID that already exists shows “This ID is already used in this plan.”
- [ ] Edit changes the item; Duplicate creates a copy with a new ID (e.g. BAG-002); Delete asks for confirmation.
- [ ] Non-stackable option is saved and shown.

### Units and totals
- [ ] Pieces, total volume and total weight update after every change and respect quantity.
- [ ] Switching to Imperial shows in / lb / ft³; switching back shows the original metric values exactly.
- [ ] Open Edit in Imperial, change only the name, save, switch to Metric: dimensions unchanged.

### Plan status
- [ ] Phenom 300: “Fit cannot be verified — aircraft geometry required.”
- [ ] Nowhere does the app say the baggage fits.
- [ ] Adding more than 210 kg to the aft compartment shows an amber “Exceeds reference limit” line.
- [ ] Fictional compartment: “Not evaluated — packing engine not yet available.”

### Saving
- [ ] Save plan → “Plan saved on this device.”; plan appears in Saved Plans and on the Dashboard.
- [ ] Reload the page: the plan is still there and opens with all items.
- [ ] Delete in Saved Plans asks for confirmation and removes the plan.
- [ ] Settings → default units persists after reload; “Delete all saved plans” works.
