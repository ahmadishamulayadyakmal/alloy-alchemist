# R4 — Property-based tests and custom agent

## Result
- `npm test`: 64 passed (48 unit + 15 property + 1 smoke). `npx tsc -b`: exit 0. `npm audit`: 0 vulnerabilities.
- Added dev dependency `fast-check` 4.11.0 (MIT license).

## Properties (`src/lib/metallurgy.properties.test.ts`)
Compositions come from the mixer slider ranges (`ELEMENTS[].max`), traces at 0.
1. Ms never rises when C, Mn, Ni, Cr or Mo increases.
2. CE never falls when any of C, Mn, Cr, Mo, V, Ni, Cu increases.
3. CE is never negative.
4. `weldabilityBand` follows the 0.40 / 0.60 thresholds for any CE.
5. Weldability text matches the band of the composition CE.
6. Hardness band: low <= typical <= high, within [0, 70], finite.
7. Hardness never falls as carbon rises (hardenable steels).
8. `analyze()` returns finite numbers (no NaN / Infinity) everywhere in range.
9. Phase fractions (annealed and quenched) are within [0, 1] and sum to 1.
10. A3 and Acm meet 727 °C at 0.77 wt% C (within 0.5 °C).
11. A3 never rises with carbon; Acm never falls.
12. `phaseAt` is always defined, and is austenite above both lines.
13. Austenitic and ferritic stainless never get quench or austenitizing advice, and are not hardenable.
14. Cr >= 16 and Ni >= 8 is always austenitic; Cr < 10.5 is never stainless.
15. Austenitizing guide equals Ac3 + 30 exactly when Ac3 applies, else null.

## Real bug found (and fixed)
Property 9 failed. Shrunk counterexample: `C = 0.7700000000000001`, everything else 0.
The high-carbon quenched microstructure used weights 0.70 + 0.10 + 0.15 = **0.95**
(and 0.70 + 0.20 + 0.15 = **1.05** when Ms < 20 °C, e.g. D2). The microstructure viewer legend
prints `round(fraction * 100)%` directly, so it showed percentages that did not add to 100.
Fix in `src/lib/metallurgy.ts` (high-carbon branch): martensite / austenite / cementite are now
0.70 / 0.15 / 0.15 (not retained) and 0.65 / 0.20 / 0.15 (retained). These are schematic drawing
weights, not measured values. Existing unit tests still pass.

## Observation, not changed
A3 is 727.2 °C just below 0.77 wt% C (912 − 240·0.77) and 727 °C at 0.77. A 0.2 °C step comes from the
steering-mandated constant 240. Property 10 allows 0.5 °C.

## Kiro configuration (actually written, never loaded in Kiro here)
- Custom agent: `.kiro/agents/metallurgy-reviewer.json`. Format follows the
  [Kiro configuration reference](https://kiro.dev/docs/custom-agents/configuration-reference/):
  `tools: ["read"]`, `permissions.rules` deny `fs_write` and `shell`, and `resources` load both steering files.
- Steering: `.kiro/steering/testing.md` (the PBT rule).
- Not verified: that Kiro loads this agent file. Write/shell deny rules use the documented schema but were not run in Kiro.
