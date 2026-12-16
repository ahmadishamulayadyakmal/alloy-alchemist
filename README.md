# Alloy Alchemist

Set a steel composition with sliders. The app shows the predicted microstructure, an
estimated hardness band, and a suggested heat treatment. Every number comes from a named
empirical equation. All results are **educational estimates**.

**Kiroween 2026, Frankenstein category.**

- Live demo: https://alloy-alchemist.vercel.app (see `docs/DEPLOY.md` and `docs/R5_RELEASE.md`)
- Screenshot: ![Alloy Alchemist screenshot](docs/screenshot.png)

## Frankenstein pitch

Alloy Alchemist stitches three parts that were never meant to share a body:

1. **1960s metallurgy equations.** Carbon equivalent (IIW), and Andrews (1965) Ms and Ac3.
   They were fitted by hand to lab data, long before anyone drew a UI.
2. **Alchemy.** The "ingredients" and "transmute" recipes turn
   composition sliders into a potion-mixing metaphor.
3. **A modern UI.** React 19, live SVG diagrams, animated numbers. The page reacts to every
   slider move.

The joints between the parts are kept visible on purpose: each number is tied to one
function in `src/lib/metallurgy.ts`, and the steering files forbid any number that is not.

## What it does

- **Composition mixer.** Sliders for C, Mn, Si, Cr, Ni, Mo, V, Cu, with presets
  (1045, 4140, 4340, 316L, D2, 1018, 1020, 1095, 4130, 8620, 52100, 304) and three
  "Transmute" recipes. The six newest presets name, in their note, the datasheet their range was read from.
- **Calculation engine.** Carbon equivalent (IIW), Ms and Ac3 (Andrews 1965), as-quenched
  hardness band, microstructure prediction, heat-treatment suggestion.
- **Fe-C diagram.** Simplified teaching diagram with a live composition point and a
  temperature slider.
- **Microstructure viewer.** Schematic picture of the predicted phases, quenched or slow-cooled. A **Quench** button replays hot austenite grains turning into the predicted phases. It is not a real cooling curve.
- **Stitched lab bench.** An SVG that sews the three source parts to five live results (CE, Ms, Ac3, hardness band, Fe-C region). Hover or focus a result to see its model.
- **Share link.** The composition and temperature live in the URL (for example `?C=0.45&Mn=0.75&Si=0.25&T=900`). **Copy link to this steel** copies it. Values are checked and clamped to the slider ranges.
- **Demo mode.** **Play the 3-minute demo** (or open `/?demo=play`) runs a captioned tour of 1045, 316L and D2. Captions are built from the engine output. Pause, Next steel, Stop (Esc).
- **Quick tour.** Three short steps on the first visit, keyboard friendly, Esc closes it.
- **Compare two steels.** Pin steel A, then change the sliders or pick a grade (B). Six rows (CE, Ms, Ac3, hardness band, weldability, phases after quenching), each with one plain reason that names the model. The share link carries both steels.
- **Design briefs.** Three small challenges (weldable and hardenable; stainless that cannot be hardened; tough low-carbon). Each condition shows Met or Not yet with the engine value. No score, no levels.
- **Print report.** **Print report** gives a one-page A4 report with every result, its model name and the educational-estimate disclaimer.
- **Austenitic stainless (304, 316L).** The IIW carbon equivalent is not meaningful for these steels, so the app shows "n/a" and a plain reason instead of a CE number and a weldability band. No new formula.
- **MCP server.** `npm run mcp` starts a stdio server (`mcp/`) with `analyze_steel`, `list_presets` and `explain_source`. It imports the engine read-only.
- **Tutor notes.** Text written from your numbers by template. It is not an LLM and calls no API.

## Run it

```bash
npm install
npm run dev      # local dev server
npm test         # unit, property, MCP and smoke tests
npm run mcp      # MCP server on stdio (Node 22.18 or newer)
npm run build    # production build in dist/
```

Last `npm test` run (2026-12-02): 101 tests passed in 6 files (67 engine unit, 23 property, 6 MCP handler, 1 MCP stdio, 3 share-link, 1 render smoke).

CI (`.github/workflows/ci.yml`) runs `npm ci`, `npm test` and `npm run build` on every push to
`main` and on pull requests. `vercel.json` sets the static Vite build for Vercel.

## 3-step demo script

1. **1045 (medium-carbon steel).** Click the 1045 preset. Read the carbon equivalent
   (0.575 by hand, shown as 0.57 after rounding, which falls in the "preheat" weldability band), the hardness band and the
   quenched microstructure. Move the carbon slider and watch the numbers follow.
2. **316L (stainless).** Click 316L. Cr is above 16 and Ni above 8, so the app flags it as
   austenitic stainless. Compare its microstructure and hardness note with 1045.
3. **D2 (tool steel).** Click D2 (1.5 wt% C, 12 wt% Cr). By hand, Andrews gives
   Ms = 539 - 423(1.5) - 30.4(0.4) - 17.7(0) - 12.1(12) - 7.5(1) = -260 C, far below room
   temperature. Open the Fe-C diagram: C is above 0.77 wt%, so the point sits on the
   hypereutectoid side.

## Formulas used

- Carbon Equivalent (IIW): CE = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15
- Ms, Andrews (1965): Ms (C) = 539 - 423C - 30.4Mn - 17.7Ni - 12.1Cr - 7.5Mo
- Ac3, Andrews (1965): Ac3 (C) = 910 - 203 sqrt(C) - 15.2Ni + 44.7Si + 104V + 31.5Mo + 13.1W - 30Mn - 11Cr - 20Cu + 700P + 400Al + 120As + 400Ti
- Hardness: HRC ~ 20 + 60 sqrt(C), capped near 65 HRC, shown as a band (+/- 5 HRC).
- Fe-C diagram (simplified): A3 ~ 912 - 240C (C <= 0.77), Acm ~ 727 + 313(C - 0.77) (C > 0.77), eutectoid 727 C.

## How Kiro was used

Everything below exists in `/.kiro` and is committed.

**Steering (`.kiro/steering/`).** Four files: `product.md`, `tech.md`, `testing.md` and
`metallurgy-accuracy.md`. The last one lists the only approved models and says
"every displayed number must be reproducible from the engine + its unit tests".

*Example where a steering rule caught a wrong number.* An audit of the first build
(`docs/AUDIT.md`, finding B1) checked the engine against that rule. For D2, the hand
calculation above gives Ms = -260 C, but the first build clamped Ms to -100 C and the tutor
text said "Martensite starts forming at -100 C". That number could not be reproduced from the
formula, so it broke the steering rule. The finding led to a fix task: return the raw value
and clamp only when drawing. The audit found the same pattern for Ac3 (clamped to 700 C).
A related audit finding (B4) listed fixed phase percentages that no named model supports,
which the product steering also forbids.

**Specs (`.kiro/specs/<name>/`).** Five specs in Kiro's native layout, each with
`requirements.md`, `design.md` and `tasks.md`: `calculation-engine`, `composition-mixer`,
`fe-c-diagram`, `microstructure-viewer`, `tutor-notes`. Task checkboxes are only ticked for
finished work. The LLM chat stretch task in `tutor-notes` is still open.

**Hooks (`.kiro/hooks/`).** Both fire when `src/lib/metallurgy.ts` is saved:

- `test-on-engine-save.json` runs `npm test`.
- `formula-needs-test.json` asks the agent to check that any changed formula has a
  hand-checked test in `src/lib/metallurgy.test.ts`, and to add one if not.

Both use the Kiro `v1` hook format with the `PostFileSave` trigger. File triggers work in
the Kiro IDE and in Kiro CLI V3.

**MCP server.** `mcp/` is a stdio MCP server (`@modelcontextprotocol/sdk` and `zod`, dev dependencies) that wraps the engine without copying any formula. `mcp/stdio.test.ts` starts the real server and calls it over stdio. The workspace config for Kiro (`.kiro/settings/mcp.json`) is given in `docs/R7_RELEASE.md`; it is not committed if your tooling cannot write that path. Loading the server inside the Kiro IDE was **not** verified.

**Property tests and an agent.** `testing.md` asks for a `fast-check` property wherever a
formula has an invariant. The properties are in `src/lib/metallurgy.properties.test.ts`.
`.kiro/agents/metallurgy-reviewer.json` is a read-only agent that checks changes against the
steering rules.

## More docs

- [Submission pack](docs/SUBMISSION.md), [video script](docs/VIDEO_SCRIPT.md),
  [blog draft](docs/BLOG_DRAFT.md), [social post](docs/SOCIAL_POST.md)
- [Audit](docs/AUDIT.md), [verification](docs/VERIFY.md), [deploy notes](docs/DEPLOY.md)

## Disclaimer

All predictions are **educational estimates** from empirical models, not a substitute for
datasheets, standards, or laboratory testing.

## License

MIT, see [LICENSE](LICENSE).

