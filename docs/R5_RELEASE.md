# R5 release: verify, commit, PR, deploy

Date: 2026-12-02. Branch: `kiroween-release`.

- PR: https://github.com/ahmadishamulayadyakmal/alloy-alchemist/pull/1 (open, not merged)
- Live URL: https://alloy-alchemist.vercel.app (deployment `alloy-alchemist-eciv6txy4-ishamul.vercel.app`)
- Commits pushed: `360d74d` (property tests, agent, phase-weight fix), `2c2f547` (UI: bench, quench, share, demo, tour, phase words), `a21dd30` (docs). `1bcde2b` adds this file and the refreshed screenshots.

## Check results (run 2026-12-02)

| Check | Result |
|---|---|
| `npm ci` | ok |
| `npm test` | 64/64 (48 unit, 15 property, 1 smoke) |
| `npm run build` | ok, JS 99.4 kB gzip |
| `npx tsc -b` | ok |
| `npm run lint` | 0 errors, 2 warnings (setState in effect in `App.tsx`, harmless) |
| `npm audit` | 0 vulnerabilities |
| Chrome 158 desktop 1280 | no console errors or warnings |
| 360 px + reduced motion | no horizontal overflow (360 vs 360), no console errors |
| Tour by keyboard | opens on first visit, Enter steps through, Esc closes |
| Quench (1045) | click starts it, URL ends at `T=500`, caption says "Schematic: not a real cooling curve" |
| Share link | `?C=0.45&Mn=0.75&Si=0.25&T=900` reopens with those sliders, no tour; Copy button put the same URL on the clipboard |
| Demo `?demo=play&speed=20` | runs to the end, no console errors |
| Live site | HTTP 200, no console errors, `og:*` and `twitter:card` tags present, `/og.png` is 200 `image/png` 81 kB |
| Secrets | none found; `.env*` and `.vercel` are in `.gitignore`; `.kiro` is committed (20 files) and not ignored |

## Defects fixed in this round

1. The microstructure legend and its `aria-label` printed `round(fraction * 100)%` for every phase. For non-lever-rule phases (for example D2: "Martensite 75%", "Ferrite 25%") those are drawing weights, not a named model, so they broke the "no invented number" rule. They now show the engine word ("mostly", "some") unless `exact` is true.
2. The hidden live summary (screen reader) said "Ac3 666 C" and "Hardness 60 to 70" for D2 although the page says Ac3 is outside the teaching range. It now says so, and says "Not hardenable by heat treatment" for non-hardenable steels.
3. Docs: stale test counts, "[CHECK]" markers, "no share code", "Round 4 did not exist", "Stitched from row" (now the bench), and the README feature list were updated to what exists. `[USER: ...]` markers were kept.

## Accuracy rules (D2 and 316L)

- 316L: austenitic stainless, no hardness number, no quench or austenitizing advice, Ac3 marked out of range. Holds.
- D2: Ms -260 C (raw, matches the hand calculation), retained austenite note, Ac3 marked out of range, no austenitizing guide ("use a datasheet"). Holds.
- No new formula was added. Hardness is a band.

## Remaining issues, ranked

1. D2 is labelled "Martensitic stainless steel" (Cr >= 10.5 rule) although it is a tool steel, and its quenched picture is "Martensite mostly + Ferrite some" with no retained austenite phase. Weights are schematic words. Engine owner call.
2. D2 hardness band reads 60-70 HRC: the top is the 65 HRC cap plus 5. Consistent with the steering, but may look high.
3. Hooks and the `metallurgy-reviewer` agent were written from the Kiro docs and never loaded or fired in Kiro. Do not claim they ran.
4. Not tested: Safari, Firefox, a real phone, screen reader, contrast ratios, the demo at real speed (186 s) end to end, social card rendering on X or LinkedIn.
5. GitHub Actions has not run yet. It will run on the PR.
6. The Fe-C A3 line has a 0.2 C step at 0.77 wt% C (steering constant 240). Property 10 allows 0.5 C.
7. Lint warning: setState in effect in the tour start. Harmless.
8. This machine's DNS mapped `vercel.app` to a wrong address for one API call (timeout), while the browser and `curl` loaded the site fine. Not a site issue.

## What you must do

1. Review and merge the PR to `main` (policy blocks direct pushes). Check CI is green.
2. Make sure the GitHub repo is public and the sidebar shows MIT.
3. Optionally redeploy from `main` after merging. The current production build is from this branch.
4. Record the video (script in `docs/VIDEO_SCRIPT.md`), upload to YouTube as Public.
5. Open Kiro, save `src/lib/metallurgy.ts`, watch a hook fire, and say what you saw in the write-up.
6. Fill every `[USER: ...]` in `docs/SUBMISSION.md` and `docs/BLOG_DRAFT.md`. Publish the blog and the `#KiroweenHackathon26` post.
7. Submit on Devpost before 4 Dec 2026, 2:00 pm Pacific.

## Screenshots

`docs/screenshot.png` (live desktop, refreshed). `docs/shots/r5-desktop.png`, `r5-360.png`, `r5-quench.png`, `r5-d2.png`.
