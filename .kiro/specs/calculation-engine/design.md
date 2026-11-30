# Design: Calculation Engine

- `analyze(comp)` returns one `Analysis` object consumed by all UI components.
- Microstructure rules are transparent `if/else` on C% and CE — no hidden magic numbers;
  thresholds reference the steering file.
- Hardness is a band (`{low, typical, high}`), never a single exact number.
