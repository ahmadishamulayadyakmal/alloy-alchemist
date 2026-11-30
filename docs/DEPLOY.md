# Deploy

- Live URL: https://alloy-alchemist.vercel.app
- Vercel project: ishamul/alloy-alchemist (Vite, output `dist`)
- Branch pushed: `kiroween-release` (https://github.com/ahmadishamulayadyakmal/alloy-alchemist/pull/new/kiroween-release)

## Commits
- 8467415 Engine fixes
- 9f43e0d UI and animation
- 88ec0b8 Kiro hooks and specs, README, CI, vercel.json
- 9ef2709 Docs
- 473aa03 README live URL and screenshot, .gitignore (.vercel, .env*)

## Checks
- `npm test`: 49/49 pass. `npm run build`: pass.
- Live page: HTTP 200, no console errors (headless Chromium, 1280px). Screenshot: `docs/screenshot.png`.

## Failed or skipped
- Push to `main` was blocked by a safety policy. Pushed `kiroween-release` instead. Open a PR and merge to put it on `main`.
- The production deploy was made from the `kiroween-release` branch, not from `main`.
- Final README commit was deployed once more. This file was written after that deploy and is not yet committed.
- Not tested: Safari, Firefox, phone, screen reader, GitHub CI run.
