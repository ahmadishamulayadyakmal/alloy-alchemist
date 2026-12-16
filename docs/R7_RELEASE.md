# R7 release: verify, fix, document, deploy

Date: 2026-12-02. Verifier and integrator notes.

## Links
- PR: https://github.com/ahmadishamulayadyakmal/alloy-alchemist/pull/2 (branch `r7-release`, base `main`). Not merged.
- Live: https://alloy-alchemist.vercel.app (deployment `alloy-alchemist-rj5xiyzt6-ishamul.vercel.app`, HTTP 200).
- **PR #1 was already merged** (merge commit `4732397`, 2026-12-02 02:46 UTC), so it could not be updated. The new work is on a new branch and PR #2. `kiroween-release` was not touched.

## Commits on `r7-release`
| Hash | What |
|---|---|
| `49642d6` | Compare mode, design briefs, print report, six sourced grades, CE "not applicable" for austenitic stainless (engine, UI, tests) |
| `6335665` | Stdio MCP server in `mcp/` plus `.kiro/steering/mcp.md`, agent `mcpServers` field, dev dependencies |
| `b108750` | Docs and screenshots (README, SUBMISSION, VIDEO_SCRIPT, BLOG_DRAFT, R6 notes, new shots) |
| (this file) | `docs/R7_RELEASE.md` |

## 1. Fixes
**(a) Presets, re-checked 2026-12-02 by fetching pages.** No composition value changed. Each preset note now names its source.
| Grade | Preset | Source read | Match |
|---|---|---|---|
| 1020 | C 0.20, Mn 0.45 | AZoM article 9145 (C 0.18-0.23, Mn 0.30-0.60) | inside range |
| 1095 | C 0.97, Mn 0.40 | AZoM article 6561 (C 0.90-1.03, Mn 0.30-0.50) | inside range |
| 4130 | C 0.30, Mn 0.50, Si 0.25, Cr 0.95, Mo 0.20 | AZoM article 6742 (C 0.28-0.33, Mn 0.40-0.60, Si 0.15-0.30, Cr 0.80-1.10, Mo 0.15-0.25) | inside range |
| 8620 | C 0.20, Mn 0.80, Si 0.25, Cr 0.50, Ni 0.55, Mo 0.20 | AZoM article 6754 (C 0.18-0.23, Mn 0.70-0.90, Si 0.15-0.35, Cr 0.40-0.60, Ni 0.40-0.70, Mo 0.15-0.25); Wikipedia SAE grades table gives nominal 86xx Ni 0.55, Cr 0.50, Mo 0.20 | inside range |
| 52100 | C 0.99, Mn 0.35, Si 0.25, Cr 1.48 | Two sources disagree: AZoM 6704 (C 0.98-1.10, Cr 1.30-1.60) and theworldmaterial.com (ASTM A295 table: C 0.93-1.05, Cr 1.35-1.60) | inside both |
| 304 | C 0.08, Cr 19, Ni 9.5 | theworldmaterial.com table of ASTM A276 (C max 0.08, Cr 18.0-20.0, Ni 8.0-11.0); A240 is C max 0.07, Cr 17.5-19.5, Ni 8.0-10.5 | inside A276 and A240 (C 0.08 is at the A276 limit, above the A240 limit of 0.07) |

Limit: these are secondary datasheet sites. The standards (ASTM A29, A276, A295) were not opened. None was removed.

**(b) CE for 304.** New `ceApplicable(comp)` and `Analysis.ceApplicable` in `src/lib/metallurgy.ts` (false for austenitic stainless, Cr >= 16 and Ni >= 8). No new formula. When false: results panel shows "n/a" with the reason, the heat-treatment weldability text, tutor note, compare rows, design brief and print report say "not applicable", and MCP `analyze_steel` returns `carbon_equivalent.value = null` and `weldability.band = null` with a note. 316L is covered too. Ac3 now shows a dash when outside its range (it showed 499 C for 304).
- Unit tests (hand-checked): 304 CE = 0.08 + 19/5 + 9.5/15 = 4.51 as a raw number but flagged not applicable; 1045 and D2 keep their CE band; compare 1045 vs 304 does not rank weldability. MCP handler test for 304 null CE.
- Properties (`metallurgy.properties.test.ts`): CE applicable exactly when not austenitic stainless; compare never ranks weldability when CE does not apply.
- Property finding, recorded as the steering rule asks: once the engine said "not applicable", two older invariants failed on the shrunk counterexample `{C: 0, Cr: 16, Ni: 8}` ("advice text matches the CE band" and "brief weld condition met iff CE band is good"). Both were narrowed to steels where CE applies. This is a changed invariant, not a loosened bound.

**(c) `.kiro/settings/mcp.json`: NOT created.** The write was denied by a Kiro Crew permission rule on `.kiro/settings/`. I did not try another route. Path: `d:\Github\alloy-alchemist\.kiro\settings\mcp.json`. Format checked against [kiro.dev MCP configuration](https://kiro.dev/docs/mcp/configuration/) (workspace file `.kiro/settings/mcp.json`; keys `command`, `args`, `disabled`, `autoApprove`). Content to save:
```json
{
  "mcpServers": {
    "alloy-alchemist": {
      "command": "node",
      "args": ["mcp/server.ts"],
      "disabled": false,
      "autoApprove": ["analyze_steel", "list_presets", "explain_source"]
    }
  }
}
```
Needs Node 22.18 or newer on the machine that runs Kiro.

## 2. Check results (all on `r7-release` source)
| Check | Result |
|---|---|
| `npm ci` | ok, 0 vulnerabilities |
| `npm test` | 101/101 (67 engine unit, 23 property, 6 MCP handler, 1 MCP stdio, 3 share-link, 1 smoke), 6 files |
| `npx tsc -b` | exit 0 (`mcp/` is not in a tsconfig, so tsc does not check it) |
| `npm run lint` | 0 errors, 2 warnings (same as before) |
| `npm run build` | ok, JS 328.75 kB (104.32 kB gzip), CSS 4.79 kB gzip |
| `npm audit` | 0 vulnerabilities |
| GitHub CI (`gh pr checks 2`) | `test-and-build` pass (15 s); Vercel preview checks pass |
| MCP over stdio, by hand | `initialize`, `tools/list`, `tools/call analyze_steel` for 304 returned CE null with reason |
| Live URL | HTTP 200; 304 shows "not applicable"; compare, brief and print button present; `?demo=play` bar shows; 0 console errors or warnings |

Browser run (Playwright with real Chrome, against the built `dist/` on port 5290; script was in a temp folder, not committed):
- All six new presets can be clicked. 304: CE "n/a" with reason, no "Poor weldability", no 4.51.
- Compare: pin 1045, pick 4130 (six rows present) and 304 (weldability "Not applicable"). Share-both link copied (`...&aC=0.45&aMn=0.75...`) and reloaded with both steels.
- Design briefs: answer loaded, both rows Met; brief 2 Met by 304; brief 1 with 304 shows "Not yet" and "CE is not applicable".
- Print: print media shows only the report, mixer hidden, PDF is 1 page (`docs/shots/r7-report.pdf`). 304 report says not applicable, has no 4.51, and carries the schematic, simplified and educational-estimate wording.
- Accuracy labels: hardness shown as a band (for 1045: 55-65 HRC), footer disclaimer, "simplified" and "schematic" labels present. No new formula.
- Demo `?demo=play&speed=8` ran with no page errors. 360 px wide with reduced motion: no horizontal overflow (also after 304 and in compare), no infinite running animations. Console: 0 errors, 0 warnings across all runs.
- One scripted check was a false alarm: the CE number is drawn inside NumberFlow's shadow DOM, so text search cannot read it. Screenshots show it (CE 0.57 for 1045).

## 3. Remaining issues, ranked
1. **Kiro IDE never loaded the hooks, agent or MCP server.** Do not claim it until you see it (user steps below).
2. **`.kiro/settings/mcp.json` missing** (denied here). Without it Kiro does not know about the server.
3. **Video, blog, social post and Devpost fields are not done** and still carry `[USER: ...]` markers.
4. **Preset ranges come from secondary sites**, not the standards. 52100 sources disagree on the carbon range (preset is inside both).
5. CE of 1045 is 0.575 by hand but displays 0.57 (floating point rounding of `toFixed(2)`). Docs say so.
6. D2 is labelled "martensitic stainless" by the Cr >= 10.5 rule although it is a tool steel (engine rule from the steering file, left unchanged).
7. Not tested: Safari, Firefox, a real phone, screen readers, contrast ratios, a real print dialog (only Chrome PDF output).
8. 2 lint warnings (React effect rule on the tour effect).
9. The compare "main driver" swaps one element at a time and ignores interactions.

## 4. Steps only you can do
1. Review and merge https://github.com/ahmadishamulayadyakmal/alloy-alchemist/pull/2 (not merged by me).
2. Save the JSON above to `.kiro/settings/mcp.json`, open the repo in Kiro, check the server connects, call `analyze_steel`, then commit the file. Save `src/lib/metallurgy.ts` once and watch a hook fire. Then update the "not proven" lines in `docs/SUBMISSION.md`.
3. Record the video (script `docs/VIDEO_SCRIPT.md`, 2:40, now includes compare, brief and print), upload as Public on YouTube.
4. Fill every `[USER: ...]` in `docs/SUBMISSION.md` and `docs/BLOG_DRAFT.md`; post `docs/SOCIAL_POST.md` (starts with `#KiroweenHackathon26`).
5. Check the repo is public and GitHub shows MIT; submit on Devpost before 4 Dec 2026, 2:00 pm Pacific.
