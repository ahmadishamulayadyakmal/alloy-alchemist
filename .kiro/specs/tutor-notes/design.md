# Design: Tutor Notes

- `buildTutorNotes(comp, analysis)` in the engine returns `{title, body}` notes.
- `TUTOR_FAQ` holds the composition-independent answers.
- `src/components/TutorPanel.tsx` renders both as collapsible `<details>` blocks.
