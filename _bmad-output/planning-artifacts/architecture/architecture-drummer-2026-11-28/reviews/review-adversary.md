---
reviewer: adversary
target: ../ARCHITECTURE-SPINE.md
date: 2026-12-01
method: construct pairs of units that each obey every AD literally but build incompatibly
---

# Adversarial review — drummer architecture spine

**Verdict:** The layering, data-ownership table and registry rules are sound. But the spine never defines its central time unit (the **bar**), never gives `playingPad`/`queuedPad` a single owner, and leaves the take's start, stop and end semantics open. Two teams following every AD to the letter would ship a clock, a recorder and an exporter that disagree about when bars start, which pad is playing and how long the take is. Persistence has three ways to silently lose data. Nothing here needs a redesign; it needs about 15 tightened rules.

Severity key: **Critical** means the units won't fit together or user data is lost. **High** means visible, user-facing disagreement (wrong bar, wrong pad, export ≠ playback). **Medium** means divergence a test would catch late. **Low** means polish or ambiguity.

---

## A. Time and bar semantics

### H1 — "Bar" is undefined once Pattern length < 16 — **Critical**
- **Pair:** *engine/clock* vs *engine/render* (and the *take recorder*).
- **How both obey the ADs:** AD-6 puts length (1–16) on each pad. AD-4 schedules "pattern switches and take bars" but never says how long a bar is. Clock team: a bar is the playing pad's length (a 7-step pad gives 7-step bars, as on most hardware). Render team: a bar is 16 steps at Tempo, so the duration is `lengthBars × 16 × stepDur`. A take recorded on a 7-step pad then exports at a different length, with switches on different downbeats. AD-10's "one code path" covers voices and mix only, not bar arithmetic.
- **Also undefined:** whether a 7-step pad restarts on every bar downbeat (truncating to 7+7+2) or runs free (polymeter); and which step index Swing parity uses (pad-local or bar-global). A 7-step loop flips its off-beats every cycle.
- **Rule fix (new AD-4a):** *A bar is always 16 sixteenth-steps at the current Tempo, regardless of pad length. A pad of length L plays local step `barStep mod L`, restarting at every bar downbeat. Swing applies to odd `barStep` values (the bar-global index), not to local steps.*

### H2 — Live scheduler and export render each implement step timing — **High**
- **Pair:** *engine/clock.ts* (lookahead loop) vs *engine/render.ts* (offline).
- **How both obey the ADs:** AD-10 shares only "voice and mix code". Each side computes step times, swing offsets, accent flags, choke and the same-voice cut on its own. Small differences (swing rounding, whether a choke is applied at schedule time or in the voice, the length-wrap rule from H1) mean the export doesn't match playback, against CAP-9.
- **Rule fix (tighten AD-10):** *One pure function `planHits(project, take|null, fromBar/Step, toTime) → Hit[]` (time, sound, accent, settings snapshot) is the only producer of hits. The live clock calls it per lookahead window and the render calls it for the whole take. Neither computes timing itself.*

### H3 — Queue during the lookahead window / last step — **High**
- **Pair:** *UI pad component* (calls `queuePattern`) vs *engine clock* (has already scheduled the next downbeat up to ~100 ms ahead).
- **How both obey the ADs:** CAP-6 says the switch is "exactly on the next downbeat". A tap 50 ms before the downbeat arrives after that downbeat's hits were scheduled with the old pad. Engine A plays a mixed first beat (some old-pad, some new-pad hits). Engine B defers to the bar after. The UI blinks for one bar in one build and for two in the other.
- **Also undefined:** a second pad tapped while one is queued (replace or ignore?), queuing the pad that is already playing (cancel or no-op?), and pad taps while stopped.
- **Rule fix (new AD-4b):** *A switch binds at the moment the engine schedules a bar's step 0. A queue arriving later takes the following downbeat, and the queued pad keeps blinking until then. A new queue replaces a pending one. Queuing the playing pad cancels the queue. While stopped, a pad tap sets `playingPad` immediately.*

### H4 — Mid-bar edits: length change, Tempo change, step toggles — **Medium**
- **Pair:** *Length control* vs *clock*; *Tempo control* vs *clock*.
- **How both obey the ADs:** AD-5 says changes are "heard on the next scheduled hit". If length drops from 16 to 8 while the playhead is on step 11, clock A wraps at once (via `mod`), clock B finishes to step 16 first, and clock C stops dead until the downbeat. For Tempo, A recomputes the remainder of the bar, while B rescales already-scheduled lookahead hits (cancelling nodes).
- **Rule fix (tighten AD-5):** *Already-scheduled hits are never cancelled or moved. Every project change applies from the first step not yet scheduled. Length changes use the H1 `mod` rule, and a Tempo change only alters step duration from that step on.*

### H5 — Engine state published at schedule time vs audible time — **Medium**
- **Pair:** *engine `{step, bar, playingPad, queuedPad}` publisher* vs *UI playhead/pad/bar counter*.
- **How both obey the ADs:** AD-4 says the engine "publishes" and the UI "only displays". If the engine publishes when it schedules, the playhead and pad flip about 100 ms early (plus Bluetooth latency). If the UI then smooths with rAF, it adds a second timing model.
- **Rule fix (tighten AD-4):** *Every published position carries its audio time `at`. The UI shows the latest entry with `at ≤ ctx.currentTime - outputLatency`. `patternStarted` events carry `at` too.*

---

## B. Ownership of `playingPad` / `queuedPad`

### H6 — Two owners of `playingPad`, no owner for `queuedPad` — **Critical**
- **Pair:** *store/domain* (AD-6: "the project stores … the playing pad"; AD-3 names `queuePattern` as an action) vs *engine* (AD-4: "the engine publishes `{ … playingPad, queuedPad }`").
- **How both obey the ADs:** Team A keeps `queuedPad` in `Project` (it is set by an action), so it is autosaved. After a reload a pad is "queued" with nothing playing. Team B treats the engine's published `playingPad` as the truth for display, while row controls edit `project.playingPad` (AD-6). These two values diverge for about 100 ms on every switch, and permanently if the event that drives the store-side update is missed. No AD names the action that sets `playingPad` when a switch happens.
- **Circularity:** to schedule the new bar's hits, the engine needs the new pad **before** the store has processed `patternStarted`. So it either keeps a private copy (against the intent of AD-5) or reads a stale `project.playingPad` and plays one bar of the wrong pad.
- **Rule fix (new AD-5a):** *`queuedPad` lives in `Project` but is transient: it isn't persisted and is cleared on load. When the engine binds a downbeat (H3), it decides the pad from `project.queuedPad` (or from the take on playback) and emits `patternStarted {bar, pad, at}`. The store applies `commitSwitch(pad)`, which sets `playingPad` and clears `queuedPad`. Until then the engine schedules from its own bound bar→pad map, which is the engine's only allowed private state. The engine's published `playingPad` is display-only and must equal `project.playingPad` once the event has been applied.*

### H7 — Who subscribes to engine events? The diagram forbids every candidate — **High**
- **Pair:** *store* (AD-5: "the store turns those events into actions") vs *import diagram* (there is no `store → engine` arrow, and AD-2 says the engine never imports the store).
- **How both obey the ADs:** for the store to subscribe it must import the engine, which is banned. So a UI component does the wiring. Then `recordSwitch` only happens while that component is mounted, and two components (top bar and pads) may both subscribe, recording each switch twice.
- **Rule fix (tighten AD-2):** *A single composition root `src/main.ts` (allowed to import every layer) creates the AudioContext via platform, constructs the engine with `getProject`, and wires engine events to store methods exactly once. Components never subscribe to engine events.*

### H8 — Edit target while a pad is queued or a take is playing back — **High**
- **Pair:** *sound panel / row faders* (AD-6: edit the **playing** pad) vs *take playback* (engine switches pads every few bars).
- **How both obey the ADs:** during take playback, a user dragging Kick Decay has the target pad change mid-drag at a switch. The first half of the gesture writes pad 3 and the second half writes pad 7, with the fader jumping. If a pad is queued, edits land on the outgoing pad and seem to vanish when the queued pad starts. Clicking a sound name to preview it uses settings from whichever "playing pad" that unit chose (H6).
- **Rule fix (tighten AD-6):** *The edit target is `project.playingPad` when the action is dispatched. A continuous gesture (fader drag) binds its pad on pointer-down and keeps writing that pad until pointer-up. Preview uses `playingPad`'s settings and ignores Mute (and that is documented as visible behaviour).*

---

## C. Take recording and playback

### H9 — The take's start, initial pad, end and partial bar are undefined — **Critical**
- **Pair:** *recording story* (`startTake`, `recordSwitch`) vs *playback/export story* (reads `Take`).
- **How both obey the ADs:**
  - **Start:** recorder A starts bar 0 at the REC press (mid-bar), B at the next downbeat, and C requires transport to be running. Does REC start the transport?
  - **Initial pad:** `recordSwitch` only fires on `patternStarted`. If the take begins on pad 2 and no switch happens in bar 0, `switches` has no entry for bar 0. Playback A then plays `playingPad` at playback time, and B plays pad 0.
  - **Switch emission:** is `patternStarted` sent every bar or only on a change? One recorder logs 256 entries, the other logs 3. Both satisfy "playback reproduces the switches".
  - **End:** on Stop, is `lengthBars` the completed bars or completed bars plus the partial one? At bar 256, does recording auto-stop, does the transport stop, or does it keep looping? Is a queued-but-unstarted switch at stop time kept?
  - **Replace:** AD-7 says "starting a recording replaces the take". Is the old take wiped at the REC press (so an accidental REC then Stop destroys it) or on the first committed bar?
- **Rule fix (tighten AD-7):** *Recording begins at the next downbeat after REC (starting the transport if stopped) with `switches[0] = {bar:0, pad: playingPad}`. A switch is recorded only when the pad changes. Stop or reaching bar 256 ends the take at the last **completed** bar. If that is 0, the previous take is kept. The old take is replaced only when the new one commits at least 1 bar. Pending queues at Stop are discarded.*

### H10 — Play has two meanings and there is no take-playback control — **High**
- **Pair:** *top-bar Play* vs *take playback*. The layout shows only PLAY, REC, the bar counter and EXPORT.
- **How both obey the ADs:** CAP-7 wants "play the take back as the song", and AD-14 demands one visible control per action. Team A makes Play loop the playing pad. Team B makes Play play the take when one exists. Neither defines where the take starts, what happens at the take's end (stop or loop), whether pad taps are allowed during take playback, or what the bar counter shows outside a take.
- **Rule fix (new AD-7a, needs a product decision):** *Transport has explicit modes: `pattern`, `recording`, `takePlayback`. Each is entered by exactly one visible control. Take playback starts at bar 0, stops at `lengthBars`, ignores pad taps (pads disabled), and drives `playingPad` via `commitSwitch`. The bar counter shows the take position only in `recording`/`takePlayback`, and shows `---/256` otherwise.*

### H11 — Tempo and settings during a take, and export bar timing — **Medium**
- **Pair:** *recorder* vs *export render*.
- **How both obey the ADs:** AD-7 says settings are live-linked and knob moves aren't recorded. So a take performed with a Tempo ride from 125 to 135 BPM exports at whatever Tempo is current at export time. That is consistent but surprising; it is accepted only if stated. The worse case: export reads `getProject()` lazily during an async render while the user keeps editing, so the WAV mixes two project states. Also `loadGroove` during a take rewrites Tempo and Swing for the whole take, after the fact.
- **Rule fix (tighten AD-7/AD-10):** *Export deep-freezes the project at click time and renders from that snapshot. The duration is `lengthBars × 16 × 60/(4·Tempo)` plus a fixed release tail (e.g. 2 s, cut at the limiter). Export is disabled while recording or when there's no take. Tempo/Swing/Mute/knob changes during a take are explicitly not recorded (UI shows this).*

---

## D. Data shapes

### H12 — Step/settings arrays indexed by row order vs sound id — **High**
- **Pair:** *domain types/persistence* vs *engine parameter tables* (both "take sounds from the registry", AD-8).
- **How both obey the ADs:** the domain stores `steps: boolean[12][16]` by registry order, while the engine keys `Record<SoundId, Params>`. Both read AD-8. If the registry order is ever edited (say, swapping Crash and Ride rows), every saved pattern silently remaps. No migration fires, because nobody bumped `schemaVersion`.
- **Rule fix (tighten AD-8/AD-12):** *Persisted and in-memory per-sound data is keyed by `SoundId`, never by index. Row order lives only in the registry. Any change to the registry's ids or knob keys requires a `schemaVersion` bump and a migration.*

### H13 — Knob defaults and groove/empty shapes have no owner — **Medium**
- **Pair:** *grooves.ts* vs *emptyGrid action* vs *migrations*.
- **How both obey the ADs:** grooves "set their own knob settings" (grooves.md). One author writes a full `Pattern`, another writes partial overrides. `emptyGrid`: team A clears steps and accent only; team B also resets knobs to defaults and length to 16. A migration that adds a deep knob needs a default value, and no AD says where defaults live. First launch sets Tempo from pad 1 (AD-12), while `loadGroove` sets Tempo **and** Swing (AD-6), so Swing at first launch is ambiguous (50% default or pad 1's swing?). The Accent amount default and initial mute state are unspecified.
- **Rule fix (tighten AD-8/AD-6/AD-12):** *The registry holds each knob's default normalized value, including Level and Decay. A `Groove` is `{ pattern: Pattern (complete), tempo, swing }`. `emptyGrid` clears steps and accent only and keeps length and knobs. First launch applies pad 1's Tempo **and** Swing, all unmuted, with Accent amount at its registry default.*

### H14 — Steps beyond the pattern length — **Low**
- **Pair:** *Length control* vs *grid / pad "holds steps" dot*.
- **How both obey the ADs:** shrinking 16→8 may keep steps 9–16 (and restore them when length grows back) or delete them. The pad dot may count hidden steps or not. Can `toggleStep` write beyond length?
- **Rule fix:** *Steps beyond `length` are kept but not played or toggleable (shown dimmed). The pad dot counts only steps within `length`.*

### H15 — The store hands the engine a reactive proxy — **Medium**
- **Pair:** *store (Svelte runes `$state`)* vs *engine (AD-2: never imports Svelte)*.
- **How both obey the ADs:** `getProject()` returns a deep `$state` proxy. The engine imports nothing from Svelte, yet every scheduling pass reads through proxies (GC and CPU on an A12 iPad, inside the audio scheduling hot path). Another store author uses `$state.raw` with immutable replacement. The two differ in performance and in mutation safety.
- **Rule fix (tighten AD-3):** *The store holds the project as `$state.raw` with immutable replacement and structural sharing. `getProject()` returns that plain frozen object.*

---

## E. Persistence and migration

### H16 — An unreadable record is overwritten 1 s later — **Critical**
- **Pair:** *load path* (AD-12: unreadable means first-launch project) vs *autosave* (AD-12: save about 1 s after any change).
- **How both obey the ADs:** a record that fails a migration (a bug) or parsing loads the defaults, and the first fader touch overwrites the user's only project. AD-12 itself causes the data loss.
- **Rule fix (tighten AD-12):** *If a record exists but fails to load or migrate, it is copied to a `backup-<timestamp>` key before anything is saved, and a visible status says so (Errors convention). Autosave never overwrites a record it couldn't read.*

### H17 — Newer schema read by older code, and two tabs writing — **High**
- **Pair:** *service worker update* (AD-16: new version on **next** launch) vs *migrations* (AD-12: upgrade only).
- **How both obey the ADs:** on a laptop, tab 1 runs v2 (it saved `schemaVersion: 3` after an update) and tab 2 still runs v1 code. v1 sees an unknown version: it treats it as unreadable and resets (H16), or loads it blindly and autosaves a v1-shaped record over it. Independently of versions, two tabs on the same origin both autosave, so the last writer wins with no warning.
- **Rule fix (tighten AD-12):** *A record with `schemaVersion` greater than the code's version is never written to. The app shows "update available — reload" and goes read-only. A Web Locks or BroadcastChannel single-writer lock makes a second tab read-only with a visible notice.*

### H18 — What gets persisted: transient and session state — **Medium**
- **Pair:** *autosave (whole `Project`)* vs *recording story*.
- **How both obey the ADs:** `Project` holds "the take" (AD-6). If the in-progress take is written into it at each `recordSwitch`, an iPad backgrounded or killed mid-take reloads with a half-written take that has no `lengthBars`, or a `queuedPad`, or a "recording" flag. One team saves only on commit, another saves continuously.
- **Rule fix (tighten AD-12):** *The persisted shape is an explicit `SavedProject` type that excludes transport mode, `queuedPad` and any in-progress take. A take enters `Project` only when it commits (H9).*

---

## F. Platform and timing edge cases

### H19 — Background recording vs the timer-driven lookahead loop — **Medium**
- **Pair:** *audio-engine.md* ("recording keeps running … when the tab is in the background") vs *AD-4* (a lookahead loop of about 100 ms, implicitly driven by `setTimeout`).
- **How both obey the ADs:** Chromium throttles background timers to 1 s or more, so a 100 ms lookahead starves and drops hits. AD-4 bans timers only for things "that make sound", so a timer-driven scheduler is legal and breaks. iPad Safari suspends audio in the background anyway, so the requirement can't be met there.
- **Rule fix (tighten AD-4):** *The scheduler tick runs from a dedicated Worker timer. When the document is hidden, the lookahead grows to ≥1.5 s. On iPad, backgrounding during a take ends the take at the last completed bar (H9) with a visible notice.*

### H20 — Live and export sample rates, and noise determinism — **Low**
- **Pair:** *live voices at the device rate (44.1 kHz)* vs *export at 48 kHz*.
- **How both obey the ADs:** a seeded RNG fills a noise buffer of N samples at each rate. The two rates give the same sequence but a different spectrum and length. A voice that starts noise at a random offset per hit breaks determinism, while one that starts at offset 0 doesn't. Both are "seeded".
- **Rule fix (tighten AD-10):** *Noise buffers are built once per context from a fixed seed, with length defined in seconds. Every hit starts its noise at offset 0 (or at an offset derived purely from the hit index). The export is accepted as matching if it is perceptually identical, not bit-identical, across sample rates.*

### H21 — Preview vs a running voice, and Mute — **Low**
- **Pair:** *sound-name click preview* (AD-13) vs *one voice per sound* (AD-10).
- **How both obey the ADs:** a preview during playback cuts the row's sequenced hit (or the reverse). A muted row's preview may sound in one build and stay silent in another.
- **Rule fix:** *Preview goes through the same per-sound voice (it cuts and is cut normally), bypasses Mute, and is never recorded or exported.*

---

## Summary table

| # | Hole | Severity | Closing rule (short) |
|---|---|---|---|
| H1 | Bar length undefined with length < 16 | Critical | Bar = 16 steps at Tempo; pad plays `barStep mod L`; swing on bar-global index |
| H6 | `playingPad` has two owners; `queuedPad` has none | Critical | Engine binds pad at downbeat; store `commitSwitch`; `queuedPad` transient |
| H9 | Take start, initial pad, end, partial bar, replace | Critical | Start at next downbeat with switch[0]; record on change; end at last complete bar; replace on commit |
| H16 | Unreadable save overwritten by autosave | Critical | Back up the unreadable record, show status, never overwrite unread |
| H2 | Live and render each compute timing | High | Single pure `planHits()` used by both |
| H3 | Queue inside the lookahead window | High | Switch binds when step 0 is scheduled; late queue goes to the next bar |
| H7 | No legal subscriber for engine events | High | Composition root `main.ts` wires once |
| H8 | Edit target moves during take playback | High | Gesture binds its pad on pointer-down |
| H10 | Play vs take playback | High | Explicit transport modes, one control each |
| H12 | Index-keyed vs id-keyed per-sound data | High | Key by `SoundId`; registry change requires a migration |
| H17 | Newer schema and multi-tab writes | High | Read-only on a future version; single-writer lock |
| H4, H5, H11, H13, H15, H18, H19 | Mid-bar changes, publish time, export snapshot, defaults, proxies, persisted shape, background | Medium | See sections |
| H14, H20, H21 | Hidden steps, sample rate, preview | Low | See sections |
