# Independent verification (round 3)

Date: 2026-11-30. Verifier wrote none of the original code. Nothing was committed.

## Results

| Check | Result |
|---|---|
| `npm ci` | PASS, 0 vulnerabilities |
| `npm test` | PASS, 49/49 (48 engine, 1 smoke) |
| `npm run build` | PASS. JS 298.2 kB, **94.9 kB gzip**. CSS 11.0 kB, 3.2 kB gzip |
| `npm run lint` | PASS, 0 errors, 1 warning (hook exported from `AnimatedNumber.tsx`) |
| `npx tsc -b` | PASS |
| Browser, 1280 px (Chromium, Playwright) | PASS. No horizontal overflow |
| Browser, 360 px | PASS. No horizontal overflow, sliders drag fully |
| Reduced motion emulated | PASS. 0 running animations, 0 CSS transitions. Marker jumps. Leftover "finished" animations are one-shot flag/grain fades |
| Fast slider drag (C 0 to 2, temperature 500 to 1500) | PASS. Values follow the pointer, no snap-back, final = target |
| Each Transmute recipe | PASS. Sliders land on 4140, 316L, 1018 values |
| Console errors | **FAIL, then fixed.** One SVG `<path>` error (see Fixes). 0 errors after |
| Keyboard focus | PASS. Tab visits chips, recipes, sliders; 3 px outline on each. Arrow key steps a slider |
| D2 Ms | PASS. Shows -260 °C raw (hand check: 539 - 634.5 - 12.16 - 145.2 - 7.5 = -260.4) |
| 316L | PASS. "Not hardenable", no hardness number, no austenitizing guide. Ms 44 °C (hand check 43.5) |
| Hardness shown as band | PASS. "60-70 HRC", "Typical ≈ 65" |
| "simplified" / "schematic" labels | PASS (diagram, seam tags, microstructure viewer, bars) |
| Footer disclaimer | PASS |
| Hooks in `.kiro/hooks` | PASS. Match the Kiro v1 schema (`version`, `hooks[].trigger/matcher/action`, `timeout`) in the [Kiro hooks docs](https://kiro.dev/docs/hooks/) |
| `.kiro` not in `.gitignore` | PASS (`git check-ignore .kiro` finds nothing). Still untracked/modified until the owner commits |
| Secrets | PASS. None in `src`, no `.env` tracked |
| Unused deps | PASS. `motion`, `@number-flow/react`, `d3-delaunay` all imported |
| "AI" claims | PASS. Only a code comment saying there is no AI call. Panel is "Tutor notes" |

## Fixes made

1. `src/App.smoke.test.tsx`: expected "Ask the Alchemist", now "Tutor notes".
2. `README.md`: replaced the `[TEST COUNT]` placeholder with the real count (49 passed).
3. `src/components/PhaseDiagram.tsx`: `linePath` started the Acm line with `L` because the first point (C = 0.77) is infinite and skipped. Browser logged an invalid path error. Now the first finite point uses `M`.
4. `src/lib/metallurgy.ts`: the "Make it harder" hint said "Raise carbon toward 0.6%", but the recipe loads AISI 4140 (C 0.40). Hint now says what happens.

## Remaining issues (ranked)

1. **Ac3 card shows a number outside the model's range.** D2 shows "Ac3 666 °C" with the note "outside the teaching range". A raw number next to a warning can mislead. Consider showing "n/a" when `ac3Applicable` is false. Not changed: the audit asked for raw values.
2. **D2 is labelled "Martensitic stainless steel".** It follows the Cr ≥ 10.5 rule, but D2 is a tool steel. The wording is a simplification.
3. **Phase bars for D2 use rule-of-thumb weights** (mostly/some). They are labelled as words, not percentages. Fine, but not engine-derived numbers.
4. The live summary (`aria-live`) is debounced, so it lags a moment behind the cards.
5. The lint warning (hook exported from a component file). Harmless.
6. `package.json` pins very new versions (vite 8, vitest 5, typescript 7). They install and pass here.

## Not tested

- Real phone or screen reader. Contrast not measured.
- Safari and Firefox. Only Chromium.
- Live Vercel deploy, GitHub Actions run (`.github/` untracked).
- Visual smoothness of tweens (checked by state and animation API, not by eye).
- Kiro IDE actually loading the hooks (schema checked against docs only).
