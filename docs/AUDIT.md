# Alloy Alchemist: Audit (read-only)

Date: 2026-11-30. Commit: `4b65006`. No source files were changed.

## 1. Check results

| Check | Result |
|---|---|
| `npm install` | OK, 0 vulnerabilities |
| `npm test` | 22/22 pass (21 engine, 1 SSR smoke) |
| `npm run build` | OK. JS 246 kB (77.6 kB gzip), CSS 9.7 kB |
| `npm run lint` (oxlint) | 0 errors, 1 warning: `metallurgy.ts:164` `Cr >= 10.5 && Ni >= 8 && Cr >= 16` (first test is redundant) |
| Browser run | Not done. Visual layout, label overlap in the Fe-C SVG and real contrast were not checked. |

## 2. Engine vs approved formulas (`.kiro/steering/metallurgy-accuracy.md`)

| Item | Verdict |
|---|---|
| CE (IIW) | Matches. Test: 1045 = 0.575, 4140 = 0.782. |
| Ms (Andrews) | Formula matches. Output is clamped to [-100, 550], which breaks "reproducible from the engine". See B1. |
| Ac3 (Andrews) | All 13 terms match. Output is clamped to [700, 1000]. See B1, B2. |
| Hardness 20 + 60 sqrt(C), cap 65, band +/-5 | Matches only when typical <= 60. At the cap the band is 60 to 67, not +/-5. Cliff at C = 0.05. See B3. |
| A3 and Acm lines, 727 C | Match the steering text. No direct unit test. |
| Stainless Cr >= 10.5, austenitic Cr >= 16 and Ni >= 8 | Match. |
| Weldability bands 0.40 / 0.60 | The text and the stat note match. The flag in `predictMicrostructure` uses 0.45. See B4. |
| Austenitizing = Ac3 + 30 | Matches. Shown as a guide. But the Ac3 formula is used for steels where it makes no sense. See B2. |
| Labels "educational estimates", "schematic", "simplified", footer | Present. |

## 3. Top 10 improvements (ranked)

Type: **BUG** = wrong or rule-breaking behaviour. **POLISH** = quality or judging gain.
Effort: S under 1 h, M 1 to 3 h, L over 3 h.

### 1. B1 BUG. Clamps show numbers the formulas do not give
- Files: `src/lib/metallurgy.ts` (`martensiteStart`, `ac3Temperature`), `src/components/ResultsPanel.tsx`, `buildTutorNotes`.
- D2 gives Ms = -260 C by hand, but the UI shows -100 C. The tutor then says "Martensite starts forming at -100 C".
- D2 Ac3 is about 666 C by hand. The UI shows 700 C and an austenitizing guide of 730 C.
- 316L Ac3 is about 561 C by hand. It shows 700 C.
- Fix: return the raw value, and clamp only in the drawing code. Add a flag "Ms below room temperature: retained austenite" when Ms < 20 C.
- Impact: high. It breaks the steering rule "every displayed number is reproducible".
- Effort: S.

### 2. B2 BUG. Heat-treatment advice for steels the model does not fit
- File: `recommendHeatTreatment` in `src/lib/metallurgy.ts`.
- D2 (C 1.5) is hypereutectoid. Ac3 + 30 is the wrong guide there. The steering says the A3/Acm lines only apply on the simplified diagram.
- 316L is non-hardenable, yet the panel still gives an austenitize temperature and "Quench in Air".
- Fix: for austenitic stainless, show "Not hardenable by heat treatment" and no quench advice. For C > 0.77, say the Ac3 equation is outside the teaching model range. Do not add a new formula without approval.
- Effort: S to M.

### 3. B3 BUG. Hardness band and gating
- File: `estimatedHardness`.
- The band is `low = max(15, t-5)` and `high = min(67, t+5)`. At the 65 cap it reads 60 to 67, which is not the +/-5 the steering requires. Use 60 to 70, or state the cap in the note.
- C < 0.05 returns 0, then C = 0.05 jumps to 33. Soft steels get a cliff.
- Hardness ignores the family. 316L with C = 0.08 shows about 37 HRC although the flag says "non-hardenable". Ferritic stainless has the same problem.
- Impact: medium to high. Hardness is the headline number.
- Effort: S.

### 4. B4 BUG. Unsourced numbers shipped as fixed values
- Files: `predictMicrostructure`, `recommendHeatTreatment`, `buildTutorNotes`, `phaseAt`.
- The product steering says a number with no named model in the engine does not ship. These are invented constants:
  - Phase fractions: martensite 0.55 / 0.40 / 0.85 / 0.70, bainite 0.30 / 0.35, ferrite 0.65, cementite 0.15 fixed, retained austenite 0.15, martensitic stainless 60/40 and 75/25.
  - Quench medium thresholds: `alloy >= 2`, `alloy >= 5`, `ce >= 0.6`.
  - Weld preheat "100 to 150 C". Tempering "150 to 200 C" and "400 to 600 C".
  - Liquid at 1495 C, the 0.7 / 0.85 pearlite band.
- They show as exact percentages ("70% martensite").
- Fix: pick one.
  - Show a qualitative label ("mostly martensite") instead of percentages for quenched structures.
  - Keep percentages only where a named rule exists. The annealed ferrite/pearlite split (lever rule from the 0.77 eutectoid) is traceable.
  - For all other numbers, add a "teaching rule of thumb" tag in the UI.
- Also the preheat flag (see B5).
- Effort: M. Impact: high for accuracy credibility. I did not verify the values; they are only untraceable to the steering list.

### 5. B5 BUG. Inconsistent weld bands
- Files: `predictMicrostructure` (`ce > 0.45`), `ResultsPanel.tsx` (note at 0.40), `recommendHeatTreatment` (0.40).
- A CE of 0.42 says "Preheat recommended" in the stat card but gets no preheat flag. Use 0.40 everywhere, from one helper.
- The comment on `carbonEquivalent` also says "~0.45".
- Effort: S.

### 6. B6 BUG. Motion rules broken
- File: `src/components/AnimatedNumber.tsx`.
- `prefers-reduced-motion` in CSS cannot stop the JS requestAnimationFrame tween. The 500 ms ease still runs. The product steering says every animation is disabled.
- On a fast slider drag, `from` is the previous target, not the value on screen. Numbers snap back, then ease.
- Fix: read `matchMedia('(prefers-reduced-motion: reduce)')` and set the value directly. Keep the current displayed value in a ref and start from it.
- Effort: S.

### 7. P1 POLISH. Kiro usage is claimed but not shown (judging)
- Files: `README.md`, `src/App.tsx` footer, `.kiro/`.
- README, footer and hero say "hooks live in /.kiro", and "formula unit tests run on every change". `.kiro` has only `specs/` (5 flat files) and `steering/` (3 files). **No hooks exist.** A judge will check, so this is a credibility risk.
- Add `.kiro/hooks/` (for example: run `npm test` when `src/lib/metallurgy.ts` is saved; a hook that fails if a formula has no test). Or remove the claim.
- Make specs follow Kiro's own layout: `.kiro/specs/<name>/requirements.md`, `design.md`, `tasks.md`.
- Add a "How I used Kiro" section with real examples (a spec task that became a test, a steering rule that blocked a wrong number).
- Effort: M. Impact: high.

### 8. P2 POLISH. The Frankenstein theme is only in copy
- Files: `src/App.tsx`, `src/components/CompositionMixer.tsx`, `index.css`.
- The theme is "stitching incompatible parts": 1960s equations, alchemy, AI. The UI shows none of this. The "cauldron" text says "Drag the ingredients into the cauldron", but there is no drag and no cauldron, only sliders.
- "Transmute" recipes are just aliases for presets (`presetId: '4140'`), and the hint ("Raise carbon toward 0.6%...") describes something different from what happens.
- Ideas: make recipes animate the sliders from the current value to the target; draw each result with a "stitched from" tag showing its source model (IIW, Andrews 1965...) as the visible Frankenstein joint; show the source of each number on hover.
- Effort: M to L. Impact: high.

### 9. P3 POLISH. "AI tutor" is not AI
- Files: `src/components/TutorPanel.tsx`, `README.md`, `.kiro/steering/product.md`, `.kiro/specs/ai-tutor.md`.
- The tutor is template strings in `buildTutorNotes` plus a 4-item FAQ. The UI is honest ("generated from your numbers"). But the README and product steering call it an "AI tutor", and the LLM stretch task is unchecked.
- Judges may mark the claim as overstated. Either rename to "Tutor notes" everywhere, or add a small optional chat. A chat is a backend or API-key question, so it breaks "no backend" unless it is approved separately. Recommendation: rename and keep it honest.
- `void el;` and the unused `el` helper in `buildTutorNotes` are dead code.
- Effort: S (rename) or L (chat).

### 10. P4 POLISH. Accessibility, demo-ability, tests
- **A11y** (files: `ResultsPanel.tsx`, `CompositionMixer.tsx`, `AnimatedNumber.tsx`, `PhaseDiagram.tsx`):
  - `div.hardness-bar` has `aria-label` but no role. Use `role="img"` or `role="meter"` with values.
  - Results do not announce changes. Add one `aria-live="polite"` summary line.
  - Sliders have no `aria-valuetext` (units: "0.45 weight percent").
  - Emoji/glyph decorations (`⚗️` in h1, `✦` in recipes, `⚠` in flags) read aloud. Mark them `aria-hidden`.
  - The rAF counters change every frame. Do not put them in a live region.
  - One breakpoint (920 px). Not checked at 360 px. The slider thumb size for touch was not measured.
  - Muted text contrast (`--muted #75644f` on `--bg #f7f1e5`) was not measured. Check small notes.
- **Demo-ability**: no screenshot, GIF, live URL or `vercel.json` in README. The build is static and ready for Vercel. Add a 3-step demo script ("1045 -> 316L -> D2") and a deploy link.
- **Tests**: 22 pass, but:
  - No direct tests for `a3Line`, `acmLine`, `recommendHeatTreatment`, `ironBalance`, weldability bands, or the Ac3 trace terms (V, W, P, Al, As, Ti, Cu).
  - Steering requires "at least one test with a hand-checked value" for every formula.
  - The "stays displayable" Ms test is `>= -100`, which is true by construction and hides B1.
  - The smoke test only checks that SSR strings exist. No interaction test.
- **Repo hygiene**: `src/assets/react.svg`, `src/assets/vite.svg` and `public/icons.svg` are unused template files. No CI. `package.json` version is `0.0.0`.
- Effort: M (all together). Impact: medium.

## 4. Kiroween fit summary

| Criterion | State |
|---|---|
| Category fit (Frankenstein) | Weak in the UI, good in the idea. See item 8. |
| Specs | 5 flat specs with task checkboxes. Not in Kiro's native 3-file layout. |
| Steering | Strong. 3 files. The accuracy file is a real asset. The engine itself breaks some of its rules (items 1 to 5). |
| Hooks | Missing, but claimed. See item 7. |
| `.kiro` committed | Yes (8 files tracked), not in `.gitignore`. |
| README | Clear, with formulas and a disclaimer. Missing screenshot, demo link, accurate Kiro section, and the "21 tests" line is now 22. |
| Demo-ability | Static page with instant feedback. Good. One sentence per preset on what to look at would help a 3-minute video. |

## 5. Where it feels generic or static

- Hero: two radial gradients, a four-colour "molten bar" gradient, three badge pills. This is the common template look. The parchment palette itself is distinctive.
- Copy filler: "walk into one app" joke, "Drag the ingredients into the cauldron" (false), "The transmutation", "Ask the Alchemist". Cute titles hide plain meaning. Product steering says plain language first.
- Emoji and glyphs: `⚗️`, `✦`, `⚠`. Few, not spam. Keep.
- Static spots: recipes only jump to presets; the microstructure SVG redraws with a swap but the shapes are random ellipses and stripes; the "AI" notes do not react to a question.
- Diagram: a good idea (live marker). The liquid region has no drawn boundary, though the slider reaches 1500 C and reports "Liquid".

## 6. Not checked

- Not run in a browser (layout, overlap, contrast, focus order, mobile).
- Formula values for D2 and 316L above are hand calculations from the steering formulas, not cross-checked against any datasheet.
- I did not judge whether a given quench or tempering rule of thumb is physically right. Only that it has no named source in the steering.
