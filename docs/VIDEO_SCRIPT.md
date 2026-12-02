# Demo video script (target 2:40, hard limit 3:00)

Rules: public YouTube, English, no copyrighted music. Use silence, or music you made, or a track licensed for reuse (YouTube Audio Library, with the licence noted in the description). Record at 1080p, browser zoom 110%, one clean window.

Before you record:
- Open the live URL (or `npm run dev`) and a second window with the repo in Kiro.
- Check each step below against the final UI. Steps were checked against the final build on 2026-12-02. Shortcut: open `/?demo=play` to autostart the built-in captioned demo (about 3 minutes, so it is too long to use as the whole video).
- Turn on captions or burn them in: voice-over is yours, English.

| Time | On screen | What you do | Voice-over (say it in your own words) |
|---|---|---|---|
| 0:00-0:10 | Title card, then the app header | Show "Alloy Alchemist" and the Kiroween 2026 / Frankenstein badges | "Alloy Alchemist teaches how steel works inside. You mix a recipe and see what a furnace would do to it." |
| 0:10-0:25 | Whole page, scroll slowly once | Show mixer, results, Fe-C diagram, microstructure, tutor notes, footer | "It is stitched from three things: 1960s metallurgy equations, an alchemist's vocabulary, and a modern interface. The page says which equations." Point at the stitched lab bench (three source parts sewn to five live results) and the "Stitched from" lines. |
| 0:25-0:55 | Click the **1045** preset | Read carbon equivalent 0.575 and the weld band ("preheat"). Drag the carbon slider up and down. Watch the numbers roll and the diagram point glide | "1045 is a common medium-carbon steel. Carbon equivalent is 0.575, so welding needs preheat. When I move carbon, martensite start, hardness and the picture all follow." |
| 0:55-1:03 | Hardness card | Zoom on the hardness band | "Hardness is a band, never one number. This is an estimate." |
| 1:03-1:15 | **Quench** | In the microstructure viewer switch between slow-cooled and quenched, then click **Quench from ... C**. The grains start as austenite and change when the marker passes Ms. Say it is schematic, not a real cooling curve | "Cool it slowly and you get ferrite and pearlite. Quench it and you get mostly martensite." |
| 1:15-1:32 | Click **316L** | Show "austenitic stainless", "not hardenable", no hardness number | "316L has chromium and nickel. The app does not give a hardness or a quench, because heat treatment cannot harden it. It says so instead of guessing." |
| 1:32-1:50 | Click **D2** | Show Ms = -260 C and the retained-austenite note. Show the diagram point on the high-carbon side | "D2 is a tool steel. The formula gives a martensite start of minus 260. I checked it by hand. The app shows the raw value, not a clamped one." |
| 1:50-1:58 | **Share link** | Set a recipe, click **Copy link to this steel**, paste the link in a new tab, show the same recipe loads | "I can share the exact recipe with one link." |
| 1:58-2:30 | Kiro window | Show `.kiro/` tree: steering (4), specs (5), hooks (2), agents (1). Open `metallurgy-accuracy.md`. Save `src/lib/metallurgy.ts` and show a hook fire (test run or agent prompt) [USER: confirm in your IDE first; firing in Kiro was never verified]. Show the terminal with `npm test` passing and its real count | "Kiro kept me honest. A steering file says every number must come from a named model. An audit caught my first build showing minus 100 for D2 when the formula says minus 260, and I fixed it. Hooks run the tests when I save the engine. [Say the real test count, and property tests only if they exist.]" |
| 2:30-2:40 | End card | Show the live URL and the GitHub repo | "Alloy Alchemist. Educational estimates, not datasheets. Link below." |

Timing note: the table adds up to 2:40. Do a dry run with a stopwatch. If you pass 2:55, cut the 0:10-0:25 scroll first.

## YouTube description (paste)

Alloy Alchemist, a Kiroween 2026 hackathon entry (Frankenstein category). Mix a steel composition and see predicted microstructure, a hardness band and a heat-treatment guide. All numbers are educational estimates from published empirical models.

Live app: https://alloy-alchemist.vercel.app
Code (MIT): https://github.com/ahmadishamulayadyakmal/alloy-alchemist
Music: [USER: name the track and licence, or write "none"]


