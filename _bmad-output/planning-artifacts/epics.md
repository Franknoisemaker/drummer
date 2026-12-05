---
status: final
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - _bmad-output/specs/spec-techno-drum-machine/SPEC.md
  - _bmad-output/specs/spec-techno-drum-machine/layout.md
  - _bmad-output/specs/spec-techno-drum-machine/sounds.md
  - _bmad-output/specs/spec-techno-drum-machine/grooves.md
  - _bmad-output/specs/spec-techno-drum-machine/audio-engine.md
  - _bmad-output/planning-artifacts/architecture/architecture-drummer-2026-11-28/ARCHITECTURE-SPINE.md
  - docs/ui-design/drummer_design_system.md
  - docs/ui-design/drummer_main_sequencer/code.html
  - docs/ui-design/drummer_ipad_landscape/code.html
  - docs/ui-design/drummer_ipad_portrait/code.html
---

# drummer - Epic Breakdown

## Overview

This document breaks drummer down into epics and stories. The requirements come from the spec, which stands in for a PRD, together with the Stitch UX design and the architecture spine.

## Requirements Inventory

### Functional Requirements

FR1: On first launch, pads 1–12 hold the 12 classic grooves (6 Detroit, 6 Berlin) and pads 13–16 are empty. Tempo and Swing come from pad 1's groove, nothing is muted, Accent is at its default, and Kick is focused. One Play press plays pad 1. (CAP-1)
FR2: The single project autosaves about 1 s after any change and is restored on the next launch. There is no Save button and no list of projects. (CAP-1)
FR3: EMPTY GRID clears the playing pad's steps and accent lane and keeps its sound settings and length. (CAP-2)
FR4: GROOVES opens a picker with 6 Detroit and 6 Berlin grooves (name, BPM, mini preview, a preview-play button and a LOAD button) and a CLOSE button. LOAD replaces the playing pad with the groove and sets project Tempo and Swing to the groove's values. (CAP-2)
FR5: The user toggles steps on a grid of 12 sounds × 16 steps (Kick, Snare, Clap, Rimshot, Closed hat, Open hat, Low/Mid/High tom, Crash, Ride, Cowbell). A step toggled during playback is heard on the next loop. (CAP-3)
FR6: A visible Accent lane marks accented steps. Accented steps play about 3–4 dB louder and slightly brighter, scaled by the global Accent knob. (CAP-3, CAP-5)
FR7: Each pad has its own length (1–16, set with the LENGTH stepper). A shorter pad restarts at every 16-step downbeat. Steps beyond the length are dimmed, can't be toggled and don't play. (CAP-3)
FR8: A closed-hat hit cuts off a ringing open hat, and a visible link line joins the two hat rows. (CAP-3)
FR9: Every row always shows Mute (project-wide), Level and Decay (per pad), and all of them can be changed during playback without selecting the sound first. (CAP-4)
FR10: Clicking a sound name plays that sound once and focuses it. The sound panel then shows only that sound's deep knobs from `sounds.md` (1–3 knobs with plain-word end labels), never Level or Decay. (CAP-4)
FR11: Sound knob edits apply to the pad that is playing. A drag stays on the pad it started on until the pointer is released. (CAP-4)
FR12: Tempo (60–200 BPM, default 128), Swing (50–75 %, "straight … shuffle") and Accent are always visible, apply to the whole project, and stay the same across pattern switches. (CAP-5)
FR13: PLAY loops the playing pad, and STOP stops whatever is playing or recording. (CAP-5)
FR14: Pressing one of the 16 pads during playback queues it (the pad blinks) and it starts exactly on the next downbeat. A newer queued pad replaces a pending one. While stopped, pressing a pad selects it immediately. Pads with steps show a dot. (CAP-6)
FR15: REC starts recording at the next downbeat (starting playback if needed) and records only pattern switches. STOP or reaching bar 256 ends the take at the last completed bar. A new take replaces the old one only after at least one full bar. Knob, Tempo, Swing and Mute moves are never recorded. (CAP-7)
FR16: PLAY TAKE plays the take from bar 1 and stops at its end, using the pads' current contents. Pad presses are ignored while it plays. It is disabled when there's no take or while recording. (CAP-7)
FR17: An always-visible bar counter shows `BAR nnn/256` and lights up while recording. (CAP-7)
FR18: Pads used by the committed take show a "T" marker. (CAP-7)
FR19: The first tap on EXPORT renders the take with visible progress. The button then turns into SAVE WAV, which opens the share sheet on iPad or downloads the file on desktop. The file is a 48 kHz / 24-bit stereo WAV, `lengthBars × 16` steps long plus a 2 s tail. Export is disabled while recording or when there's no take. (CAP-9)
FR20: One status line under the pads reads READY. Otherwise it shows a plain message for blocked audio, the silent switch, Bluetooth latency, or a storage problem. (CAP-1, CAP-8)
FR21: In iPad portrait, a full-screen overlay asks the user to rotate to landscape. (CAP-8)
FR22: The app installs to the iPad home screen as a standalone PWA and works offline once installed. (CAP-8)
FR23: An unreadable save is copied to a backup and never overwritten. The app then loads the previous good save, or the first-launch project, and reports it in the status line. A save from a newer version opens read-only with a "reload" message. Two open tabs never autosave over each other. (CAP-1)

### NonFunctional Requirements

NFR1: No hidden functions: no keyboard shortcuts, long-press, double-click, right-click or modifier keys, and no modes or tabs. Every action comes from exactly one visible control.
NFR2: Every control appears exactly once. Everything fits without scrolling at 1440×900 (laptop) and 1180×820 (iPad landscape).
NFR3: Timing is sample-accurate on the audio clock, with no audible drift, including while recording in a background tab.
NFR4: An exported WAV matches what you hear on playback (deterministic synthesis, seeded noise).
NFR5: No harsh clipping: soft clipper, then a limiter at −1 dBFS on the master. That holds even with 12 voices, Drive and Accent all on.
NFR6: 12 simultaneous voices with Drive on play without dropouts on the test device, an iPad 10th generation (A14).
NFR7: Supported platforms are current desktop Chromium and Safari, and iPad Safari 17+ as a home-screen app.
NFR8: Every sound's knob ranges cover both Detroit and Berlin. For example, Kick Decay runs from 40 ms to 2 s.
NFR9: The design is original, with no Roland names, logos or samples.
NFR10: Built for beginners: UI labels are uppercase plain words, and each knob has lowercase plain-word labels at both ends of its range.
NFR11: Touch targets are at least 32 px.
NFR12: Export memory stays bounded on iPad (chunked rendering) for takes up to 256 bars.

### Additional Requirements

- **Starter template (Epic 1, Story 1):** `npm create vite@latest -- --template svelte-ts`. Stack: Vite 8.4, Svelte 5.59, TypeScript ~6.0.3, svelte-check 4.7, Tailwind 4.3 via @tailwindcss/vite, vite-plugin-pwa 2.0, Vitest 5.1, ESLint 10.16 with typescript-eslint 8.74, eslint-plugin-svelte 3.24 and eslint-plugin-boundaries 7.4, and Node 24 LTS pinned in `.nvmrc` (AD-16).
- **Layers:** `src/domain`, `store`, `engine`, `platform`, `ui`, plus `src/main.ts` as the composition root. `eslint-plugin-boundaries` enforces the dependency diagram, and `engine` never imports `store`, `ui` or `svelte` (AD-2, AD-19).
- **Store:** one `Project` held in `$state.raw`, changed only by named pure domain actions. `getProject()` returns a frozen object (AD-3).
- **Sound registry:** `domain/sounds.ts` holds the ids, row order, color tokens, deep knobs, defaults and the choke relation. Per-sound data is keyed by `SoundId` (AD-8).
- **Knob values** are stored normalized to 0–1. Conversion to physical units happens only in the engine parameter tables (AD-9).
- **Data ownership:** per pad are steps, accent, length and sound knobs. Project-wide are Tempo, Swing, Accent amount, Mute, focus, playing pad and the take. `queuedPad` and the transport state are transient (AD-6).
- **Timing:** a bar is 16 steps and a step lasts `60/(4×Tempo)` s. Short pads play step `barStep mod L`. Swing delays odd steps by `(2×Swing%−1)×stepDuration`. A single pure `planHits` function feeds both the live clock and the export (AD-17).
- **Engine clock:** a lookahead of about 100 ms on `AudioContext.currentTime`, ticked by a Worker timer. The engine publishes `{step, bar, at}`, emits `patternStarted {bar, pad, at}`, and the store applies `commitSwitch`. Switches lock in when step 0 is scheduled (AD-4, AD-5).
- **Synthesis:** native AudioNodes and no samples. Voices take a `BaseAudioContext` and get rates from `ctx.sampleRate`. Noise is seeded per `(soundId, bar, step)`. One voice per sound, retriggered with a 2–5 ms fade. Preview ignores Mute (AD-10).
- **Output chain:** Drive → Level → Mute → bus → soft clipper → limiter −1 dBFS. Nothing else adds gain (AD-11).
- **Transport state machine:** `stopped`, `playingPattern`, `recording` and `playingTake`, with transitions as in AD-18.
- **Persistence:** one versioned `SavedProject` in IndexedDB with migrations, `navigator.storage.persist()`, a previous-good record, a backup of any unreadable record, read-only mode for newer schemas, and a Web Locks single writer (AD-12, AD-20).
- **Audio:** `platform/audio` owns the context. `unlockAudio()` runs in every sound-making tap, `navigator.audioSession.type='playback'` is set with a silent `<audio>` fallback, and the context resumes after `interrupted` (AD-13).
- **Export:** renders from a frozen snapshot in 32-bar chunks with 2 s of pre-roll, streamed into a WAV Blob, then shared via `navigator.share` with an `<a download>` fallback (AD-10, AD-18).
- **PWA:** vite-plugin-pwa with `registerType: 'prompt'`, no prompt UI and no `skipWaiting`. A new version activates on the next launch (AD-16).
- **Deploy:** a GitHub Actions workflow on `main` runs lint, svelte-check, Vitest and the build, then deploys to GitHub Pages. Vite `base` is `/drummer/` (repo `Franknoisemaker/drummer`) (AD-16).
- **Tests:** Vitest unit tests for actions, `planHits` and migrations, plus scheduler tests with a fake clock. Audio is verified by listening on devices.
- The Stitch prototype code is a visual reference only. Its timing code is never reused (AD-4, AD-15).

### UX Design Requirements

UX-DR1: Put the design tokens from `drummer_design_system.md` in Tailwind v4 `@theme` in `src/ui/theme.css`. That covers surface, panel, well, elevated and outline colors, the 12 sound colors, accent white, and record red (used only for recording), plus Space Grotesk, Instrument Sans and Space Mono type styles, spacing, radii (4/6/8/full) and motion (80 ms state change, 600 ms queue blink). Lint rejects raw hex values in components.
UX-DR2: A Knob component: round, with a colored value arc, its label, and lowercase end labels. Vertical drag changes the value with mouse or touch and binds on pointer-down. Sizes: mini (row), standard (top bar), large (sound panel).
UX-DR3: A Fader component: a thin vertical mini-fader sized for a finger. It replaces the row Level and Decay knobs on touch devices and has the same props as the Knob.
UX-DR4: A step button: 4 px radius, filled with the row color when active and dark-outlined when inactive. Steps sit in 4 groups of 4, with 4 px gaps inside a group and 8 px between groups. Muted rows show at 35 % opacity and steps beyond the length at 25 %. A playhead column highlights the current step across all rows.
UX-DR5: A pattern pad (4×4, numbered `01`–`16`): solid when playing, a blinking outline when queued, a dot when it has steps, and a "T" corner badge when the take uses it. A legend reads PLAYING / QUEUED NEXT BAR / HAS STEPS.
UX-DR6: Transport buttons:
- PLAY/STOP: a large button that switches between play and stop icons.
- REC: an outlined red circle that turns into a filled red pill reading "REC" while recording.
- PLAY TAKE: dims when disabled.
- EXPORT: shows "RENDERING nn%" with an in-button progress bar, then becomes "SAVE WAV" with a share icon.
UX-DR7: A LENGTH stepper (− / value / +) whose buttons disable at 1 and 16.
UX-DR8: The top bar layout, in order: PLAY/STOP, REC, PLAY TAKE, bar counter (mono `BAR nnn/256`), EXPORT, TEMPO knob (with a BPM readout), SWING knob, ACCENT knob, LENGTH stepper, then EMPTY GRID and GROOVES on the right.
UX-DR9: The grid zone: a sound-name label in its row color with a color chip on each row, then the steps, then M (toggle) / LVL / DCY. Step numbers run along the top. The focused row gets a soft tint of its color. A choke bracket joins the CLOSED HAT and OPEN HAT labels. The ACCENT lane is white.
UX-DR10: The sound panel: a large sound title in the sound's color with a color bar, and 1–3 large knobs, left-aligned, with no placeholder knobs. Its size stays fixed.
UX-DR11: The groove picker overlay: a centered panel over the dimmed main screen with DETROIT and BERLIN columns. Each column has 6 compact cards (name, BPM, a 16-step kick/hat preview strip, a preview-play button and LOAD), plus a CLOSE button. All 12 cards are visible without scrolling.
UX-DR12: While recording, the app frame gets a 3 px record-red border.
UX-DR13: The status line under the pads: a grey STATUS label and a mono value, READY when idle. Warnings show in amber (#F2A33A), never in record red.
UX-DR14: The iPad portrait overlay (820×1180): full screen, a rotate-device icon and "TURN YOUR IPAD SIDEWAYS".
UX-DR15: One fixed-zone layout that scales between the 1180×820 and 1440×900 references using container units, with no reflow and no scrolling.
UX-DR16: Copy: UI labels uppercase, knob end labels lowercase, and the spec's labels win over the design-system text (e.g. "straight … shuffle").

### FR Coverage Map

FR1: Epic 1 - First launch with 12 grooves, pad 1 plays on one Play press
FR2: Epic 2 - Autosave and resume
FR3: Epic 2 - Empty grid
FR4: Epic 2 - Groove picker
FR5: Epic 1 - Step grid toggling
FR6: Epic 1 - Accent lane and Accent amount
FR7: Epic 2 - Per-pad length, restart each bar, dimmed steps
FR8: Epic 2 - Hat choke with link line
FR9: Epic 2 - Row Mute/Level/Decay
FR10: Epic 2 - Sound focus and deep-knob panel
FR11: Epic 2 - Edits target the playing pad
FR12: Epic 1 - Tempo, Swing, Accent globals
FR13: Epic 1 - Play/Stop
FR14: Epic 3 - 16 pads, queued switch on next downbeat
FR15: Epic 3 - REC take rules
FR16: Epic 3 - PLAY TAKE
FR17: Epic 3 - Bar counter
FR18: Epic 3 - Take markers on pads
FR19: Epic 4 - Two-tap WAV export
FR20: Epic 1 - Status line
FR21: Epic 1 - Rotate overlay
FR22: Epic 1 - Installable PWA, offline
FR23: Epic 2 - Save safety

## Epic List

### Epic 1: Hear and edit a groove on laptop and iPad
Open the URL or the iPad home-screen app, press PLAY and hear pad 1's classic groove with all 12 sounds in tight time; toggle steps and accents, change Tempo, Swing and Accent.
**FRs covered:** FR1, FR5, FR6, FR12, FR13, FR20, FR21, FR22

### Epic 2: Shape your sounds and keep your work
Shape every sound (row Mute/Level/Decay, deep knobs in the sound panel), hat choke, pattern length, Empty grid and the groove picker; work survives closing the app, corrupt saves and newer saves.
**FRs covered:** FR2, FR3, FR4, FR7, FR8, FR9, FR10, FR11, FR23

### Epic 3: Perform and record a song
Switch between 16 pads live on the next bar, record a take with REC, play it back with PLAY TAKE, follow the bar counter and see take markers.
**FRs covered:** FR14, FR15, FR16, FR17, FR18

### Epic 4: Export your song
Turn the take into a WAV with EXPORT then SAVE WAV, shared on iPad or downloaded on laptop.
**FRs covered:** FR19

## Epic 1: Hear and edit a groove on laptop and iPad

Open the URL or the iPad home-screen app, press PLAY and hear pad 1's classic groove with all 12 sounds in tight time; toggle steps and accents, change Tempo, Swing and Accent.

### Story 1.1: Installable app skeleton live on GitHub Pages

As the owner,
I want an empty DRUMMER app that builds, tests and deploys itself to a public HTTPS address,
So that every later story can be tried on my laptop and installed on my iPad from day one.

**Acceptance Criteria:**

**Given** an empty repo
**When** the project is created with `npm create vite@latest -- --template svelte-ts`
**Then** the pinned stack is installed: Vite 8.4, Svelte 5.59, TypeScript ~6.0.3, svelte-check 4.7, Tailwind 4.3 via @tailwindcss/vite, vite-plugin-pwa 2.0, Vitest 5.1, ESLint 10.16 with typescript-eslint 8.74, eslint-plugin-svelte 3.24 and eslint-plugin-boundaries 7.4
**And** `.nvmrc` pins Node 24 LTS
**And** the `src/domain`, `src/store`, `src/engine`, `src/platform` and `src/ui` folders and `src/main.ts` exist (AD-2, AD-19)

**Given** the boundaries lint config
**When** a file in `src/engine` imports from `src/store`, `src/ui` or `svelte`, or `src/domain` imports from any other app layer
**Then** `npm run lint` fails
**And** a test fixture or rule test proves at least one forbidden import is rejected

**Given** a push to `main`
**When** the GitHub Actions workflow runs
**Then** it runs lint, `svelte-check`, Vitest and `vite build` in that order, and deploys to GitHub Pages only if all of them pass
**And** it uses actions/checkout v7, setup-node v7 (reading `.nvmrc`), configure-pages v6, upload-pages-artifact v5 and deploy-pages v5
**And** Vite `base` is `/drummer/`, so the app is served at https://franknoisemaker.github.io/drummer/ from the public repo `Franknoisemaker/drummer`
**And** GitHub Pages is enabled with "GitHub Actions" as its source (it isn't enabled yet), either in repo Settings → Pages or with `configure-pages` `enablement: true`

**Given** the deployed address
**When** it's opened in current desktop Chromium and Safari, and in iPad Safari 17+ (NFR7)
**Then** a dark (`#121214`) page shows "DRUMMER"
**And** the PWA manifest has `display: standalone`, an app name and icons, so "Add to Home Screen" on the iPad installs an app that opens without the Safari UI
**And** vite-plugin-pwa uses `registerType: 'prompt'` with no prompt UI and no `skipWaiting` (AD-16)

### Story 1.2: See the drum machine with the classic grooves loaded

As a beginner,
I want to open the app and see the full drum machine with grooves already on the pads,
So that I immediately understand what's there before I press anything.

**Acceptance Criteria:**

**Given** `src/domain`
**When** the model is implemented
**Then** `types.ts` defines `Project` and `Pattern`, with per-sound data keyed by `SoundId` (AD-6, AD-8). `Take` is added in Story 3.2 and `SavedProject` in Story 2.6, when they're first needed.
**And** `sounds.ts` lists the 12 sounds in row order, each with its color token, its deep knobs (key, label, end labels per `sounds.md`), normalized defaults for every knob including Level and Decay, and the closed-hat/open-hat choke relation
**And** `grooves.ts` holds the 12 grooves from `grooves.md`, each as `{ pattern, tempo, swing }`, with tempos in the stated Detroit (120–135) and Berlin (130–150) ranges
**And** the groove names, BPMs and kick/clap/hat/accent steps from the Stitch prototype (`GROOVE_LIBRARY` in `docs/ui-design/drummer_main_sequencer/code.html`) are the starting point. The developer writes the remaining sound rows, the swing and every sound's knob values to match each `grooves.md` description (e.g. RUMBLE: long, distorted kick decay with ghost kicks).
**And** the owner approves each groove by listening once Story 1.4 plays all 12 sounds. Changes after that are data-only edits to `grooves.ts`.
**And** `createFirstLaunchProject()` puts the grooves on pads 1–12 with pads 13–16 empty, takes Tempo and Swing from pad 1's groove, mutes nothing, sets Accent to its default and focuses Kick (FR1)
**And** Vitest covers that function and the registry's integrity (12 unique ids, 1–3 deep knobs each)

**Given** `src/store/project.svelte.ts`
**When** it is created
**Then** it holds the project as `$state.raw`, exposes `dispatch(action)` for pure actions from `src/domain/actions/`, and `getProject()` returns a frozen plain object (AD-3)

**Given** the app opens
**When** the main screen renders at 1440×900
**Then** it matches the Stitch main-screen zones with no scrolling: top bar, a 4×4 pad block, a 12-row grid plus the ACCENT lane, and the sound panel (UX-DR8, UX-DR9, UX-DR10, UX-DR15)
**And** all colors, fonts, spacing, radii and motion come from `src/ui/theme.css` `@theme` tokens taken from `drummer_design_system.md`, and lint rejects raw hex values in components (UX-DR1, AD-15)
**And** steps follow UX-DR4: 4 groups of 4, filled in the row color when on, dark outline when off
**And** pads 01–12 show the has-steps dot and pad 01 shows as playing (UX-DR5)
**And** the KICK row is tinted and the sound panel shows KICK with TUNE, ATTACK and DRIVE
**And** labels follow UX-DR16 (uppercase labels, lowercase end labels from the registry) (NFR10)

**Given** a 1180×820 viewport
**When** the same screen renders
**Then** every control is visible without scrolling and touch targets are at least 32 px (NFR2, NFR11)

### Story 1.3: Press PLAY and hear a steady beat

As a beginner,
I want to press PLAY and hear the groove in rock-solid time,
So that the very first click makes music.

**Acceptance Criteria:**

**Given** `src/domain/plan-hits.ts`
**When** `planHits(project, null, fromStep, toStep)` is called
**Then** it returns the hits (sound, step, bar, time offset, accent) for the playing pad, where one step lasts `60/(4×Tempo)` s and a bar is 16 steps (AD-17)
**And** Vitest covers step timing at 60, 128 and 200 BPM, and a pad of length 12 restarting at each downbeat

**Given** `src/engine/clock.ts` and `tick.worker.ts`
**When** playback runs
**Then** hits are scheduled on `AudioContext.currentTime` with about 100 ms of lookahead, driven by the Worker tick, and never by main-thread timers (AD-4)
**And** already-scheduled hits are never moved; changes apply from the first unscheduled step (AD-5)
**And** a scheduler test with an injected fake clock shows no cumulative drift over 256 bars (NFR3)
**And** with the tab hidden for 60 s during playback, the beat continues with no audible gaps or drift, because the Worker tick isn't throttled like main-thread timers (NFR3). This is verified in desktop Chromium and Safari.

**Given** `src/platform/audio.ts`
**When** the user taps PLAY for the first time
**Then** `unlockAudio()` creates or resumes the single AudioContext inside that tap before playback starts (AD-13)

**Given** the Kick, Closed hat and Clap voices with their default settings
**When** pad 1 plays
**Then** each voice is synthesized from native AudioNodes on a `BaseAudioContext`, with rates taken from `ctx.sampleRate` and only one voice per sound (a retrigger fades the previous hit out over 2–5 ms)
**And** the output chain is Drive → Level → Mute → bus → soft clipper → limiter at −1 dBFS, with no other gain stage (AD-10, AD-11, NFR5)

**Given** playback is running
**When** the user looks at the grid
**Then** the playhead column highlights the audible step, using the clock's `{step, bar, at}` with `at ≤ currentTime − outputLatency` (AD-4)
**And** PLAY turns into STOP, and STOP silences playback and returns to `stopped` (FR13, UX-DR6)

### Story 1.4: Hear the full 12-sound kit

As a beginner,
I want every sound on the grid to play,
So that the classic grooves sound like real Detroit and Berlin techno.

**Acceptance Criteria:**

**Given** the remaining 9 voices (Snare, Rimshot, Open hat, Low/Mid/High tom, Crash, Ride, Cowbell)
**When** any groove on pads 1–12 plays
**Then** all 12 sounds play, synthesized with no samples. Hats and cymbals come from a bank of six square oscillators plus bandpass filters, and noise comes from buffers seeded per `(soundId, bar, step)` (AD-10, NFR9)
**And** each voice's Level, Decay and deep knobs are wired to the engine parameter tables, so every registry default produces a sensible sound
**And** Kick Decay covers 40 ms to 2 s (NFR8)

**Given** a step on the Accent lane
**When** it plays
**Then** every sound on that step plays about 3–4 dB louder and slightly brighter (FR6)

**Given** all 12 sounds playing with Kick Drive at maximum
**When** the master output is measured
**Then** peaks never exceed −1 dBFS and there is no harsh digital clipping (NFR5)

**Given** the test iPad (10th generation, A14)
**When** a busy groove plays with Drive on
**Then** there are no audible dropouts over 5 minutes (NFR6). This is verified by listening on the device and recorded in the story notes.

### Story 1.5: Edit steps and accents while it plays

As a beginner,
I want to click steps and accents on and off and hear the change straight away,
So that I learn by clicking and listening.

**Acceptance Criteria:**

**Given** the grid
**When** the user clicks a step on any sound row
**Then** the `toggleStep` action flips it on the playing pad, the step fills or clears immediately, and the change is heard from the next unscheduled step, at the latest on the next loop (FR5)

**Given** the ACCENT lane
**When** the user clicks one of its steps
**Then** `toggleAccent` flips it on the playing pad, and accented steps are heard louder and brighter (FR6)

**Given** any step control
**When** the user double-clicks, long-presses, right-clicks or uses a keyboard shortcut
**Then** nothing extra happens beyond the normal single toggle (NFR1, AD-14)

**Given** Vitest
**When** the action tests run
**Then** `toggleStep` and `toggleAccent` return a new project, leave the input untouched, and only change the playing pad

### Story 1.6: Change Tempo, Swing and Accent

As a beginner,
I want to turn the TEMPO, SWING and ACCENT knobs,
So that I can feel the difference between a straight Berlin groove and a swung Detroit one.

**Acceptance Criteria:**

**Given** a shared `Knob` component
**When** it is used in the top bar
**Then** it draws a round knob with a colored value arc, its label and lowercase end labels. Vertical drag changes the value with mouse or touch and binds on pointer-down. It comes in mini, standard and large sizes (UX-DR2)

**Given** the TEMPO knob
**When** it is dragged
**Then** `setTempo` stores a whole BPM clamped to 60–200, the mono readout shows it, and step duration changes from the next unscheduled step (FR12, AD-9)

**Given** the SWING knob ("straight … shuffle")
**When** it is set
**Then** `setSwing` stores a whole percent from 50 to 75, and odd steps are delayed by `(2×Swing% − 1) × stepDuration` (AD-17)
**And** a Vitest case for `planHits` confirms there's no delay at 50 % and half a step of delay at 75 %

**Given** the ACCENT knob ("subtle … hard")
**When** it is turned
**Then** the 0–1 amount scales the accent boost, up to about +4 dB at maximum (FR6)

**Given** the domain model
**When** Tempo, Swing or Accent change
**Then** the values are stored on `Project`, not on any `Pattern`, so they stay the same when the playing pad changes (FR12, AD-6)
**And** a Vitest case confirms that changing `playingPad` leaves all three untouched

### Story 1.7: Ready for the iPad

As a beginner on an iPad,
I want the app to make sound reliably and tell me plainly when something blocks it,
So that I'm never left with silence and no idea why.

**Acceptance Criteria:**

**Given** iPad Safari 17+ or the home-screen app
**When** audio is unlocked
**Then** `navigator.audioSession.type = 'playback'` is set when available, otherwise a silent `<audio>` loop is used, so the hardware silent switch doesn't mute the app (AD-13)
**And** an `interrupted` or `suspended` AudioContext (e.g. after a phone call) resumes on the next sound-making tap

**Given** the status line under the pads
**When** nothing needs attention
**Then** it shows a grey STATUS label and READY in mono (FR20, UX-DR13)
**And** it shows one plain amber message, never in record red, for:
- audio blocked: "TAP PLAY TO START SOUND"
- the silent-switch hint: "IF YOU HEAR NOTHING, FLIP THE SILENT SWITCH". This shows only on iPad when `navigator.audioSession` is unavailable, or when the context is running but no output follows the first unlock. The switch itself can't be detected.
- the Bluetooth hint: "HEADPHONES ADD DELAY". This shows when `AudioContext.outputLatency` is above 0.1 s, an approximation because Bluetooth output can't be detected directly.

**Given** an iPad in portrait
**When** the app is visible
**Then** a full-screen overlay shows a rotate icon and "TURN YOUR IPAD SIDEWAYS", and disappears in landscape (FR21, UX-DR14)

**Given** the app was installed to the home screen and opened once
**When** the iPad is offline
**Then** the app opens and plays, served from the service worker cache (FR22)
**And** a newly deployed version activates on the next launch, never mid-session (AD-16)

## Epic 2: Shape your sounds and keep your work

Shape every sound (row Mute/Level/Decay, deep knobs in the sound panel), hat choke, pattern length, Empty grid and the groove picker; work survives closing the app, corrupt saves and newer saves.

### Story 2.1: Mute, Level and Decay on every row

As a beginner,
I want to mute, turn up or shorten any sound right on its row while the beat plays,
So that I can shape the groove live without hunting for settings.

**Acceptance Criteria:**

**Given** each of the 12 rows
**When** the screen renders
**Then** the row ends with an M toggle, a LVL mini knob and a DCY mini knob, all always visible (FR9, UX-DR9)

**Given** the M toggle
**When** the user taps it
**Then** `toggleMute` flips that sound's project-wide Mute (AD-6), the sound goes silent from the next unscheduled hit, and the row's steps drop to 35 % opacity (UX-DR4)

**Given** a LVL or DCY knob
**When** it is dragged during playback
**Then** `setKnob` writes the normalized 0–1 value for that sound on the playing pad, and the change is heard from the next unscheduled hit (FR9, FR11, AD-9)
**And** the drag binds to its pad on pointer-down and keeps writing to that pad until pointer-up, even if the playing pad changes mid-drag (FR11)

**Given** a touch device (coarse pointer)
**When** the grid renders
**Then** LVL and DCY appear as the shared `Fader` component (a thin vertical mini-fader sized for a finger, with the same props as `Knob`), and the layout still fits 1180×820 without scrolling (UX-DR3, NFR2)

**Given** Vitest
**When** the action tests run
**Then** `setKnob` clamps values to 0–1, writes only to the target pad's sound, and keys data by `SoundId`

### Story 2.2: Click a sound to hear and shape it

As a beginner,
I want to click a sound's name to hear it and see its special knobs,
So that I can turn a short Detroit kick into a long Berlin rumble.

**Acceptance Criteria:**

**Given** a sound name on any row
**When** the user clicks it
**Then** `unlockAudio()` runs, the sound plays once through its normal voice (cutting or being cut like any hit), ignoring Mute, and the preview is never recorded or exported (FR10, AD-10)
**And** `focusSound` moves the soft row tint to that row

**Given** the focused sound
**When** the sound panel renders
**Then** it shows the sound's name in large type in its color with a color bar, and only its deep knobs from the registry, as large `Knob`s with lowercase end labels (e.g. KICK: TUNE "low … high", ATTACK "soft … click", DRIVE "clean … distorted")
**And** one-knob sounds (e.g. RIMSHOT) show a single left-aligned knob with no placeholders, the panel keeps its size, and Level and Decay never appear in it (UX-DR10)

**Given** a deep knob
**When** it is dragged during playback
**Then** `setKnob` updates that sound on the playing pad, the change is audible from the next unscheduled hit, and the pointer-down pad binding from Story 2.1 applies (FR11)
**And** the engine parameter tables map every deep knob across the full `sounds.md` range, e.g. Kick Drive from clean to distorted, with output still capped by the limiter (NFR5, NFR8)

### Story 2.3: Closed hat cuts off the open hat

As a beginner,
I want the closed hat to cut off a ringing open hat, and to see why,
So that hat patterns sound like a real drum machine.

**Acceptance Criteria:**

**Given** an open hat is ringing
**When** a closed hat hit is scheduled
**Then** the open hat fades out over 2–5 ms at that hit's time, using the choke relation from the registry (FR8, AD-8)

**Given** the grid
**When** it renders
**Then** a visible bracket line joins the CLOSED HAT and OPEN HAT labels (FR8, UX-DR9, AD-14)

**Given** the engine code
**When** the choke is implemented
**Then** it lives in the voice code that takes a `BaseAudioContext`, not in the clock or the UI, so any future offline render behaves identically (AD-10)

### Story 2.4: Pattern length per pad

As a beginner,
I want to make a pad shorter than 16 steps,
So that I can build tighter, looping grooves.

**Acceptance Criteria:**

**Given** the LENGTH stepper (− / value / +)
**When** the user taps − or +
**Then** `setLength` changes the playing pad's length within 1–16, and − is disabled at 1 and + at 16 (FR7, UX-DR7)

**Given** a pad with length L < 16
**When** it plays
**Then** it plays step `barStep mod L` and restarts at every 16-step downbeat (AD-17)
**And** steps beyond L are kept, shown at 25 % opacity, can't be toggled, and don't play (FR7, UX-DR4)

**Given** a length change during playback
**When** it happens mid-bar
**Then** already-scheduled hits are unchanged and the new length applies from the next unscheduled step (AD-5)

### Story 2.5: Empty grid and the groove picker

As a beginner,
I want to clear the pad or load any classic groove with one button,
So that I can start fresh or learn from a Detroit or Berlin classic.

**Acceptance Criteria:**

**Given** EMPTY GRID
**When** it is tapped
**Then** `emptyGrid` clears the playing pad's steps and accent lane and keeps its length and sound settings (FR3)

**Given** GROOVES
**When** it is tapped
**Then** a centered overlay opens over the dimmed main screen with DETROIT and BERLIN columns of 6 compact cards each (name, BPM, a 16-step kick/hat preview strip, a preview-play button and LOAD), plus a CLOSE button, with all 12 cards visible without scrolling (FR4, UX-DR11)

**Given** a card's preview-play button
**When** it is tapped
**Then** that groove plays through the engine without changing the project. Starting another preview, CLOSE, or LOAD stops it.

**Given** a card's LOAD button
**When** it is tapped
**Then** `loadGroove` replaces the playing pad with the groove's pattern and sets project Tempo and Swing to the groove's values, the overlay closes, and the main screen reflects the change (FR4, AD-6)

### Story 2.6: Your work is saved automatically

As a beginner,
I want my beat to still be there when I come back,
So that I never lose work and never need a Save button.

**Acceptance Criteria:**

**Given** any project change
**When** about 1 s passes with no further change
**Then** the project is written to IndexedDB as one `SavedProject` record (the type is introduced here) with `schemaVersion`, excluding transient state (transport, `queuedPad`, any take still being recorded) (FR2, AD-12)
**And** the previous successfully written record is kept as "previous good" (AD-20)

**Given** the app starts
**When** a saved record exists
**Then** the upgrade steps in `src/domain/migrations/` run in order and the restored project appears exactly as left, including pads, sound settings, Tempo, Swing, Accent, Mute and focus
**And** without a record, the first-launch project from Story 1.2 loads

**Given** app start
**When** the platform supports it
**Then** `navigator.storage.persist()` is requested once (AD-20)

**Given** Vitest
**When** the migration tests run
**Then** a fixture of every past `schemaVersion` upgrades to the current shape (only v1 exists at first, and the test harness is in place)

### Story 2.7: Safe against broken or newer saves

As a beginner,
I want the app never to wipe my only project by accident,
So that a glitch or an old tab can't destroy my work.

**Acceptance Criteria:**

**Given** the saved record can't be read or parsed
**When** the app starts
**Then** the raw record is copied to a backup key first, the previous-good record (or the first-launch project) loads, the status line shows a plain amber message, and the unreadable record is never overwritten by autosave (FR23, AD-20)

**Given** a saved record with a newer `schemaVersion` than this code knows
**When** the app starts
**Then** the project opens read-only (autosave off) and the status line asks the user to reload for the new version (FR23)

**Given** the app is open in two tabs or windows
**When** both are running
**Then** only the tab holding the Web Locks single-writer lock autosaves; the other shows a status-line message and doesn't write (FR23)

**Given** Vitest
**When** the load tests run with a fake IndexedDB
**Then** corrupt, newer-version and missing records each follow the rules above

## Epic 3: Perform and record a song

Switch between 16 pads live on the next bar, record a take with REC, play it back with PLAY TAKE, follow the bar counter and see take markers.

### Story 3.1: Switch pads live on the next bar

As a beginner,
I want to tap another pad while the beat plays and have it start exactly on the next bar,
So that I can perform a track like on real hardware.

**Acceptance Criteria:**

**Given** playback is running (`playingPattern`)
**When** the user taps a different pad mid-bar
**Then** `queuePattern` stores it as the transient `queuedPad`, and the pad blinks with the 600 ms queue animation until it starts (FR14, UX-DR5)
**And** tapping another pad before then replaces the pending one

**Given** a queued pad
**When** the engine schedules step 0 of the next bar
**Then** it locks in the switch, plays the new pad from that downbeat, and emits `patternStarted { bar, pad, at }`
**And** `src/main.ts` (the only wiring point) dispatches `commitSwitch`, which sets `playingPad` and clears `queuedPad`; only `commitSwitch` changes `playingPad` (AD-5, AD-6, AD-19)
**And** a pad queued after that step 0 was scheduled waits for the following downbeat (AD-17)

**Given** the transport is `stopped`
**When** the user taps a pad
**Then** it becomes the playing pad immediately, with no queue (FR14, AD-18)

**Given** the playing pad changes
**When** the screen updates
**Then** the grid, row knobs and sound panel show the new pad's steps and sound settings, while Tempo, Swing, Accent and Mute stay the same (CAP-6, AD-6)
**And** pads with steps (within their length) show the dot (FR14)

**Given** Vitest with a fake clock
**When** scheduler tests run
**Then** a switch queued mid-bar starts exactly at the next downbeat's audio time, and a switch queued inside the lookahead window of step 0 lands one bar later

### Story 3.2: Record a take

As a beginner,
I want to press REC and perform pad switches that get remembered as my song,
So that I can build a full track without any arranging screen.

**Acceptance Criteria:**

**Given** the REC button (an outlined red circle)
**When** it is tapped while stopped or playing a pattern
**Then** the transport enters `recording` at the next downbeat (starting playback if needed), the button becomes a filled red "REC" pill, and the app frame gets a 3 px record-red border (FR15, AD-18, UX-DR6, UX-DR12)
**And** the in-progress take starts with `switches[0] = { bar: 0, pad: playingPad }`, using the `Take` type `{ lengthBars ≤ 256, switches: { bar, pad }[] }` introduced here, and the save-file version and an upgrade step are added for the new field (AD-7, AD-12)

**Given** recording is running
**When** a queued pad starts on a downbeat
**Then** `{ bar, pad }` is appended only if the pad actually changed (AD-7)
**And** knob, Tempo, Swing and Mute changes are not recorded (FR15)

**Given** the bar counter `BAR nnn/256` in the top bar
**When** recording runs
**Then** it lights up and counts completed bars; otherwise it stays visible but dim (FR17)

**Given** recording
**When** the user taps STOP or bar 256 completes
**Then** the take ends at the last completed bar and the transport goes to `stopped` (FR15)
**And** `commitTake` replaces the previous take only if at least one bar was completed; otherwise the old take is kept

**Given** a committed take
**When** the pads render
**Then** every pad the take uses shows a "T" corner badge (FR18, UX-DR5, AD-14)
**And** the take is included in autosave (AD-12)

**Given** Vitest
**When** take tests run
**Then** they cover the first-switch entry, no entry for an unchanged pad, auto-stop at 256 bars, and a zero-bar take not replacing an existing one

### Story 3.3: Play the take back

As a beginner,
I want to press PLAY TAKE and hear my recorded song from the start,
So that I can listen to the whole track I performed.

**Acceptance Criteria:**

**Given** the PLAY TAKE button
**When** there is no committed take, or recording is running
**Then** it is shown dimmed and disabled (FR16, UX-DR6)

**Given** a committed take and the transport `stopped`
**When** PLAY TAKE is tapped
**Then** the transport enters `playingTake`, `planHits(project, take, …)` drives playback from bar 0, the pad switches happen on the recorded bars, and each switch emits `patternStarted` and lights the playing pad (FR16, AD-17, AD-18)
**And** playback uses the pads' current contents and current Tempo, Swing, Accent and Mute (AD-7)
**And** the bar counter shows the position

**Given** take playback
**When** the take's last bar ends, or STOP is tapped
**Then** the transport returns to `stopped`

**Given** take playback
**When** the user taps any pad
**Then** nothing happens (FR16)

**Given** Vitest
**When** `planHits` is called with a take
**Then** it returns each bar's hits from the pad the take names for that bar, and none after `lengthBars`

## Epic 4: Export your song

Turn the take into a WAV with EXPORT then SAVE WAV, shared on iPad or downloaded on laptop.

### Story 4.1: Render the take to a WAV file

As a beginner,
I want EXPORT to turn my recorded song into an audio file,
So that the track can leave the app.

**Acceptance Criteria:**

**Given** the EXPORT button
**When** there is no committed take, or recording is running
**Then** it is disabled (FR19, AD-18)

**Given** a committed take
**When** EXPORT is tapped
**Then** the project and take are deep-frozen at that moment, and later edits don't affect the render (AD-10)
**And** the button shows "RENDERING nn%" with an in-button progress bar that updates as chunks finish (UX-DR6)

**Given** the render
**When** it runs
**Then** `src/engine/render.ts` uses the same `planHits`, voice and output-chain code as live playback on an `OfflineAudioContext` (AD-10, AD-17)
**And** it renders in 32-bar chunks, each with 2 s of discarded pre-roll so ringing sounds carry across chunk edges, and streams them into a 48 kHz / 24-bit stereo WAV Blob (NFR12)
**And** the total length is `lengthBars × 16` steps at the current Tempo plus a 2 s tail

**Given** the same take rendered twice
**When** the two WAVs are compared
**Then** they are sample-identical, thanks to noise seeded per `(soundId, bar, step)` (NFR4)
**And** a Vitest case checks the WAV header (RIFF, 48 kHz, 24-bit, 2 channels) and the duration formula

**Given** a 256-bar take at 60 BPM on the test iPad (10th generation, A14)
**When** it is exported
**Then** the render finishes without the tab crashing or reloading (NFR12). This is verified on the device and recorded in the story notes.
**And** if rendering fails, the status line shows a plain message and the button returns to EXPORT

### Story 4.2: Save or share the WAV

As a beginner,
I want to send my finished song to Files, AirDrop or a download folder,
So that I can keep it and play it anywhere.

**Acceptance Criteria:**

**Given** a finished render
**When** the button updates
**Then** it reads "SAVE WAV" with a share icon (FR19, UX-DR6)

**Given** SAVE WAV on a device where `navigator.canShare({ files })` is true (e.g. iPad)
**When** it is tapped
**Then** `navigator.share` opens the share sheet with the WAV inside that fresh tap (FR19, AD-18)

**Given** a device without file sharing (e.g. most desktops), or a share that fails
**When** SAVE WAV is tapped
**Then** the WAV downloads through an `<a download>` Blob link with a clear name (e.g. `drummer-take-YYYYMMDD-HHMM.wav`)

**Given** a saved or cancelled share
**When** the step completes
**Then** the button returns to EXPORT and the rendered Blob is released
**And** any project edit after rendering also returns the button to EXPORT, so a stale file is never offered
