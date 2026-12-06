# Aircraft Data Sources

This file lists every aircraft value used by AeroLoad 3D and where it came from.
The data itself lives in `src/data/aircraft/`.

## Rules

- Never invent or estimate a specification. Unknown values are `null` and shown as “Unknown”.
- A value may be marked `verified` only when it was checked against an approved document
  (e.g. AFM, Weight and Balance Manual, maintenance manual) whose document number and revision
  are recorded below. An automated test enforces that verified values reference a revision.
- When a document revision changes, re-check every value that cites it.
- Fictional data uses status `fictional` and exists only for software testing.

## Verification statuses

| Status | Meaning |
| --- | --- |
| `verified` | Checked against an approved document with known revision and applicability |
| `preliminary` | Reference information, not validated operational data |
| `unverified` | No source |
| `fictional` | Invented for testing, not real aircraft data |

## Sources

| ID | Title | Document | Revision | Applicability | Notes |
| --- | --- | --- | --- | --- | --- |
| `founder-preliminary-2026-12` | Founder-provided preliminary reference data | Not identified | None | Unknown | Supplied 2026-12-06. Not validated operational data. |
| `fictional-test-data` | Fictional values invented for software testing | — | — | Software testing only | Not real aircraft data. |

## Embraer Phenom 300 (EMB-505)

Configuration: not specified (applicability unknown).

| Compartment | Volume | Weight limit | Geometry | Door opening | Source | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Aft baggage compartment | 66 ft³ | 210 kg | Unknown (`null`) | Unknown (`null`) | `founder-preliminary-2026-12` | preliminary (volume, weight); unverified (geometry, door) |
| Forward baggage compartment | 8 ft³ | 50 kg | Unknown | Unknown | `founder-preliminary-2026-12` | same |
| Forward cabin storage | 6 ft³ | 20 kg | Unknown | Unknown | `founder-preliminary-2026-12` | same |
| Aft cabin storage | 4 ft³ | 15 kg | Unknown | Unknown | `founder-preliminary-2026-12` | same |

Volumes are stored internally in mm³ (1 ft³ = 28 316 846.592 mm³, exact) and the original
ft³ value is kept alongside for traceability.

**Needed for real fit checks:** interior geometry of each compartment (including any
irregular shapes), baggage door opening dimensions and position, floor loading limits,
and the serial-number / configuration applicability — all from approved documents with revision.

## Fictional Test Aircraft (TEST-RECT)

| Compartment | Interior (L × W × H) | Door (W × H) | Weight limit | Status |
| --- | --- | --- | --- | --- |
| Rectangular test compartment | 1500 × 1000 × 800 mm | 800 × 600 mm | 200 kg | fictional |

Used only for packing-engine development. Never represents any real aircraft.
