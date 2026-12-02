# Design: Fe–C Phase Diagram

- `src/components/PhaseDiagram.tsx`, pure SVG (no chart library).
- Region logic in `phaseAt(c, temp)` in the engine — the diagram never computes phases itself.
- Boundaries are straight-line teaching approximations; the UI labels the diagram "simplified".
