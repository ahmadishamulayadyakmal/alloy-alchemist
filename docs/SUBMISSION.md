# Kiroween 2026 submission pack

Deadline: 4 Dec 2026, 2:00 pm Pacific. Facts below were read from this repo on 2026-12-02 (branch `kiroween-release`). Anything I could not see is marked **[USER: ...]**.

## 1. Compliance table

| Rule | Status | Evidence | What you must do |
|---|---|---|---|
| Working app + URL | OK | Final deploy checked in `docs/R5_RELEASE.md` | Open the URL the day you submit. [USER: confirm it loads] |
| Public GitHub repo | [USER: check] | Remote `origin` is `ahmadishamulayadyakmal/alloy-alchemist`. PR #1 is merged into `main` (GitHub shows merged 2026-12-02 02:46 UTC). Later work is on a new branch and PR (see `docs/R7_RELEASE.md`). | Merge the new PR. Make sure the repo is public. |
| Detectable open-source license | OK | `LICENSE` (MIT, 2026, Ahmad Ishamul Ayady Akmal) | After merging, check GitHub shows "MIT" in the repo sidebar. |
| `/.kiro` at repo root, not in `.gitignore` | OK | `.kiro/` has `steering/` (5 files, incl. `testing.md` and `mcp.md`), `specs/` (5), `hooks/` (2), `agents/` (1). `.gitignore` has no `.kiro` line. | `.kiro/settings/mcp.json` could not be written by the tooling used here (write denied); [USER: create it from `docs/R7_RELEASE.md` and commit it]. |
| Demo video, under 3 min, public YouTube | Not done | Script: `docs/VIDEO_SCRIPT.md` (2:40) | Record, upload as **Public**, paste the link. [USER: video URL] |
| Text description | Draft ready | Section 2 below | Paste into Devpost. |
| Category: Frankenstein | Draft ready | Section 2, "Frankenstein pitch" | Pick the category. |
| Bonus categories | See section 4 | - | Choose on Devpost. |
| "How Kiro was used" write-up | Draft ready | Section 3 | Fill every `[USER: ...]`. |
| New project, built 30 Oct to 4 Dec 2026 | OK | First commit `6ee0855` is dated 2026-11-25. Last commit before this pack is 2026-11-30. | None. |
| Disclose pre-existing code and libraries | Draft ready | Section 2, "Disclosure" | Check it matches the final `package.json`. |
| English | OK | UI and docs are English | None. |
| Bonus: blog post | Draft ready | `docs/BLOG_DRAFT.md` | Publish on your own blog or dev.to. Add the link. [USER: blog URL] |
| Bonus: social post | Draft ready | `docs/SOCIAL_POST.md` (starts with `#KiroweenHackathon26`) | Post it. Add the link. [USER: post URL] |
| Bonus: Best Student Project | [USER] | - | Tick it only if you are a student. Add any proof Devpost asks for. |
| Bonus: Best Kiro Crew App | Skip | The app was not built as a Crew app. | None. |

Also check before you submit:
- `npm test` and `npm run build` pass on the final commit: 101 of 101 tests (67 engine unit, 23 property, 6 MCP handler, 1 MCP stdio, 3 share-link, 1 smoke), 2026-12-02 (`docs/R7_RELEASE.md`).
- Round 4 notes: `docs/R4_PBT_DONE.md`, `docs/R4_UI_DONE.md`. The agent file was never loaded in Kiro, so do not claim it ran.

## 2. Paste-ready Devpost fields

**Project name**
Alloy Alchemist

**Tagline** (one line)
Mix a steel recipe with sliders and see its microstructure, hardness and heat treatment.

**Description**

*What it is.* Alloy Alchemist is a web app that teaches physical metallurgy. You set the amount of carbon, manganese, silicon, chromium, nickel, molybdenum, vanadium and copper with sliders, or click a preset (1045, 4140, 4340, 316L, D2, 1018, 1020, 1095, 4130, 8620, 52100, 304). The app then shows:

- the predicted microstructure, as a schematic picture of grains, with a **Quench** replay (schematic, not a cooling curve);
- an estimated hardness, as a band in HRC (never one exact number);
- a suggested heat treatment (austenitizing guide, quench, temper), or "not hardenable" for stainless grades;
- a simplified Fe-C phase diagram with a live point for your composition and a temperature slider;
- a compare mode (pin steel A, change to B, six rows each with a one-line reason), three design briefs (Met or Not yet, no score), and a one-page print report;
- for austenitic stainless (304, 316L) the IIW carbon equivalent is shown as "not applicable" with a reason, because it is not meaningful there;
- a share link (composition, temperature and the pinned steel in the URL) and a captioned demo mode (`/?demo=play`);
- tutor notes: plain-language text built from your numbers by templates. It is not an LLM and calls no API.

*Problem.* Materials-science students meet phase diagrams and heat treatment as static figures and tables. It is hard to feel how one extra percent of carbon changes what happens in a furnace.

*Who it is for.* Engineering and materials-science students, and curious people who want to know what happens inside a heat-treatment furnace.

*Impact.* The student sees the cause and the effect at once. Move the carbon slider and the martensite start temperature, the hardness band and the picture move together. Each number is tied to one named equation, so the student can also check it by hand. For example, D2 gives Ms = 539 - 423(1.5) - 30.4(0.4) - 12.1(12) - 7.5(1) = -260 C. The app shows that raw value and says retained austenite is likely.

*Honesty.* All results are educational estimates. The Fe-C diagram and the microstructure picture are labelled "simplified" and "schematic". The footer says the app is not a substitute for datasheets, standards or lab tests.

**Frankenstein pitch**
Alloy Alchemist stitches three parts that were never meant to share a body: (1) 1960s empirical steel equations (IIW carbon equivalent, Andrews 1965 Ms and Ac3), fitted by hand to lab data; (2) an alchemist's vocabulary, where compositions are "ingredients" and the quick goals are "Transmute" recipes; (3) a modern React interface with animated numbers and a live Voronoi microstructure. The stitches are shown on the page: a stitched lab bench draws the three sources and sews them to five live results (CE, Ms, Ac3, hardness band, Fe-C region), and in the code each number comes from one function in `src/lib/metallurgy.ts`.

**Disclosure of pre-existing code and libraries**
- No code was reused from an earlier project. The repo's first commit is 2026-11-25. [USER: confirm this is true for you]
- Libraries (all from npm, versions in `package.json`): React 19 and React DOM (MIT), Vite (MIT), TypeScript, Vitest, oxlint (dev tools), `motion` (MIT, only `motion/mini`, for the marker glide and slider slides), `@number-flow/react` (MIT, rolling digits), `d3-delaunay` (ISC, the Voronoi grains). `fast-check` (MIT, dev only, property-based tests; it is in `package.json` on 2026-12-02).
- The formulas are published empirical models, not invented here: Carbon Equivalent (IIW), Martensite start and Ac3 (Andrews, 1965), the hardness-vs-carbon curve (HRC about 20 + 60 sqrt(C), capped near 65), and simplified Fe-C lines (A3 about 912 - 240C, Acm about 727 + 313(C - 0.77), eutectoid 727 C at 0.77 wt% C). They are listed in `.kiro/steering/metallurgy-accuracy.md` and `README.md`.
- Fonts and images: [USER: list any web font or image you added. I saw none in the audit notes.]

**Built with**
React 19, TypeScript (strict), Vite, plain CSS, motion, @number-flow/react, d3-delaunay, Vitest, oxlint, Vercel, GitHub Actions, Kiro.

## 3. How Kiro was used

Write this as your own voice. Every example below is in the repo today.

**Which Kiro apps (IDE, CLI, Web, Crew).** [USER: say which you used and for what. I can see that the hooks use the `PostFileSave` trigger, which works in the Kiro IDE and in Kiro CLI V3 (per `docs/R2_KIRO_DONE.md`). I cannot see which app wrote which commit. The project was not built as a Kiro Crew app, but the later rounds were run by Kiro Crew workers: [USER: say if you want to mention it]. Do not claim a difference between the apps that you did not feel yourself.]

**Steering.** Four files in `.kiro/steering/`: `testing.md` (the property-test rule), `product.md` (audience, tone, visual direction, scope), `tech.md` (stack, "all math lives in `src/lib/metallurgy.ts`", every formula has a hand-checked test), and `metallurgy-accuracy.md` (the only approved models, and "every displayed number must be reproducible from the engine + its unit tests"). Real example: an audit of the first build (`docs/AUDIT.md`, finding B1) checked the engine against that rule. For D2 the formula gives Ms = -260 C, but the first build clamped it to -100 C and the tutor text said martensite starts forming at -100 C. That number could not be reproduced, so it broke the steering rule. The fix (`docs/R2_ENGINE_DONE.md`) returns the raw value and adds `clampForDrawing` for the diagram only. The same audit found fixed phase percentages with no named model behind them (B4). The product steering forbids those too, so the phases are now words ("mostly", "some") except the lever-rule ferrite/pearlite split below 0.77 wt% C.

**Spec-driven development vs vibe coding.** Five specs in Kiro's native layout (`.kiro/specs/<name>/requirements.md`, `design.md`, `tasks.md`): `calculation-engine`, `composition-mixer`, `fe-c-diagram`, `microstructure-viewer`, `tutor-notes`. Task boxes are ticked only for finished work, and the "LLM chat" stretch task in `tutor-notes` is still open. Honest note: the specs were reorganised into the native layout on 2026-11-30, after the first build (`docs/R2_KIRO_DONE.md`). [USER: say which parts you built from the specs first and which you built by chatting freely. I cannot tell from the repo.] The git history shows the engine fix and the UI work as separate commits after an audit, which is a useful example of when the strict rules mattered more than speed.

**Agent hooks.** Two hooks in `.kiro/hooks/`, both on `PostFileSave` for `src/lib/metallurgy.ts`:
- `test-on-engine-save.json` runs `npm test`.
- `formula-needs-test.json` asks the agent to check that any changed formula has a hand-checked test in `src/lib/metallurgy.test.ts`, and to add one if not. It must not add a formula that is not in the steering file.
Limit: they were written from the Kiro hooks docs and checked against the schema. Firing inside the IDE was not verified in the notes. [USER: save the engine file once in Kiro, watch it fire, and say so here. The video script has a slot for this.]

**Custom agents.** One agent exists: `.kiro/agents/metallurgy-reviewer.json`. It is a read-only reviewer. It checks a diff or file against `metallurgy-accuracy.md` and `testing.md`, has only the `read` tool, and denies file writes and shell. [USER: say whether you ran it and what it found. I did not see a run.]

**MCP.** A real MCP server is built in `mcp/` (stdio; tools `analyze_steel`, `list_presets`, `explain_source`; zod-validated to the slider ranges; it imports `src/lib/metallurgy.ts` read-only, no formula copied). `mcp/stdio.test.ts` starts it and calls it over stdio, and a manual JSON-RPC call on 2026-12-02 returned CE `null` with a reason for AISI 304. `.kiro/steering/mcp.md` tells the agent to call `analyze_steel` instead of computing by hand. **Not proven:** that the Kiro IDE loaded the server, the `mcpServers` field in the agent, or the hooks and agent (none of them were run inside Kiro IDE). [USER: add `.kiro/settings/mcp.json` from `docs/R7_RELEASE.md`, open Kiro, check the server connects, and then say so here. Until then do not claim it.]

**Kiro powers.** None in this repo. [USER: same as MCP.]

**Property-based testing.** `.kiro/steering/testing.md` says every formula with an invariant also gets a `fast-check` property in `src/lib/metallurgy.properties.test.ts`, drawn from the mixer slider ranges, and a failing property is never loosened to pass. The file has 23 properties (compare, design-brief and CE-applicability properties were added after the first 15), for example: Ms never rises when C, Mn, Ni, Cr or Mo rises; CE never falls when an element rises; hardness stays `low <= typical <= high` within [0, 70]; phase fractions sum to 1; A3 and Acm meet 727 C at 0.77 wt% C; stainless grades never get a quench. Result on 2026-12-02: all 23 pass, 101 of 101 tests in total. Two real findings. (1) Bug:  property 9 failed with the shrunk counterexample `C = 0.7700000000000001`, because the high-carbon quenched drawing weights summed to 0.95 (1.05 when Ms < 20 C, for example D2). The weights were fixed in `src/lib/metallurgy.ts`; the property was not loosened (`docs/R4_PBT_DONE.md`). (2) Invariant made explicit: after the engine stopped applying CE bands to austenitic stainless, the properties "advice text matches the CE band" failed on the shrunk counterexample `{C: 0, Cr: 16, Ni: 8}`. The engine was changed (CE is "not applicable" there) and these two invariants were restricted to steels where CE applies, with a new property that CE is applicable exactly when the steel is not austenitic stainless. This is a changed invariant, not a loosened bound, and it is recorded here.

## 4. Categories

- Main category: Frankenstein.
- Best Student Project: [USER: only if you are a student].
- Best Kiro Crew App: skip.
- Blog and social bonuses: after you publish, paste the links in the matching Devpost fields.

## 5. State of late changes (checked 2026-12-02)

| Item | State | Check |
|---|---|---|
| fast-check property tests | 23 properties, pass | `npm test` |
| MCP server | built and tested over stdio; not loaded in Kiro IDE | `npm run mcp`, `mcp/stdio.test.ts` |
| New grades 1020, 1095, 4130, 8620, 52100, 304 | ranges re-read 2026-12-02 from AZoM datasheets and theworldmaterial.com tables (no value changed); standards themselves not opened | preset notes, `docs/R7_RELEASE.md` |
| `.kiro/agents` | `metallurgy-reviewer.json` committed, never loaded in Kiro | say so if asked |
| Share link | works: `?C=..&T=..`, Copy link button | video step "Share link" |
| Quench | button in the microstructure viewer, schematic | video step "Quench" |
| Test count in `README.md` | 101 | matches `npm test` |
| Live deploy | see `docs/R5_RELEASE.md` | open it on submit day |

## 6. Known limits (say them if asked)

From `docs/VERIFY.md` and `docs/R7_RELEASE.md`: Ac3 for steels outside its range now shows a dash in the results panel (fixed in R7); D2 is labelled "martensitic stainless" by the Cr >= 10.5 rule although it is a tool steel; Safari, Firefox, real phone and screen reader were not tested; GitHub Actions had not run when the notes were written.

