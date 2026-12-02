# R4 UI: stitched bench, quench, demo mode

## Changes
- **Stitched lab bench** (`StitchBench.tsx`): three source parts (1960s equations, alchemy, modern web UI) drawn as an SVG, sewn with dashed seams to five live results (CE, Ms, Ac3, hardness band, Fe-C region). Hover or keyboard focus on a result lights its seam and says which approved model it comes from. Values come from `analyze()` and `phaseAt()`. Narrow layout (<= 560 px) is a separate geometry. Seam animation stops under reduced motion (CSS).
- **Quench** (`MicrostructureViewer.tsx`, `App.tsx`): a button starts at the engine's austenitizing guide (`heatTreatment.austenitizingC`), shows every grain as austenite, drops the Fe-C marker to 500 C (bottom of the map), and recolours the grains once the marker passes the engine's Ms. Labelled "schematic, not a real cooling curve". Disabled with a reason when the engine returns no austenitizing value. Reduced motion: jumps straight to the end state.
- **Furnace glow**: a small bar whose intensity follows the temperature slider (0 at 500 C, 1 at 1500 C). The engine guide value is printed next to it. No random values.
- **Demo mode** (`DemoBar.tsx`, `demoScript.ts`): 186 s narrated run, 1045 -> 316L -> D2, captions built from `analyze()` output, scrolls to each section and quenches the hardenable steels. Pause, Next steel, Stop (Esc).
- **Quick tour** (`Tour.tsx`): 3 steps, non-modal, focus moves to Next, Esc or Skip closes, remembered in localStorage. Not shown for shared links or during the demo.
- **Shareable URL** (`shareState.ts`): composition and temperature live in the query string (`?C=0.45&Mn=0.75&Si=0.25&T=900`). Input is parsed, checked finite and clamped to slider ranges. "Copy link to this steel" button.
- **Polish**: og/twitter meta, theme-color, `public/og.png` (1200x630), loading text in `index.html`, noscript text, print CSS, grain animation fill-mode fixed so transitions work.
- Hero "Stitched from" tag row removed (the bench replaces it).

## Run the demo
- Click "Play the 3-minute demo" in the hero, or open `/?demo=play` to autostart (for recording).
- `?demo=play&speed=20` runs 20x faster (testing only).

## Size
JS gzip 94.95 kB -> 99.36 kB (+4.4 kB). CSS gzip 3.2 -> 4.13 kB. No new dependencies.

## Checks (headless Chromium 1252, built `dist/`)
- `npx tsc -b`, `npm run build`, `npm test` (64/64): pass. Lint: 0 errors, 3 warnings.
- Console errors and warnings: none, on desktop, 360 px with reduced motion, shared link, and the sped-up demo.
- Desktop: tour opens and closes on Esc; hover on a result updates the detail text; quench shows 64 hot grains, then 0 after the drop; URL updates to `?C=0.45&Mn=0.75&Si=0.25&T=500`.
- Share link `?C=1.5&Cr=12&V=1&Mo=1&T=1000&Mn=999&Ni=abc`: carbon 1.5, Mn clamped to 2, bad Ni ignored, no tour.
- Demo at 20x: 14 captions in order, bar closes at the end.
- 360 px, reduced motion: no horizontal overflow (360 vs 360); quench jumps to 500 C with no hot grains left.
- Screenshots: `docs/shots/r4-bench.png`, `r4-quench-hot.png`, `r4-quench-done.png`, plus `r4-360-bench.png`, `r4-360-full.png`, `r4-desktop-tour.png`.

## Not tested
- Safari, Firefox, a real phone, screen readers, contrast measurements.
- The animations were not recorded in motion; only end states and timings were checked.
- Demo at real speed (186 s) was not run end to end.
- `og.png` is not yet served from production, so social previews are unchecked.
- Reduced motion for the quench was checked by state only, not visually.

## Engine outputs the demo shows (not mine to change)
- D2 is labelled "Martensitic stainless steel", with Ms -260 C and a 60-70 HRC band (top above the 65 HRC cap in the steering). Worth a look by the engine owner.
- The tour effect triggers a lint warning (setState in effect); harmless.
