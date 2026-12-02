# Forged idea: techno drum machine

Personal project: an easy, fun drum machine for classic Detroit and Berlin techno. 808/909-style sound, original design (not a Roland replica).

## Locked
- **No hidden functions.** One control does one visible thing. No button combos, shift layers or modes.
- **User:** a beginner with no drum-machine knowledge who learns by clicking and hearing sound right away.
- **Start:** first launch opens with a classic groove loaded and ready; later launches resume where the user left off. Empty grid and groove picker are always one button away.
- **Sounds (12):** Kick, Snare, Clap, Rimshot, Closed hat, Open hat, Low/Mid/High tom, Crash, Ride, Cowbell. Each knob's range spans both styles (e.g. Kick: short Detroit punch → long distorted Berlin rumble).
- **Styles:** no style mode. Shipped grooves cover both Detroit and Berlin; style lives only in Swing/Tempo/Accent and the sound knobs.
- **Global controls (always visible):** Tempo, Swing, Accent, Pattern length, Play/Stop. Accent has its own visible lane in the grid.
- **Sequencer:** 16 steps.
- **Song mode:** 16 pattern pads, live switching lands on the next bar. One visible Record button. Playing back the recorded take is the arrangement. No step editing; fix it by re-recording.
- **Layout:** 12×16 grid; every row always shows Mute, Level, Decay. One focused sound panel shows only the selected sound's deep knobs (Tune, Tone, Drive…), so every control exists exactly once. The panel is linked by a big sound name, the row's color and a row highlight. Clicking a sound name plays it and focuses it; Kick is focused on first launch. Knobs have plain-word end labels.
- **Devices:** responsive, laptop/desktop and iPad (landscape). On touch, the per-row Level/Decay become vertical mini-faders.

## Rejected (and why)
- "No good app exists" as the justification: irrelevant for a personal project.
- Fill-in, flam, triplets/scale, A/B variation: cut for now.
- Separate step-list song arranger: a second app on top of the first; recording a live take covers arranging.
- All knobs visible at once (tiny): a wall of knobs scares beginners.
- 2 knobs per sound: can't span Detroit to Berlin.
- Duplicate Level/Decay in the panel: two controls for one thing.
- Phone: the grid can't fit without scrolling.

## Open (for architecture)
- iPad portrait assumed out of scope.
- Audio engine, timing accuracy on iPad, how sessions/patterns/takes are saved.
- Whether Level/Decay is the right per-row pair (test with 3–5 people doing a live take).
