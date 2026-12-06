# Packing engine (not implemented yet)

Planned for Milestone 2. This folder must stay free of React and UI code.

Planned layout:

- `geometry/` — boxes, compartment shapes, collision and boundary checks
- `solvers/` — heuristic placement algorithms
- `verifier/` — independent check of every placement a solver returns

Contract (draft):

```ts
interface PackingRequest { compartment: Compartment; items: BaggageItem[] }
interface PackingResult {
  placements: Placement[];       // position + orientation per piece
  unplaced: UnplacedItem[];      // with a reason per piece
  method: 'heuristic' | 'exact';
  // A heuristic result must never be described as optimal,
  // and a failure to place must never be described as impossible.
}
```

No result may be shown to the user as a fit unless the verifier has accepted it.
