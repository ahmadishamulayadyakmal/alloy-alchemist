# R2 Kiro, README, CI: done

## What changed

- **Hooks** (new, Kiro `v1` format, trigger `PostFileSave`, matcher on `src/lib/metallurgy.ts`):
  - `.kiro/hooks/test-on-engine-save.json`: command hook, runs `npm test`.
  - `.kiro/hooks/formula-needs-test.json`: agent hook, asks to add or update a hand-checked test when a formula changes.
  - Schema taken from kiro.dev/docs/hooks. Not run inside Kiro IDE here, so firing is unverified.
- **Specs**: the five flat files became `.kiro/specs/<name>/{requirements,design,tasks}.md`. Content is the same. Checkboxes are unchanged (the LLM chat stretch task stays unticked). `ai-tutor` became `tutor-notes`.
- **Steering**: `product.md` now says "tutor notes explaining the why" (rule intent unchanged).
- **README**: rewritten. Frankenstein pitch, 3-step demo (1045, 316L, D2), formulas, honest "How Kiro was used" (steering example: audit B1 clamped Ms, D2 hand calc -260 C vs shown -100 C), hooks, specs, CI note. The D2 Ms figure was calculated by hand from the steering formula.
- **CI and deploy**: `.github/workflows/ci.yml` (`npm ci`, `npm test`, `npm run build`), `vercel.json`.
- **Deleted** (no import found by search of `src`, `public`, `index.html`, root config): `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg`.
- `.gitignore` untouched. No commit made.

## Test count

Last `npm test` read at 16:18: 49 tests, 48 passed, 1 failed. The failure is `src/App.smoke.test.tsx`. It expects the text "Ask the Alchemist", which the current UI no longer renders. That file is outside my scope.

## What you must fill or check

1. README `[LIVE URL]` and `[SCREENSHOT]`.
2. README `[TEST COUNT: ...]` line: run `npm test` after the smoke test is fixed and put in the real number.
3. `src/App.tsx` footer and hero (not mine) claim hooks and tests; the hooks now exist. Re-read that text for accuracy.
4. Check the demo script steps against the final UI (flags and wording may have changed).
5. The README steering example says the finding "led to a fix task". The engine now has `clampForDrawing`, but confirm the UI shows the raw Ms for D2 before you rely on that story.
6. Optional: open the repo in Kiro IDE and confirm both hooks show in the Hooks panel.
7. Optional: `package.json` version is still `0.0.0`.

Not checked: CI run on GitHub, Vercel deploy, hooks firing in Kiro.
