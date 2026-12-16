# Alloy Alchemist

Set a steel composition with sliders. The app shows the predicted microstructure, an
estimated hardness band and a suggested heat treatment. Every number comes from a named
empirical equation in `src/lib/metallurgy.ts`. All results are **educational estimates**.

Built for Kiroween 2026 (Frankenstein category). It stitches 1960s metallurgy equations,
an alchemy-style ingredient metaphor and a modern React UI.

## Live demo

https://alloy-alchemist.vercel.app

Use **Play the 3-minute demo**, or open `/?demo=play`, for a captioned tour of 1045, 316L and D2.

## Screenshots

![Desktop view](docs/shots/r7-desktop.png)

![Compare two steels](docs/shots/r7-compare.png)

![Mobile view, 360 px](docs/shots/r7-360.png)

More images are in `docs/shots/`.

## Features

- **Composition mixer.** Sliders for C, Mn, Si, Cr, Ni, Mo, V, Cu. Presets: 1045, 4140, 4340, 316L, D2, 1018, 1020, 1095, 4130, 8620, 52100, 304. Three "Transmute" recipes.
- **Calculation engine.** Carbon equivalent (IIW), Ms and Ac3 (Andrews 1965), as-quenched hardness band, microstructure prediction, heat-treatment suggestion.
- **Fe-C diagram.** Simplified teaching diagram with a live composition point and a temperature slider.
- **Microstructure viewer.** Schematic picture of the predicted phases. The **Quench** button replays austenite turning into the predicted phases. It is not a real cooling curve.
- **Stitched lab bench.** An SVG linking the source models to five live results.
- **Share link.** Composition and temperature live in the URL, for example `?C=0.45&Mn=0.75&Si=0.25&T=900`. Values are checked and clamped to the slider ranges.
- **Compare two steels.** Six rows, each with one plain reason that names the model.
- **Design briefs.** Three small challenges. Each condition shows Met or Not yet with the engine value. No score.
- **Print report.** A one-page A4 report with every result, its model name and the disclaimer.
- **Austenitic stainless (304, 316L).** The IIW carbon equivalent is not meaningful for these steels, so the app shows "n/a" with a reason.
- **MCP server.** `npm run mcp` starts a stdio server (`mcp/`) with `analyze_steel`, `list_presets` and `explain_source`. It imports the engine read-only.
- **Tutor notes.** Text written from your numbers by template. It is not an LLM and calls no API.

## How to run

```bash
npm install
npm run dev      # local dev server
npm test         # unit, property, MCP and smoke tests
npm run mcp      # MCP server on stdio (Node 22.18 or newer)
npm run build    # production build in dist/
```

## Data sources

Formulas:

- Carbon Equivalent (IIW): CE = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15
- Ms, Andrews (1965): Ms (C) = 539 - 423C - 30.4Mn - 17.7Ni - 12.1Cr - 7.5Mo
- Ac3, Andrews (1965): Ac3 (C) = 910 - 203 sqrt(C) - 15.2Ni + 44.7Si + 104V + 31.5Mo + 13.1W - 30Mn - 11Cr - 20Cu + 700P + 400Al + 120As + 400Ti
- Hardness: HRC ~ 20 + 60 sqrt(C), capped near 65 HRC, shown as a band (+/- 5 HRC).
- Fe-C diagram (simplified): A3 ~ 912 - 240C (C <= 0.77), Acm ~ 727 + 313(C - 0.77) (C > 0.77), eutectoid 727 C.

Preset compositions: the six newest presets (1020, 1095, 4130, 8620, 52100, 304) name their
datasheet in the preset note. Sources are AZoM datasheets and theworldmaterial.com tables of
ASTM A276/A240/A313 limits. Details are in `docs/R7_RELEASE.md`.

## Limits

- All predictions are **educational estimates**, not a substitute for datasheets, standards or laboratory testing.
- The Fe-C diagram and the microstructure viewer are schematic.
- Preset ranges come from secondary datasheet sites. The standards (ASTM A29, A276, A295) were not opened. The two sources for 52100 disagree on the carbon range; the preset lies inside both.
- Carbon above 0.77 wt%: the Ac3 equation is outside the teaching range.
- The IIW carbon equivalent is not applicable to austenitic stainless steels.
- Loading the MCP server inside the Kiro IDE was not verified.

## Tests

`npm test` runs 101 tests in 6 files with Vitest: engine unit tests with hand-checked values,
`fast-check` property tests (`src/lib/metallurgy.properties.test.ts`), MCP handler and stdio
tests, share-link tests and a render smoke test.

CI (`.github/workflows/ci.yml`) runs `npm ci`, `npm test` and `npm run build` on every push to
`main` and on pull requests. `vercel.json` sets the static Vite build for Vercel.

## Demo walkthrough

1. **1045.** Click the preset. Carbon equivalent is 0.575 by hand (0.57 after rounding), in the "preheat" band. Move the carbon slider and watch the numbers follow.
2. **316L.** Cr is above 16 and Ni above 8, so the app flags austenitic stainless.
3. **D2.** By hand, Ms = 539 - 423(1.5) - 30.4(0.4) - 17.7(0) - 12.1(12) - 7.5(1) = -260 C, far below room temperature. C is above 0.77 wt%, so the Fe-C point sits on the hypereutectoid side.

## How Kiro was used

Everything below is committed in `.kiro/`.

- **Steering** (`.kiro/steering/`): `product.md`, `tech.md`, `testing.md`, `metallurgy-accuracy.md`. The last lists the only approved models. Example: the audit in `docs/AUDIT.md` (finding B1) found that the first build clamped D2 Ms to -100 C, which the formula does not give (-260 C). The fix returns the raw value and clamps only when drawing.
- **Specs** (`.kiro/specs/<name>/`): `calculation-engine`, `composition-mixer`, `fe-c-diagram`, `microstructure-viewer`, `tutor-notes`. The LLM chat stretch task in `tutor-notes` is still open.
- **Hooks** (`.kiro/hooks/`): on save of `src/lib/metallurgy.ts`, `test-on-engine-save.json` runs `npm test` and `formula-needs-test.json` asks the agent to check that each changed formula has a hand-checked test.
- **Agent**: `.kiro/agents/metallurgy-reviewer.json` is a read-only reviewer for the steering rules.
- **MCP**: the workspace config for Kiro is given in `docs/R7_RELEASE.md`.

## More docs

[Submission pack](docs/SUBMISSION.md), [video script](docs/VIDEO_SCRIPT.md),
[blog draft](docs/BLOG_DRAFT.md), [social post](docs/SOCIAL_POST.md),
[audit](docs/AUDIT.md), [verification](docs/VERIFY.md), [deploy notes](docs/DEPLOY.md).

## License

MIT, see [LICENSE](LICENSE).
