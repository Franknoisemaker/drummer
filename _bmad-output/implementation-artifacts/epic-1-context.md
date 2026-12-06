# Epic 1 Context: Hear and edit a groove on laptop and iPad

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Deliver the first playable DRUMMER. It is an installable web drum machine, built for beginners and inspired by 808/909 machines (but not copying them), and it runs on a laptop and on an iPad in landscape. A user opens the URL or the home-screen app, sees the full machine with 12 classic Detroit/Berlin grooves already on pads 1–12, presses PLAY once and hears pad 1's groove with all 12 synthesized sounds in tight time. The user can then toggle steps and accents and turn the Tempo, Swing and Accent knobs while the groove plays. This epic sets up the parts every later epic builds on: the layered codebase, the CI/deploy pipeline, the domain model and sound registry, the audio clock, the voices, the output chain and iPad audio reliability.

## Stories

- Story 1.1: Installable app skeleton live on GitHub Pages
- Story 1.2: See the drum machine with the classic grooves loaded
- Story 1.3: Press PLAY and hear a steady beat
- Story 1.4: Hear the full 12-sound kit
- Story 1.5: Edit steps and accents while it plays
- Story 1.6: Change Tempo, Swing and Accent
- Story 1.7: Ready for the iPad

## Requirements & Constraints

- **First launch:** pads 1–12 hold the 12 grooves (6 Detroit at about 120–135 BPM with swing, 6 Berlin at about 130–150 BPM, near straight). Pads 13–16 are empty. Tempo and Swing come from pad 1's groove, nothing is muted, Accent is at its default and Kick is focused. One PLAY press plays pad 1.
- **Grid:** 12 sounds × 16 steps plus a visible Accent lane. A toggled step is heard from the next unscheduled step, at the latest on the next loop. Accented steps play about 3–4 dB louder and slightly brighter. The global Accent knob scales the boost up to about +4 dB.
- **Globals:** Tempo 60–200 BPM (default 128), Swing 50–75 % ("straight … shuffle", default 50) and Accent ("subtle … hard"). All three are always visible, project-wide and unchanged by pattern switches.
- **Transport:** PLAY loops the playing pad. STOP stops it and returns to `stopped`.
- **Status line:** one line under the pads, showing READY when idle, otherwise one plain amber message: "TAP PLAY TO START SOUND", "IF YOU HEAR NOTHING, FLIP THE SILENT SWITCH" (iPad, when the audio session API is missing or there's no output after unlock) or "HEADPHONES ADD DELAY" (when `outputLatency` is above 0.1 s).
- **iPad portrait:** a full-screen overlay asks the user to rotate ("TURN YOUR IPAD SIDEWAYS").
- **PWA:** installs as a standalone app and works offline after the first open.
- **No hidden functions:** no keyboard shortcuts, long-press, double-click, right-click or modifiers. Each action has exactly one visible control.
- **Fit:** no scrolling at 1440×900 or 1180×820. Touch targets are at least 32 px.
- **Timing:** sample-accurate with no drift, including while the tab is hidden for 60 s or more.
- **Loudness:** no harsh clipping even with 12 voices, Drive at maximum and accents (peaks stay at or below −1 dBFS).
- **Performance:** 12 voices with Drive on play for 5 minutes without dropouts on the test iPad (10th gen, A14). This is checked by listening and recorded in the story notes.
- **Platforms:** current desktop Chromium and Safari, and iPad Safari 17+ (home-screen app).
- **Originality:** no samples and no Roland names, logos or likenesses. Kick Decay covers 40 ms to 2 s, and every knob range covers both Detroit and Berlin.
- **Copy:** UI labels are uppercase plain words. Knob end labels are lowercase plain words.

## Technical Decisions

- **Stack (pinned):** `create-vite` svelte-ts, Vite 8.4, Svelte 5.59, TypeScript ~6.0.3, svelte-check 4.7, Tailwind 4.3 via `@tailwindcss/vite`, vite-plugin-pwa 2.0, Vitest 5.1, ESLint 10.16, typescript-eslint 8.74, eslint-plugin-svelte 3.24 and eslint-plugin-boundaries 7.4. `.nvmrc` pins Node 24 LTS.
- **Layers** (`src/domain`, `store`, `engine`, `platform`, `ui`, plus `src/main.ts` as the composition root):
  - Allowed imports: main→all; ui→store/engine/platform; store→domain/platform; engine→domain.
  - `domain` imports nothing from the app. `engine` never imports `store`, `ui` or `svelte`.
  - eslint-plugin-boundaries enforces this, and CI fails on a violation.
  - Only `main.ts` creates the store, engine and platform and wires engine events to store actions.
- **Store:** a single `Project` held in `$state.raw` and replaced on every change. It changes only through `dispatch` of pure named actions in `src/domain/actions/` (`toggleStep`, `toggleAccent`, `setTempo`, `setSwing`, `setAccent`, …). `getProject()` returns a frozen plain object.
- **Data ownership:**
  - Each `Pattern` (pad) holds 16 steps per sound, a 16-step accent lane, `length` (1–16) and per-sound Level, Decay and deep-knob values.
  - `Project` holds Tempo, Swing, Accent amount, Mute per sound, `focusedSound` and `playingPad`.
  - Transport state is transient and never saved. Edits target `playingPad`.
  - Per-sound data is keyed by `SoundId`, never by row index.
- **Sound registry:** `domain/sounds.ts` is the only definition of the 12 ids in row order:
  - The ids are kebab-case: `kick`, `snare`, `clap`, `rimshot`, `closed-hat`, `open-hat`, `low-tom`, `mid-tom`, `high-tom`, `crash`, `ride`, `cowbell`.
  - Each sound has a color token, 1–3 deep knobs (key, label, end labels) and normalized defaults for every knob, including Level and Decay.
  - The registry also holds the relation where the closed hat chokes the open hat.
- **Deep knobs:**
  - Kick: Tune, Attack, Drive.
  - Snare: Tune, Snappy, Tone.
  - Clap: Spread, Tone.
  - Rimshot and the three toms: Tune.
  - Hats, Crash and Ride: Tone.
  - Cowbell: Tune, Tone.
- **Units:** sound knobs and Accent are stored as 0–1 values. Mapping to Hz, ms or dB happens only in the engine's parameter tables. Tempo is stored as whole BPM, Swing as a whole percent and length as whole steps.
- **Grooves:** `domain/grooves.ts` holds 12 entries of `{ pattern, tempo, swing }`. Start from the Stitch prototype's `GROOVE_LIBRARY` (names, BPMs and kick/clap/hat/accent steps). Write the remaining rows, the swing and the knob values to match the groove descriptions (e.g. pad 8 is a rumble kick with a long, distorted decay and ghost kicks). The owner approves each groove by listening once all 12 sounds play.
- **Timing** (`domain/plan-hits.ts`): the single pure `planHits(project, take|null, fromStep, toStep)` is the only source of hit times, for live playback now and for export later.
  - A bar is 16 steps. One step lasts `60/(4×Tempo)` s.
  - A short pad plays its step `barStep mod L`.
  - Swing delays odd steps (0-based) by `(2×Swing% − 1) × stepDuration`.
- **Clock** (`engine/clock.ts`, `tick.worker.ts`):
  - Hits are scheduled on `AudioContext.currentTime` with about 100 ms of lookahead, ticked by a Worker. Main-thread timers or rAF never trigger sound.
  - Each pass reads `getProject()` live. Scheduled hits are never moved, and changes apply from the first unscheduled step.
  - The engine publishes `{step, bar, at}`. The UI shows the latest position with `at ≤ currentTime − outputLatency`.
  - The Stitch timing code is never reused.
- **Synthesis:** native AudioNodes only.
  - Voices take a `BaseAudioContext` and get rates from `ctx.sampleRate`, never a hard-coded rate.
  - Each sound plays one voice at a time, and a retrigger fades the previous hit out over 2–5 ms.
  - Hats and cymbals use a bank of six square oscillators plus bandpass filters.
  - Noise comes from precomputed buffers seeded per `(soundId, bar, step)`. Keep the number of nodes per hit small.
- **Output chain:** Drive → Level → Mute → bus → soft clipper → brickwall limiter at −1 dBFS. Accent's boost happens inside the voice. Nothing else adds gain.
- **Audio platform:** only `platform/audio` creates or resumes the AudioContext.
  - Every sound-making tap calls `unlockAudio()` first.
  - It sets `navigator.audioSession.type='playback'` and falls back to a silent `<audio>` loop.
  - It resumes from `interrupted`/`suspended` on the next tap.
- **Build/deploy:**
  - A GitHub Actions workflow on `main` runs lint → svelte-check → Vitest → build, then deploys to Pages. It uses checkout v7, setup-node v7 (reading `.nvmrc`), configure-pages v6, upload-pages-artifact v5 and deploy-pages v5.
  - Pages must be enabled with Actions as its source.
  - Vite `base` is `/drummer/`, and the app is served at https://franknoisemaker.github.io/drummer/.
  - vite-plugin-pwa uses `registerType: 'prompt'` with no prompt UI and no `skipWaiting`, so a new version activates on the next launch.
- **Conventions:**
  - Pads, steps and bars are 0-based internally and formatted for display.
  - Actions are verb-first camelCase. Engine events are past tense.
  - File names: `PascalCase.svelte`, `kebab-case.ts`, `*.svelte.ts` for runes modules.
  - User-facing failures go to the status line, not just the console.
- **Tests (Vitest):**
  - `createFirstLaunchProject` and registry integrity (12 unique ids, 1–3 deep knobs each).
  - `planHits` at 60, 128 and 200 BPM, a length-12 pad restarting each bar, and swing at 50 % and 75 %.
  - A scheduler test with a fake clock showing no drift over 256 bars.
  - Action purity: actions return a new project, leave the input untouched and touch only the playing pad. Changing `playingPad` leaves the globals untouched.
  - Audio itself is verified by listening.

## UX & Interaction Patterns

- **Layout:** one fixed-zone layout scaled with container units between 1180×820 and 1440×900, with no reflow and no scrolling.
  - Top bar, in order: PLAY/STOP, REC, PLAY TAKE, `BAR nnn/256`, EXPORT, TEMPO (with a BPM readout), SWING, ACCENT, LENGTH stepper, EMPTY GRID, GROOVES.
  - Left column: a 4×4 pad block (`01`–`16`) with the status line below it.
  - Main area: 12 rows plus the ACCENT lane, with the sound panel below.
  - Epic 1 draws all zones. Controls whose behaviour comes later are still shown.
- **Tokens:** all colors, fonts (Space Grotesk labels, Instrument Sans helper text, Space Mono numerals), spacing (4/8/12/16/24), radii (4/6/8/full) and motion (80 ms state change, 600 ms queue blink) come from `docs/ui-design/drummer_design_system.md`.
  - They are defined once as Tailwind v4 `@theme` in `src/ui/theme.css`. Lint rejects raw hex values in components.
  - The canvas is `#121214`. Record red is used only for recording.
  - Status warnings are amber `#F2A33A`, never red.
  - The design is flat: no shadows, gradients or blur.
- **Steps:** 4 px radius, filled in the row color when on and dark-outlined when off. They sit in 4 groups of 4 (4 px gaps inside a group, 8 px between groups). A playhead column highlights the audible step across all rows.
- **Rows:** each row has a sound-name label in its row color with a color chip. The focused row gets a soft tint, and the ACCENT lane is white. On first launch the KICK row is tinted and the sound panel shows KICK with TUNE, ATTACK and DRIVE. The panel never shows Level or Decay.
- **Pads:** the playing pad is solid, and pads with steps show a dot. On first launch, pads 01–12 have the dot and 01 is playing.
- **Knob component:** one shared component that draws a round knob with a colored value arc, its label and lowercase end labels. Vertical drag works with mouse and touch and binds on pointer-down. Sizes: mini (row), standard (top bar), large (sound panel). Faders replace the row knobs on touch devices in Epic 2.
- **PLAY/STOP:** a single large button that switches between play and stop icons.
- **Copy:** spec labels override the design-system text (e.g. "straight … shuffle", not "shuffled"). Stitch `code.html` files are a visual reference only, not code to copy.

## Cross-Story Dependencies

- **Story 1.1** (skeleton, lint boundaries, CI/Pages, PWA manifest) comes before everything else.
- **Story 1.2** (types, registry, grooves, store, theme, static screen) feeds 1.3–1.6. Groove sound rows and knob values are approved only once 1.4 plays all 12 sounds. Later tuning is a data-only edit to `grooves.ts`.
- **Story 1.3** (planHits, Worker clock, `unlockAudio`, Kick/Closed hat/Clap voices, output chain, playhead) is required by 1.4–1.7. Story 1.4 adds the other 9 voices, wires the parameter tables and implements the accent sound.
- **Story 1.6** builds the shared `Knob` component, which Epic 2 reuses for row and panel knobs. Its swing test extends `planHits` from 1.3.
- **Story 1.7** extends the `platform/audio` work from 1.3 and the PWA setup from 1.1.
- **Later epics:**
  - `Take` and `SavedProject` types are deferred to Stories 3.2 and 2.6.
  - Length, mute, choke and knob editing belong to Epic 2. The clock and `planHits` must still handle length and Mute correctly as defined.
  - The `planHits` take parameter and the `patternStarted` event serve Epic 3.
  - `BaseAudioContext`-agnostic voices and seeded noise serve offline export in Epic 4.
