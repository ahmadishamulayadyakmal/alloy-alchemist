# R2 UI: animation and Frankenstein polish

## Libraries added (all re-checked with `npm view` and `npm audit`: 0 vulnerabilities)
| Package | Version | License |
|---|---|---|
| `motion` (only `motion/mini`) | 14.14.0 | MIT |
| `@number-flow/react` | 0.6.2 | MIT |
| `d3-delaunay` (+ `@types/d3-delaunay`, dev) | 6.0.6 | ISC |

Added size, measured with `vite build`: JS gzip 77.6 kB (audit) to 94.95 kB = **about +17.3 kB gzip**. CSS gzip 3.2 kB.

## Changes
- `AnimatedNumber.tsx`: NumberFlow rolls digits from the on-screen value (no snap-back). `usePrefersReducedMotion()` reads the media query in JS; under it the value jumps.
- `PhaseDiagram.tsx`: the three marker groups glide with a critically damped spring (`motion/mini animate`, no overshoot). Reduced motion: jump. Added a "Stitched from" seam tag, `aria-valuetext` on the slider, aria-hidden step badge.
- `CompositionMixer.tsx`: quick-goal buttons now slide all sliders from the current values to the target preset over 700 ms (rAF; reduced motion: instant). Moving a slider or clicking a preset cancels the slide. False "drag into the cauldron" copy replaced. `aria-valuetext` and `aria-pressed` added. `onRecipe` prop removed (the mixer does it).
- `MicrostructureViewer.tsx`: grains are a seeded Voronoi (d3-delaunay, 64 grains, 2 Lloyd steps). Grain share per phase follows the engine fractions. Same composition gives the same picture. Grains fade in once per redraw. Old random ellipses removed.
- `App.tsx`: plain-language hero copy, "Stitched from" seam row (IIW CE, Andrews 1965 Ms and Ac3, hardness-vs-carbon curve, simplified Fe–C lines), one debounced `role="status" aria-live="polite"` summary, footer now says "specs and steering" (hooks claim removed), unused recipe handler removed.
- `index.css`: seam tags, `.sr-only`, grain fade, dashed seam above each stat note, 480 px rules, `minmax(0,1fr)` layout. Marker CSS transition removed (JS spring replaces it). Reveal-on-scroll and bar glides were already CSS and stay disabled under reduced motion.

## Checks
- `npx tsc -b`: pass. `npm run build`: pass. `npm run lint`: 0 errors, 1 warning (hook exported from a component file).
- `npm test`: 48/48 engine tests pass. **1 failure in `src/App.smoke.test.tsx`**: it expects the text "Ask the Alchemist", but another worker renamed the panel to "Tutor notes" in `TutorPanel.tsx`. Not my file; the test string needs updating.
- Browser: headless Edge screenshots of the built page at 1280 px (`docs/shots/w1280.png`) and 360 px (`docs/shots/w360.png`).

## Not tested
- Animations in motion (screenshots are static): number roll, marker spring, recipe slide.
- `prefers-reduced-motion` was not toggled in a browser. The JS path is `matchMedia`; CSS was not re-checked.
- 360 px: headless Edge does not go below about 500 px wide, so the 360 px image is cropped, not a true narrow layout. Real 360 px overflow is unverified.
- Not added: "stitched from" tags inside each result stat card (`ResultsPanel.tsx` is not mine). Its notes already say "Andrews (1965)". Hardness bar glide still relies on the existing CSS width transition.
- Screen reader behavior and contrast not measured.
