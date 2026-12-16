# Building a steel tutor with Kiro, and what an audit caught

*Draft. Edit it into your own voice. Fill every [USER: ...] before you publish.*

I wrote this post as part of the Kiroween 2026 hackathon. My entry is Alloy Alchemist, in the Frankenstein category: https://alloy-alchemist.vercel.app (code: https://github.com/ahmadishamulayadyakmal/alloy-alchemist, MIT).

## The idea

Steel is mostly iron plus a little carbon and a few other elements. Small changes in that recipe decide whether a part is soft, hard or brittle after heat treatment. Textbooks show this with phase diagrams and tables. I wanted sliders.

Alloy Alchemist lets you set carbon, manganese, silicon, chromium, nickel, molybdenum, vanadium and copper. It then shows a predicted microstructure, a hardness band, and a heat-treatment guide. It also has a simplified Fe-C diagram and short tutor notes.

The Frankenstein part is that three things that do not belong together share one body: equations from 1965, an alchemist's vocabulary ("Transmute"), and a React interface with animated numbers. I kept the stitches visible. The page has a stitched lab bench that sews the three sources to five live results, and "Stitched from" lines that name them.

## The rule I did not want to break

A teaching tool that states a wrong number with confidence is worse than no tool. So the first thing I wrote in Kiro was a steering file, `.kiro/steering/metallurgy-accuracy.md`. It lists the only models the app may use: the IIW carbon equivalent, the Andrews (1965) formulas for martensite start (Ms) and Ac3, a hardness-versus-carbon curve, and simplified Fe-C lines. It also says every number on screen must be reproducible from the engine and its tests.

All the math lives in one file, `src/lib/metallurgy.ts`. The components only show results.

## What the audit caught

After the first build I ran an audit against my own steering file. One finding was plain. For D2 tool steel the Ms formula gives -260 C. My first build clamped it to -100 C, and the tutor text said martensite starts forming at -100 C. That number came from no formula. It broke my own rule.

The fix was small. The engine now returns the raw value. A separate `clampForDrawing` function limits it only when the diagram needs a position. The app also tells you that a negative Ms means retained austenite is likely.

The same audit found fixed phase percentages that no model supports. I replaced them with words like "mostly" and "some", except for the ferrite and pearlite split below 0.77 wt% C, where the lever rule gives a real number.

## Specs, hooks, tests

- **Specs.** Five specs, each with `requirements.md`, `design.md` and `tasks.md`. [USER: say how much you really built from them, and what you built by chatting.]
- **Hooks.** Two hooks fire when I save the engine file. One runs `npm test`. The other asks the agent to check that a changed formula has a hand-checked test. [USER: say if you saw them fire.]
- **Tests.** Every formula has a unit test with a value I checked by hand. I also wrote 23 fast-check properties (for example, Ms never rises when carbon rises). One failed: at C = 0.7700000000000001 the quenched phase weights summed to 0.95 (and 1.05 for D2). I fixed the weights, not the property. Later, a second finding: the engine put AISI 304 stainless at a carbon equivalent of 4.51 and "poor weldability", because it applied a carbon-steel number to a steel it was not made for. Two properties failed on `{C: 0, Cr: 16, Ni: 8}` once the engine said "not applicable". I changed the engine, and I narrowed those two invariants to steels where the carbon equivalent applies. I wrote that down instead of hiding it. All 101 tests pass.
- **An MCP server.** `mcp/` is a small stdio server with three tools (`analyze_steel`, `list_presets`, `explain_source`). It imports the engine and copies no formula. A steering file tells the agent to ask the server for a number instead of computing it by hand. [USER: say whether you saw it connect in Kiro. I could only prove it works over stdio.]
- **An agent.** A read-only reviewer agent checks changes against the steering rules. [USER: say if you used it.]

## What I would still fix

D2 is labelled "martensitic stainless" by the Cr >= 10.5 rule, although it is a tool steel. I tested only in Chromium and Chrome. The six newest presets use ranges I read from public datasheet tables, not from the standards themselves. The tutor notes are templates, not an AI model, and the page says so.

## Try it

Click 1045, then 316L, then D2, and move the carbon slider. All results are educational estimates, not a replacement for datasheets or lab tests.

[USER: your name, student status if you want to mention it]
