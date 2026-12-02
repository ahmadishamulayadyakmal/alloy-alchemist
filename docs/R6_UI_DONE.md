# R6 UI: compare, design brief, printable report, six more grades

## Features
1. **Compare two steels** (`CompareCard.tsx`, section 6). "Pin the current steel as A", then change the sliders or pick a grade: that is B. Six rows (CE, Ms, Ac3, hardness band, weldability, phases after quenching). Each row has "B higher / B lower / Different / Same" and one plain line built by `compareAnalyses()` in `src/lib/metallurgy.ts`. The line names the main driver by swapping one element at a time through the engine, plus the model name. Share link carries both steels: current steel as `C=...`, pinned steel as `aC=...`.
2. **Design brief** (`BriefPanel.tsx`, section 7). Three briefs: weldable without preheat and hardenable to about 50 HRC typical; stainless that cannot be hardened; tough low-carbon steel. Each condition shows Met or Not yet with the engine value (CE band 0.40, Cr 10.5, hardness band, lever-rule ferrite). "Hint: which model?" explains the model. "Show one possible answer" shows a preset and a button to load it. No score, level or points.
3. **Print report** (`ReportView.tsx`, "Print report" button). Hidden on screen, the only thing shown in print. Composition, every result with unit, source model name, schematic and simplified labels, educational-estimate disclaimer. Checked: prints on one A4 page.
4. **Six grades**: AISI 1020, AISI 1095, AISI 4130, AISI 8620, SAE 52100, AISI 304.

## Sources of the new grades
Each preset is the middle of the cited range, rounded to the 0.01 slider step. Elements the standard gives only as a maximum are 0. Ranges were read on 2026-12-02 from [theworldmaterial.com](https://www.theworldmaterial.com) tables that quote the standards. I could not open the standards themselves (the PDF links are not fetchable), so these are second-hand quotes of the standard.
| Grade | Standard quoted | Range read | Preset |
|---|---|---|---|
| 1020 | ASTM A29 / SAE J403 | C 0.18-0.23, Mn 0.30-0.60 | C 0.20, Mn 0.45 |
| 1095 | ASTM A29 / SAE J403 | C 0.90-1.03, Mn 0.30-0.50 | C 0.97, Mn 0.40 |
| 4130 | ASTM A29 | C 0.28-0.33, Mn 0.40-0.60, Si 0.15-0.35, Cr 0.80-1.10, Mo 0.15-0.25 | C 0.30, Mn 0.50, Si 0.25, Cr 0.95, Mo 0.20 |
| 8620 | ASTM A29 / A322 | C 0.18-0.23, Mn 0.70-0.90, Si 0.15-0.35, Cr 0.40-0.60, Ni 0.40-0.70, Mo 0.15-0.25 | C 0.20, Mn 0.80, Si 0.25, Cr 0.50, Ni 0.55, Mo 0.20 |
| 52100 | UNS G52986 table | C 0.93-1.05, Mn 0.25-0.45, Si 0.15-0.35, Cr 1.35-1.60 | C 0.99, Mn 0.35, Si 0.25, Cr 1.48 |
| 304 | ASTM A276 | C max 0.08, Cr 18.0-20.0, Ni 8.0-11.0 | C 0.08 (the limit), Cr 19, Ni 9.5, Mn 0, Si 0 |

Skipped: 410. Its middle carbon (0.115) is below the engine's 0.15 split, so the engine would call it ferritic and not hardenable, which is wrong for 410. The standard comments are in `src/lib/metallurgy.ts` and each preset note names the standard.

## Demo each in 20 s
- Compare: click "Pin the current steel as A", click "AISI 4130" in the mixer, scroll to section 6, read the six lines. "Copy link to both steels" and open it in a new tab.
- Brief: scroll to section 7, drag Mn and C until both rows turn green. Or "Hint", then "Show one possible answer", then "Load it into the sliders".
- Report: click "Print report" in the hero (or Ctrl+P).
- Grades: click "SAE 52100" or "AISI 304 Stainless" in the mixer.

## Engine additions (no new formula)
`MODEL_SOURCES`, `LOW_CARBON_MAX` (0.30, the engine's existing low-carbon branch), `compareAnalyses()`, `DESIGN_BRIEFS`. Tests: hand-checked in `metallurgy.test.ts` (1018 vs 1045: CE 0.31 to 0.58, Ms 439 to 326 C, hardness 40-50 to 55-65 HRC, new-preset CE values, every brief answer meets its conditions). Properties in `metallurgy.properties.test.ts`: self-compare is all "same", swapping A and B flips higher/lower, the change agrees with Ms, no NaN in text, brief checks match the weldability band and the stainless thresholds.

## Fix made on the way
`fromQuery` filled missing elements from the 1045 defaults, so a shared steel with Mn 0 reloaded with Mn 0.75. Missing elements are now 0 (`shareState.ts`, with `shareState.test.ts`).

## Checks
- `npm test` 94/94, `npx tsc -b`, `npm run build` pass. Lint: 0 errors, 2 warnings (same as before).
- Chrome 158 (Playwright, built `dist/`): desktop 1280 and 360 px with reduced motion. No console errors or warnings. No horizontal overflow at 360. Compare by keyboard (Tab to the button, Enter). Share link with both steels reloads both. Brief answer turns both rows green. Reduced motion: results are instant (no JS animation was added; transitions are CSS and are cut by the existing reduced-motion rule). PDF is one page.
- Size: JS gzip 99.36 kB to 103.87 kB (+4.5 kB). CSS gzip 4.13 kB to 4.79 kB. No new dependencies.
- Screenshots in `docs/shots/`: `r6-compare.png`, `r6-brief-before.png`, `r6-brief-met.png`, `r6-presets.png`, `r6-report.png`, `r6-360-compare.png`, `r6-360-brief.png`.

## Not tested / to know
- Safari, Firefox, a real phone, screen readers, contrast ratios. Real print dialog (only PDF output in Chrome).
- New grade compositions come from second-hand tables, not the standards themselves.
- Engine output worth a look by its owner: 304 shows CE 4.51 and "Poor weldability", because CE is applied to a stainless steel. The engine does not exempt austenitic stainless from the weldability band.
- The compare "why" names a main driver by one-at-a-time swaps. Interactions between elements are ignored.
- The tour and demo were not updated to mention the new sections.
