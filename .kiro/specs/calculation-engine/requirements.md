# Requirements: Calculation Engine

- Single source of truth: `src/lib/metallurgy.ts`, pure functions, no UI imports.
- Computes: iron balance, carbon equivalent (IIW), Ms (Andrews), Ac3 (Andrews),
  as-quenched hardness band, annealed + quenched microstructure prediction,
  heat-treatment recommendation (austenitizing, quench medium, tempering, weldability).
- Recognizes stainless families (austenitic / martensitic / ferritic) by Cr and Ni thresholds.
- Every formula has a unit test with a hand-checked expected value.
