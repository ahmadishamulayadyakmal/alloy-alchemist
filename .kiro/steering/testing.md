# Steering — Testing

## Property-based testing rule
- Every engine formula in `src/lib/metallurgy.ts` gets a hand-checked unit test in
  `src/lib/metallurgy.test.ts`.
- When the formula also has an invariant (monotonicity, bounds, continuity, "never NaN",
  "band is consistent with its input"), it ALSO gets a property in
  `src/lib/metallurgy.properties.test.ts`, written with `fast-check`.
- Properties draw compositions from the mixer slider ranges (`ELEMENTS[].max`), not from
  arbitrary numbers, so a failure is something a user could really reach.
- A failing property is a bug in the engine or a wrong invariant. Fix one of them. Never
  loosen a property just to make it pass; record the shrunk counterexample in the commit or doc.
- `npm test` must pass before any commit.
