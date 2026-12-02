# Animation library research (Alloy Alchemist)

Research only. No source or `package.json` change was made. Data was read live on 2026-11-30 from the npm registry, the npm downloads API, the GitHub REST API (repo and `/advisories?affects=` endpoints) and bundlephobia. "unverified" means it could not be read.

Project baseline: React 19, Vite 8, plain CSS, strict TS, `prefers-reduced-motion` must disable all motion.

## Vetted libraries

| Library | License | Latest release | Weekly downloads | Stars | Advisories (GitHub DB, npm) | React 19 | gzip (full import) / realistic | Tree-shakeable | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| [`motion`](https://www.npmjs.com/package/motion) ([repo](https://github.com/motiondivision/motion)) | MIT | 14.14.0, 2026-11-13 | 36.8M | 35.8k | 0 | yes (peer `^18 \|\| ^19`) | 64.3 KB full / mini `useAnimate` 3.3 KB, `m`+`domAnimation` about 29 KB ([docs](https://motion.dev/docs/react-reduce-bundle-size)) | yes (`sideEffects:false`) | **Use, mini API only** |
| [`@number-flow/react`](https://www.npmjs.com/package/@number-flow/react) ([repo](https://github.com/barvian/number-flow)) | MIT | 0.6.2, 2026-07-18 | 3.08M | 7.8k | 0 | yes (peer `^18 \|\| ^19`) | 6.3 KB | n/a (small) | **Use** (numbers ease to new value) |
| [`d3-delaunay`](https://www.npmjs.com/package/d3-delaunay) ([repo](https://github.com/d3/d3-delaunay)) | ISC | 6.0.6, 2026-11-03 | 45.6M | 668 | 0 | n/a (no React) | 7.0 KB | yes | **Use** (Voronoi grains, computed once) |
| [`@react-spring/web`](https://www.npmjs.com/package/@react-spring/web) ([repo](https://github.com/pmndrs/react-spring)) | MIT | 10.1.2, 2026-06-24 | 6.16M | 29.4k | 0 | yes (peer includes 19) | 20.3 KB | partly | Good, but redundant with `motion`; skip |
| [`@formkit/auto-animate`](https://www.npmjs.com/package/@formkit/auto-animate) ([repo](https://github.com/formkit/auto-animate)) | MIT | 0.11.0, 2026-11-23 | 2.44M | 14.0k | 0 | framework-agnostic | 4.1 KB | n/a | Optional. Only animates list add/remove; the app has few such lists |
| [`countup.js`](https://www.npmjs.com/package/countup.js) ([repo](https://github.com/inorganik/countUp.js)) | MIT | 2.10.1, 2026-07-02 | 0.96M | 8.1k | 0 | vanilla | 2.2 KB | n/a | Works, but counts up from 0 and needs manual ref wiring. NumberFlow fits sliders better |
| [`lenis`](https://www.npmjs.com/package/lenis) ([repo](https://github.com/darkroomengineering/lenis)) | MIT | 1.3.29, 2026-11-26 | 2.42M | 17.6k | 0 | yes (peer `react>=17`) | 6.1 KB | yes | Reject: hijacks native scroll, hurts accessibility, not a teaching need |
| [`@tsparticles/slim`](https://www.npmjs.com/package/@tsparticles/slim) ([repo](https://github.com/tsparticles/tsparticles)) | MIT | 4.6.0, 2026-11-13 | 0.37M | 9.1k | 0 | vanilla | 25.5 KB (28 deps) | partly | Reject: generic particle effects are the "decorative" look this app avoids |
| [`gsap`](https://www.npmjs.com/package/gsap) | Custom "no charge" license ([terms](https://gsap.com/standard-license)), not OSI | 3.15.1 | 7.95M | 31.5k | 1 high (GHSA-6g8v-hpgw-h2v7, range `< 3.6.0`, so not the current version) | vanilla | 27.4 KB | partly | Reject: non-OSI license, owner-controlled terms |
| [`lottie-web`](https://www.npmjs.com/package/lottie-web) ([repo](https://github.com/airbnb/lottie-web)) | MIT | 5.13.0, 2025-05-21 | 9.61M | 32.7k | 0 | vanilla | 76.8 KB | no | Reject: heavy, last release over 6 months old, needs designer assets |
| [`zdog`](https://www.npmjs.com/package/zdog) ([repo](https://github.com/metafizzy/zdog)) | MIT (npm field); GitHub detects none | 1.1.3, 2022-01-22 | 0.32M | 10.7k | 0 | vanilla | 7.1 KB | no | Reject: no release since 2022, pseudo-3D has no teaching value here |
| [`roughjs`](https://www.npmjs.com/package/roughjs) ([repo](https://github.com/rough-stuff/rough)) | MIT | 4.6.6, 2023-11-20 | 26.7M | 21.5k | 0 | vanilla | 8.9 KB | no | Reject: hand-drawn look conflicts with "schematic, precise" diagrams; stale |

Maintainers (npm): motion = `popmotion`, `motionone`; number-flow = `maxbarvian`; d3-delaunay = `mbostock`, `mourner`, `recifs`; react-spring = `tdfka_rick`; lenis = `clementroche`.

Notes on the numbers:
- Bundlephobia's 64.3 KB for `motion` counts every export. Motion's own docs say bundlers ship far less; the sizes above come from that page, not from a build here. Measure with `vite build` after install.
- The GitHub advisories endpoint returned no entry for any shortlisted package except GSAP's old one. The per-repo `security-advisories` endpoint gave an ambiguous result, so it was not used.
- Whether `@number-flow/react` honours `prefers-reduced-motion` itself is unverified here. Gate it with a media query check in the app anyway.

## Recommendation (3 libraries, about 17 KB gzip added)

| Library | Added gzip | Where it goes |
|---|---|---|
| `motion` (import `motion/mini` / `useAnimate` mini only) | about 3.3 KB | Glide for Fe-C diagram markers (composition and temperature point moves), hardness band bar width, microstructure phase-fraction bars. Section reveal on first scroll via one `whileInView`-style call or the mini `animate` plus `IntersectionObserver`, played once. |
| `@number-flow/react` | about 6.3 KB | Every live number that changes with the sliders: CE, Ms, Ac3, austenitizing temperature, HRC band ends. Format with fixed decimals so digits do not jitter. |
| `d3-delaunay` | about 7 KB | Schematic microstructure viewer: seeded Voronoi cells as grains. Grain count and size follow the engine's phase fractions. Seed the random points so the picture is stable. Redraw only when composition changes. |

Total about 16.6 KB, well under the 40 KB budget. Upgrade path if layout or drag animation is later needed: `m` + `domAnimation` adds about 29 KB, which would still fit.

Not needed: CSS handles hover lift and chip transitions. A cauldron bubble effect, if wanted, is a few CSS keyframes in `src/index.css`, tied to a real value (for example bubble rate rising with temperature), with no particle library.

## Anti-slop rules

1. Motion must carry meaning. Each animation shows a change in a real value (a marker moved, a number changed, a phase fraction shifted). If removing it loses no information, remove it.
2. Honour `prefers-reduced-motion`: under it, jump to the final value, no reveals, no bubbles, no grain re-seeding animation. Test it. This is already a product rule.
3. No decorative confetti, sparks, floating blobs, gradient orbs or looping backgrounds. No game feedback (scores, level-ups).
4. Animate once per event. Reveals play once on first scroll. Slider drags update numbers and markers directly; do not queue animations behind each other.
5. Short and calm: 150 to 400 ms for state changes, ease-out or a lightly damped spring. No bounce on data values; overshoot on a marker can imply a wrong temperature.
6. Only animate `transform` and `opacity` where possible. Use SVG attribute changes for markers; avoid per-frame React state for the whole page.
7. Numbers stay faithful: the animated value ends exactly on the engine output. Screen readers get the final value, not the tween (use `aria-live="polite"` with debounce or a visually hidden static copy).
8. Schematic visuals stay labelled "schematic" and "simplified"; animation must not make them look measured.
9. Grain pictures are seeded and deterministic, so the same composition always gives the same image.

Skipped or not checked: real built bundle sizes (no install allowed), React 19 runtime behaviour of each lib, and `@number-flow/react` reduced-motion handling. Risk: `motion` 14.x import paths (`motion/mini`) should be confirmed against its docs at install time.
