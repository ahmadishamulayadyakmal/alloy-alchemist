# R2 engine fixes (B1–B5, tutor rename)

Files changed: `src/lib/metallurgy.ts`, `src/lib/metallurgy.test.ts`, `src/components/ResultsPanel.tsx`, `src/components/TutorPanel.tsx`.

## What changed

- **B1** `martensiteStart` and `ac3Temperature` return the raw rounded value. New `clampForDrawing(t, min, max)` for drawing code only. Ms < 20 °C (`ROOM_TEMPERATURE_C`) adds a retained-austenite flag, a stat note, and a tutor sentence. D2 shows Ms −260 and Ac3 666; 316L shows Ac3 562.
- **B2** New `stainlessFamily`, `isHardenable`, `ac3Applicable`. Austenitic and ferritic stainless: no austenitizing guide, no quench medium, "not hardenable by heat treatment". C > 0.77: `austenitizingC` is `null` with the note "Ac3 equation is outside the teaching range". No new formula added.
- **B3** Hardness: continuous in C (no cliff at 0.05), true ±5 band (60–70 at the 65 cap), `hardenable` flag, low-carbon "upper bound" note. Non-hardenable families return 0/0/0 with `hardenable: false`.
- **B4** Quenched phases are qualitative words ("mostly", "some", "a little"). Only the annealed ferrite/pearlite split below 0.77 % C is a number (lever rule, `exact: true`). Quench medium, tempering and cracking notes are tagged "rule of thumb". Removed the "100–150 °C" preheat and the tempering temperature ranges. Retained-austenite amount now follows Ms.
- **B5** `weldabilityBand` / `weldabilityText` with `CE_GOOD_MAX = 0.40`, `CE_PREHEAT_MAX = 0.60`. Used in the flags, stat note, heat treatment and tutor.
- **P3** Tutor panel is "Tutor notes" (heading and aria-label). Removed `void el` and the unused helper. Tutor notes now follow raw Ms, non-hardenable steels, and the weld bands.
- Also fixed the lint warning (redundant `Cr >= 10.5 &&` test).

## Signature changes (callers outside my files)

| Export | Change |
|---|---|
| `PhaseFraction` | added `label: string`, `exact: boolean` |
| `HardnessBand` | added `hardenable: boolean` |
| `HeatTreatment.austenitizingC` | `number` → `number \| null` |
| `HeatTreatment.quenchMedium` | now may be `null` |
| `HeatTreatment` | added `austenitizingNote: string` |
| `Analysis` | added `ac3Applicable: boolean` |
| `martensiteStart`, `ac3Temperature` | no longer clamped |

New exports: `weldabilityBand`, `weldabilityText`, `CE_GOOD_MAX`, `CE_PREHEAT_MAX`, `ROOM_TEMPERATURE_C`, `EUTECTOID_C`, `clampForDrawing`, `stainlessFamily`, `isHardenable`, `ac3Applicable`.

## Needs follow-up in files I do not own

- `src/components/MicrostructureViewer.tsx` lines 80 and 111 still print `Math.round(p.fraction * 100)%`. Use `p.label` (and treat `fraction` as a drawing weight only). This still shows invented percentages.
- `src/App.tsx` text still says "AI tutor" (tagline). README and `.kiro/steering/product.md` too.
- `phaseAt` keeps the 1495 °C liquid line and the 0.7/0.85 pearlite band (diagram code, labelled simplified).

## Tests

`src/lib/metallurgy.test.ts`: 48 tests (was 21). Every formula has a hand-checked value: a3Line, acmLine, all 13 Ac3 terms, hardness bands, Ms for D2 (−260) / 316L (44) / extreme (−913), Ac3 D2 (666) / 316L (562), recommendHeatTreatment for 1045, 4140, D2, 316L, weld bands, tutor notes.

## Check results

- `npx vitest run src/lib/metallurgy.test.ts`: 48/48 pass.
- Full `npm test` and `npx tsc -b` had failures at the time of the run, all in files others are editing: `PhaseDiagram.tsx` (`vRef`, `hRef`, `dRef`, `init` undefined, unused imports) and `App.tsx` (unused `PRESETS`). No errors in my four files.
