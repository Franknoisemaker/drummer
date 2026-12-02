---
id: SPEC-techno-drum-machine
companions:
  - layout.md
  - sounds.md
  - grooves.md
  - audio-engine.md
  - ../../planning-artifacts/architecture/architecture-drummer-2026-11-28/ARCHITECTURE-SPINE.md
  - ../../../docs/ui-design/drummer_design_system.md
sources: [../../forge/techno-drum-machine/forged-idea.md]
---

> **Canonical contract.** This SPEC and the files in `companions:` are the complete, preservation-validated contract for what to build, test, and validate. Source documents listed in frontmatter are for traceability — consult them only if you need narrative rationale or prose color this contract intentionally omits.

# Techno Drum Machine

## Why

This is a vision to realize. The owner wants their own drum machine for classic Detroit and Berlin techno. It should have an 808/909-style sound but be an original design that is easy and fun for someone who has never used a drum machine. It's a personal project, so other apps on the market don't matter. Every trade-off is settled in favour of a beginner who learns by clicking and hearing sound immediately.

## Capabilities

- **CAP-1**
  - **intent:** On first launch the user finds 12 classic grooves ready on pads 1–12; later launches pick up where they left off.
  - **success:** A fresh install plays pad 1's groove, at that groove's Tempo and Swing, after a single Play press. After the user changes the pattern, closes the app and reopens it, the changed pattern is restored. A save that can't be read is never overwritten, and the status line reports it.
- **CAP-2**
  - **intent:** The user can start from an empty grid or load a classic groove, each with one visible button.
  - **success:** Each takes one click from the main screen. The groove picker offers all 12 Detroit and Berlin grooves. Loading one replaces the playing pad and sets Tempo and Swing to the groove's values. Empty grid clears the playing pad's steps and accents and keeps its sound settings.
- **CAP-3**
  - **intent:** The user programs a pattern of 1–16 steps for 12 sounds (Kick, Snare, Clap, Rimshot, Closed hat, Open hat, Low/Mid/High tom, Crash, Ride, Cowbell), plus a visible Accent lane.
  - **success:** Toggling any step during playback is heard on the next loop. Accented steps play louder and brighter. A closed hat cuts off a ringing open hat. A pad shorter than 16 steps restarts on every bar, and its steps beyond the length are dimmed.
- **CAP-4**
  - **intent:** The user shapes each sound. Mute, Level and Decay are always visible on every row. Clicking a sound's name plays it and shows its deep knobs (`sounds.md`) in a single sound panel.
  - **success:** All 12 rows' Mute, Level and Decay can be changed during playback without selecting anything first. Clicking a sound's name plays it and swaps the panel to that sound. Knob changes apply to the playing pad. The Kick can go from a short click to a 2 s distorted rumble.
- **CAP-5**
  - **intent:** The user controls the groove with always-visible Tempo (60–200 BPM), Swing (50–75%), Accent, Pattern length and Play/Stop.
  - **success:** Each control is on the main screen with no navigation, and a change to it is audible during playback. Tempo, Swing and Accent stay the same across pattern switches.
- **CAP-6**
  - **intent:** The user switches between 16 pattern pads during playback, and the switch happens at the next bar.
  - **success:** Pressing a pad mid-bar marks it as queued, and it starts exactly on the next 16-step downbeat. Each pad keeps its own steps and sound settings.
- **CAP-7**
  - **intent:** The user records live pattern switching as a take of up to 256 bars and plays it back as the song with a separate PLAY TAKE control.
  - **success:**
    - Pressing REC starts the take at the next downbeat. STOP, or reaching bar 256, ends it.
    - PLAY TAKE reproduces the same switches on the same bars, and a visible bar counter shows the position.
    - A new recording replaces the old take only after at least one full bar.
    - Playback uses the pads' current contents, and the pads the take uses show a marker.
- **CAP-8**
  - **intent:** The same app runs on a laptop/desktop with a mouse and on an iPad in landscape with touch, installable to the iPad home screen.
  - **success:** On both, every control is visible without scrolling and CAP-1 to CAP-7 and CAP-9 work. On iPad the per-row Level and Decay work as touch faders. Portrait shows a rotate-to-landscape overlay.
- **CAP-9**
  - **intent:** The user exports the take as an audio file with the visible Export button.
  - **success:** The first tap renders the take with visible progress. The button then becomes SAVE WAV, which shares the file (iPad) or downloads it (laptop). The file is a 48 kHz, 24-bit stereo WAV that sounds the same as playback. Export is disabled while recording or when there's no take.

## Constraints

- No hidden functions: no button combinations, shift layers, modes, keyboard shortcuts, long-press or double-click. Each control does one visible thing.
- Every automatic behaviour has a visible cue: the choke link line, the dot showing a pad has steps, the queued-pad blink, the take marker, and dimmed steps beyond the pattern length.
- Every control appears exactly once on screen. The sound panel never repeats Level or Decay.
- Focus is a selection, not a mode. The sound panel names the focused sound in large text and uses its row color, and the row is highlighted.
- Every sound's knob range covers both Detroit and Berlin. There is no style mode. Style comes from the knobs and the grooves.
- Sound and workflow are 808/909-style, but the design is original: not a Roland replica, and no Roland names or samples.
- All 12 sounds are generated in code, with no samples. Rendering is deterministic, so an export matches playback.
- A bar is always 16 steps at the project Tempo.
- Each pad owns its steps, accent lane, length and all sound knob values. Tempo, Swing, Accent amount and Mute apply to the whole project.
- A take records only pattern switches, never knob or Tempo moves.
- The mix never clips harshly. The master output ends in a soft clipper and a limiter at −1 dBFS.
- One visible status line reports blocked audio, the silent switch, Bluetooth latency and storage problems.
- Built for someone with no drum-machine knowledge. Each knob has plain-word labels at both ends of its range.
- Everything fits on screen without scrolling on both target devices (`layout.md`). The UI follows the Stitch design (`docs/ui-design/`). Where the spec and Stitch differ, flag it; don't pick silently.
- Architecture decisions AD-1 to AD-20 in `ARCHITECTURE-SPINE.md` are binding.

## Non-goals

- Fill-in, flam, triplets/scale and A/B pattern variation.
- A step-list song arranger or step-by-step editing of a take. Takes are fixed by recording again.
- MIDI and sync with other gear in v1.
- Multiple projects, saving or opening project files, and sync between devices. There is one autosaved project per device.
- Phone support and iPad portrait use.
- Competing in the market.

## Success signal

- A beginner with no instructions opens the app on a laptop or an iPad, hears a groove after one click, and changes it. They then record a take that switches between at least 3 patterns, play it back with PLAY TAKE, and export it as a WAV file that sounds the same as playback, all without needing any hidden function.

## Assumptions

- Kick is the focused sound on first launch.
- Swing defaults to 50% (straight).
- Mute applies to the whole project, so a muted sound stays muted across pattern switches.
- The minimum supported iPadOS is 17.
- The status line sits under the pattern pads and reads READY when nothing needs attention.

## Open Questions

- What is the GitHub repo name? It sets the app's web address (the Vite `base` path).
