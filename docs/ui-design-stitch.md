# UI design source: Google Stitch

The UI for this project is **already designed in Google Stitch**. Treat that design as the source of truth for layout, visual style, and screens.

- Do not invent a new visual design or layout from scratch. Reference, extract from, and stay consistent with the Stitch design.
- UX work (DESIGN.md / EXPERIENCE.md) should document and formalize the Stitch design, filling gaps (states, behavior, edge cases) rather than redesigning.
- Architecture, epics/stories, and implementation should build the UI to match the Stitch screens.
- The prompts used to generate the design are in `_bmad-output/specs/spec-techno-drum-machine/stitch-prompts.md` (design system tokens, colors, fonts, main screen and other screens).
- Stitch exports (HTML/CSS, screenshots, DESIGN.md) belong in `docs/ui-design/`. If that folder is empty when a design is needed, ask the user to export from Stitch rather than guessing.
- Where the Stitch design and the spec conflict, flag it to the user instead of silently picking one.
