---
type: architecture-review
target: ../ARCHITECTURE-SPINE.md
lenses: [rubric, reconcile]
reviewed: '2026-12-01'
inputs: [SPEC.md, layout.md, sounds.md, grooves.md, audio-engine.md, .memlog.md]
---

# Review — Rubric + Reconcile: drummer architecture spine

## Verdict

**Strong, but not ready to bind builders yet.** The layering, the store and engine split, the sound registry, normalized values, the shared playback and export code path, and the build and release setup are solid. Every memlog decision except one open question made it into the spine. There are still gaps: the **transport and take state machine** and the **meaning of "bar" when a pad is shorter than 16 steps** are left undecided. `playingPad`/`queuedPad` has **two owners**. The **background-tab timing** requirement is missing. Some quiet requirements were dropped: the **Bluetooth-latency hint**, the visible cue and registry encoding for the choke, the definition of a sound's **default values**, and the **pad-has-steps dot**. The spine also has no **Open Questions** section, so the open question about the take marker got lost.

Severity counts: critical 1 · high 4 · medium 8 · low 7

---

## Part 1 — Rubric

### R1. Divergence points fixed for builders

| # | Sev | Finding | Fix |
|---|---|---|---|
| R1.1 | **critical** | **"Bar" is undefined once pattern length is per pad.** AD-6 makes length (1–16) a per-pad setting. CAP-6 says a switch happens at the "next bar/downbeat", and AD-7 counts take positions in bars. If the playing pad is 7 steps long, it's unclear whether the switch waits for the end of its 7-step loop or the next 16-step bar, and what one "bar" of the take is. The clock, the queue, take recording, take playback, export length and the `BAR nnn/256` counter would each choose differently. | Add an AD: "A bar is always 16 steps at the project tempo. The take counter, switches and export length count these bars. A pad shorter than 16 steps loops inside the bar and restarts at each bar downbeat (or: it keeps phase and wraps freely, but a queued switch still waits for the next 16-step downbeat)." Choose one, and say how swing applies to odd step indexes. |
| R1.2 | high | **No transport and take state machine.** The spine names `startTake` and `recordSwitch`, but doesn't say: how recording starts (REC then Play? REC while playing?), whether the starting pad is recorded as `{bar:0, pad}`, how a take ends (Stop? reaching 256?), what `lengthBars` is set to, how the user chooses between looping the current pad and playing the take ("plays the take back as the song"), what pressing a pad does during take playback, what Play does when stopped with or without a take, and whether a pad press while stopped switches straight away or gets queued. This matters even more because the spec forbids modes: the take-play path needs its own visible control or a clear rule. | Add AD-17 "Transport states": `stopped / playingPattern / recording / playingTake`, with the allowed transitions, which visible control causes each one, the forced `{bar:0, pad}` first switch, auto-stop at 256 bars, `lengthBars = bars elapsed at Stop`, and pad presses during `playingTake` (ignored, or they end take playback). Put the state in the store and the timing in the engine. |
| R1.3 | high | **Two owners for `playingPad`/`queuedPad`.** AD-6 stores "the playing pad" in the project, and AD-3 has a `queuePattern` action. But AD-4 has the engine publish `{step, bar, playingPad, queuedPad}`. That's the "two owners of one field" problem AD-3 says it prevents. | Decide: the project holds `selectedPad` (the pad being edited, persisted) and `queuedPad` (the user's intent). The engine's `patternStarted{bar,pad}` is the only signal that changes `playingPad` (via an action). The engine's published clock carries only `{step, bar}`. Or the reverse, but name a single owner. |
| R1.4 | medium | **No composition root.** `store` can't import `engine`, yet AD-5 says "the store turns engine events into actions". Someone has to build the engine, pass in `getProject`, and subscribe the store to its events. With no owner named, one unit puts this in `App.svelte`, another in a store module, another in `main.ts`. | Name `src/main.ts` (or `src/app/wire.ts`) as the only composition root that builds the engine, store and platform and connects events to actions. Allow it in the import diagram. |
| R1.5 | medium | **Defaults have no home.** The spine doesn't say where a sound's default Level, Decay and deep-knob values live (needed for empty pads 13–16, `emptyGrid` and migrations), or the global defaults (Tempo 128, Swing 50%, Length 16). | Put the default normalized values in the sound registry (AD-8) and the global defaults in `domain/defaults.ts`. State what `emptyGrid` clears: steps and accent only, or knobs too. |
| R1.6 | medium | **Input and control model for knobs and faders isn't fixed.** CAP-8 needs mouse knobs on laptop and vertical touch faders on iPad. With no rule, each unit will invent its own drag direction, sensitivity, wheel support and touch handling. AD-14 forbids double-click, so there's no reset-to-default either. | Convention: one `Knob`/`Fader` primitive built on Pointer Events, with vertical drag, fixed sensitivity, `touch-action:none`, and `user-select:none` to block iOS callouts. All other controls are built from it. |
| R1.7 | medium | **No layout-fit strategy.** "Everything fits without scrolling" on 1440×900 and iPad 1180×820 (with Safari or standalone chrome) needs one approach: fixed design units scaled to the viewport, or breakpoints with `dvh`. Without it, units will size the zones inconsistently. | Add a convention: one grid layout sized in `dvh/dvw` (or scaled from a fixed design size), with two token breakpoints (desktop and iPad landscape) taken from Stitch. |
| R1.8 | low | Choke is hard-coded (AD-10, "the closed hat cuts off the open hat") instead of encoded in the registry. The UI link line and the engine could disagree. | Add `chokes?: SoundId` (or `chokeGroup`) to the registry entry. The engine and the hat-link UI both read it. |

### R2. AD rules enforceable and effective

| # | Sev | Finding | Fix |
|---|---|---|---|
| R2.1 | high | **AD-2 says "the lint config enforces import boundaries", but no linter is in the Stack.** ESLint, an import-boundary plugin and a CI lint step are all missing, so the rule can't be enforced as written. AD-15's "no raw hex" has the same problem. | Add ESLint + `eslint-plugin-boundaries` (or `dependency-cruiser`) to the Stack, add a lint step in `deploy.yml` before build, and add a rule or grep check for hex values in `src/ui/**`. |
| R2.2 | medium | **AD-4 contradicts itself.** "Nothing that makes sound is triggered by setTimeout/setInterval/rAF", yet a lookahead loop has to be woken by some timer. Builders may misread this. | Reword: "The lookahead loop may be woken by a timer, but every sound and switch is *scheduled* at an AudioContext time computed from the clock. The timer only decides when scheduling runs." |
| R2.3 | low | AD-11 "No other gain stage" conflicts with the GainNodes that per-hit envelopes and the 2–5 ms cut fade need. | Reword: "no other *static* gain or makeup stage. Envelope and fade gains inside a voice are allowed." |
| R2.4 | low | AD-12's first-launch rule sets Tempo from pad 1's groove but not Swing. Builders will differ. | "Tempo and Swing from pad 1's groove." |

### R3. Deferred items that could cause divergence

- **Exact sound-design curves** are deferred to the engine tables. That's fine, because AD-9 confines them to one place. No divergence.
- **Automated audio tests** are deferred. Fine, but see R4.2: the deterministic-export claim has no check.
- No deferred item lets two units diverge. **Pass.**

### R4. Spec capability coverage

All of CAP-1 to CAP-9 appear in the map. Gaps inside capabilities:

| # | Sev | Finding | Fix |
|---|---|---|---|
| R4.1 | medium | **CAP-9 with no take.** The spine doesn't say what Export does when no take exists: disabled, export the current pad as N bars, or an error. | Decide it in the transport AD (R1.2). |
| R4.2 | low | CAP-9's "sounds the same as playback" depends on the sample rate (see C3), and there's no check for it. | Add a Vitest unit test that renders a short take twice offline and compares the bytes (determinism), which runs in Node via a mocked or fake OfflineAudioContext, or defer it explicitly. |
| R4.3 | low | CAP-5 lists Pattern length as a top-bar global control, but AD-6 makes it per pad. The spine should say outright that the top-bar Length control edits the playing pad's length, the same way row controls do. | Add to AD-6. |

### R5. Dimensions silent

| # | Sev | Dimension | Finding | Fix |
|---|---|---|---|---|
| R5.1 | **high** | Operations / data durability | No `navigator.storage.persist()` request, and nothing about Safari's 7-day eviction of script-writable storage for **Safari tabs** (home-screen apps are exempt). The only copy of the user's music lives in IndexedDB with no backup or export of the project. One autosaved record that gets corrupted mid-write is also a full loss. | In AD-12, request persistent storage at first gesture, keep a previous-good record (write A/B or keep the last N), and either add a visible "export/import project file" control or explicitly accept the risk under Deferred. |
| R5.2 | medium | Offline / PWA cache | The spine doesn't say whether the app must work fully offline (precache all assets) or what happens to IndexedDB across a schema migration if an old SW serves old code (the SW updates on next launch, so one session runs old code on new data only if a migration has run, which it can't. But an older tab open next to a newer home-screen app is possible). | State "fully offline after first load: precache all build assets". The non-goal on tab and home-screen sync already covers the rest. |
| R5.3 | medium | Open questions | **There is no Open Questions section.** The memlog's open `(question)` about the take-reference marker ("new UI; needs Stitch + layout.md update") and the unnamed repo (Vite `base: /<repo>/`) don't appear. | Add a section listing: take-marker visual (Stitch/layout.md), repo name/Pages path, the bar definition (R1.1) and transport model (R1.2) until decided. |
| R5.4 | low | Environments | There's only production (Pages from `main`). That's acceptable for a personal app, but it should be stated, e.g. "no staging. Device testing via `vite preview --host` on the LAN, which iPad needs HTTPS for SW and install → use a tunnel or `@vitejs/plugin-basic-ssl`". | Add one line to AD-16. |

---

## Part 2 — Reconcile (inputs → spine)

✅ = landed · ⚠️ = partial · ❌ = missing / contradicted

### SPEC.md

| Requirement | Status | Note |
|---|---|---|
| CAP-1 grooves on pads 1–12, resume | ✅ | AD-12 |
| CAP-1 "single Play press plays pad 1" | ⚠️ | Implied. Needs the playing pad set to 0 on first launch (AD-12 sets Kick focus and Tempo, not the pad). |
| CAP-2 one-click Empty and Grooves | ✅ | AD-3, AD-6 |
| CAP-3 heard on next loop | ✅ | AD-5 |
| CAP-3 accent louder + brighter | ✅ | AD-11 |
| CAP-3 hat choke | ✅ | AD-10 (see R1.8) |
| CAP-4 click name plays + focuses | ✅ | AD-13 |
| CAP-4 Kick click → 2 s rumble | ✅ | AD-9 example |
| CAP-5 ranges | ✅ | AD-9 |
| CAP-6 queued pad marked, starts on next downbeat | ⚠️ | Mechanism present. "Downbeat" undefined with per-pad length (R1.1). |
| CAP-7 ≥3 switches reproduced, bar counter, re-record replaces | ⚠️ | Data model and replace present. Start, stop and playback flow missing (R1.2). |
| CAP-8 no scroll, iPad touch faders | ⚠️ | No layout-fit or fader decision (R1.6, R1.7) |
| CAP-9 48k/24-bit WAV, share or download | ✅ | AD-10, platform/share |
| Constraint: no hidden functions | ✅ | AD-14 |
| Constraint: **automatic behaviour gets a visible cue** | ❌ | Neither the choke link line nor the general rule appears. Add to AD-14: "every automatic behaviour (choke, queue, take reference) has a visible cue". |
| Constraint: every control exactly once, the panel never repeats Level/Decay | ⚠️ | AD-14 covers "one visible control" per action. The panel exclusion isn't stated. Add to AD-8: the registry's deep knobs exclude Level and Decay. |
| Constraint: focus is a selection, not a mode (big name, row color, row highlight) | ⚠️ | Focus is stored (AD-6). The visual link is left to Stitch. Acceptable. |
| Constraint: no style mode | ✅ | Implicit (no such state) |
| Constraint: **original design, no Roland names or samples** | ❌ | Not in the spine. Add to the Copy convention: "no Roland product or model names in UI, code identifiers, or groove names". |
| Constraint: samples-free, deterministic | ✅ | AD-10 |
| Constraint: audio-clock scheduling | ✅ | AD-4 |
| Constraint: soft clip + −1 dBFS limiter | ✅ | AD-11 |
| Constraint: plain-word labels both ends | ⚠️ | Covered for sound knobs via the registry. Global controls (Swing "straight … shuffle", Tempo, Accent) have no single source. Put them in the registry or in `domain/globals.ts`. |
| Non-goals (fills, arranger, MIDI, phone) | ✅ | Deferred / scope |
| Assumption: groove loads into the playing pad | ✅ | AD-6 |
| Assumption: Swing default 50% | ❌ | No defaults home (R1.5) |

### layout.md

| Requirement | Status | Note |
|---|---|---|
| Top-bar contents and order | ✅ | Delegated to Stitch (AD-15) |
| Playing pad solid, queued pad blinks | ✅ | Engine clock state (but see R1.3) |
| **Pad that holds steps shows a dot** | ❌ | Not mentioned. It's a derived value, so add a domain selector `padHasSteps(pattern)` so the UI doesn't recompute it in several places. It also has to stay visually distinct from the AD-7 take marker. |
| Hat link line | ❌ | See the visible-cue row above and R1.8 |
| **Recording: red Record button + red frame border** | ⚠️ | No recording state is named (R1.2). |
| Clicking a sound name plays it once and focuses it | ✅ | |
| iPad: vertical mini-faders, ~32 px steps | ⚠️ | R1.6, R1.7 |

### sounds.md

| Requirement | Status | Note |
|---|---|---|
| Deep-knob table, labels | ✅ | AD-8 |
| Kick Decay 40 ms–2 s | ✅ | AD-9 |
| Tempo default 128, Length default 16, Swing 50% | ❌ | R1.5. AD-12 also overrides Tempo with groove 1's value, which is fine but should be stated as the reason. |
| **Swing applies to off-beat 16ths** | ❌ | Not in the spine. Swing math belongs to the engine, but its interaction with odd pattern lengths belongs to the bar decision (R1.1). |
| Accent +3–4 dB + brightness | ✅ | AD-11 |

### grooves.md

| Requirement | Status | Note |
|---|---|---|
| 12 grooves, pads 13–16 empty | ✅ | AD-12, `domain/grooves.ts` |
| Picker offers the same 12 | ✅ | |
| Each groove sets its own Tempo, Swing **and knob settings** | ✅ | AD-6 (knobs per pad, tempo and swing on load) |
| Original patterns, no track copies | ⚠️ | See the Roland/originality row above |
| Note: switching pads does not change Tempo/Swing (project-wide), so pad 12 "140+ BPM" plays at the current tempo after first launch | ⚠️ | This follows from the Option C decision but isn't stated. Add a line to AD-6 so nobody "fixes" it by having pad switches change tempo. |

### audio-engine.md

| Requirement | Status | Note |
|---|---|---|
| Audio-clock scheduling, ~100 ms lookahead | ✅ | AD-4 |
| Switches and takes on audio time | ✅ | AD-4 |
| **Recording keeps running on the audio clock when the tab is in the background** | ❌ | **high.** Main-thread `setTimeout` is throttled to ≥1 s (Chrome intensive throttling: 1 min) in hidden tabs, so a 100 ms lookahead drops notes and late switches. Fix: drive the lookahead tick from a dedicated Worker timer (not throttled the same way), and/or widen the lookahead while `document.hidden`. Add the rule to AD-4, and to the fake-clock tests. |
| One sample-accurate clock (MIDI later) | ✅ | AD-4, Deferred |
| Play unlocks audio in a tap | ✅ | AD-13 |
| Silent-switch workaround + visible hint | ✅ | AD-13 |
| **Bluetooth 150–250 ms latency hint** | ❌ | **high.** Not in the spine. Add it to AD-13 (platform owns the device hints): show a visible hint, possibly triggered by `AudioContext.outputLatency`/`baseLatency` above a threshold where available, otherwise always shown in a status line. |
| A12-era iPad, 12 voices with Drive, precomputed noise, few nodes per hit | ⚠️ | Deferred covers the AudioWorklet fallback. "Precomputed noise buffers" and a per-hit node budget aren't stated as rules. Add to AD-10: noise buffers are built once per context, and each hit makes at most N nodes. |
| "Metal" bank: 6 square oscillators + bandpass for hats and cymbals | ⚠️ | Engine-internal. OK to leave to the companion, but `voices/` would benefit from one shared `metal.ts` so the hat, crash and ride voices don't each build their own. |
| Seeded noise | ✅ | AD-10 |
| One voice per row, 2–5 ms cut fade | ✅ | AD-10 |
| **Don't hard-code the sample rate (44.1 or 48 kHz)** | ❌ | **medium.** AD-10 fixes export at 48 kHz but says nothing about the live context. Seeded noise buffers generated at 44.1 kHz live and at 48 kHz on export aren't sample-identical. Rule: the live context uses the device rate, every buffer and time constant derives from `ctx.sampleRate`, and noise is generated per context from the same seed. "Sounds the same" means perceptually equivalent, not bit-identical. |
| Headroom, Drive before Level | ✅ | AD-11 |
| Soft clipper → brickwall −1 dBFS | ✅ | AD-11 |
| Offline render faster than real time, 48k/24-bit | ✅ | AD-10 |
| Share sheet on iPad, download on laptop | ✅ | platform/share |
| 256-bar cap tied to iPad export memory; chunk if raised | ⚠️ | Cap present (AD-7). The rationale and the "render in chunks if raised" condition are missing. Add to Deferred. |

### .memlog.md decisions

| Decision | Status |
|---|---|
| Spec wins over Stitch; sounds.md wins on deep knobs | ✅ AD-15 |
| Stitch prototype timing not reusable | ✅ AD-4 |
| Design-system stale voice labels (straight…shuffled, soft…bright) | ✅ AD-15 "spec wins" (consider naming the two stale strings) |
| Platform PWA, Svelte 5, create-vite svelte-ts, no SvelteKit | ✅ AD-1, Stack |
| Engine plain TS, no UI imports | ✅ AD-2 |
| Single store, named actions | ✅ AD-3 |
| Engine owns time; writes only via actions | ✅ AD-4/5 (but see R1.3) |
| Take = switches only, live link, pad marker | ✅ AD-7 |
| **(question) Take marker is new UI; needs Stitch + layout.md update** | ❌ Dropped. No Open Questions section (R5.3). |
| Persistence: one doc, ~1 s debounce, migrations, no Save | ✅ AD-12 |
| Non-goal: tab/home-screen sync | ✅ Deferred |
| Hosting: GitHub Pages; **repo has no remote yet** | ⚠️ AD-16 present. The "no remote yet / owner creates it" precondition is missing. |
| Option C ownership; Mute project-wide (assumption) | ✅ AD-6 (the assumption tag on Mute was lost. Mark it as an assumption.) |
| Layering incl. "platform used by store/ui only" | ✅ diagram |
| Normalized knobs, registry, same voice graph, seeded noise, AudioWorklet deferred | ✅ |
| No shortcuts / long-press / double-click | ✅ AD-14 |
| Tokens → Tailwind v4 @theme | ✅ AD-15 |
| PWA standalone landscape, autoUpdate on next launch | ✅ AD-1, AD-16 |
| Vitest domain + fake clock; device listening; browser tests deferred | ✅ |
| Versions (TS 6.0.3 pin, Vitest 5.1, Actions v7/v7/v6/v5/v5) | ✅ Stack |

---

## Prioritized fix list

1. **(critical)** Define "bar" as a fixed 16-step unit and say how short pads loop inside it (R1.1).
2. **(high)** Add a transport and take state-machine AD that covers start, stop, 256 auto-stop, `{bar:0}` first switch, take playback vs pattern loop, and Export with no take (R1.2, R4.1).
3. **(high)** Give `playingPad`/`queuedPad` a single owner (R1.3).
4. **(high)** Background-tab timing (Worker tick) in AD-4, and the Bluetooth-latency hint in AD-13 (Reconcile).
5. **(high)** Add ESLint and a boundaries plugin with a CI step so AD-2 and AD-15 can be enforced (R2.1). Make storage durable: `persist()`, a previous-good record, or accept the risk explicitly (R5.1).
6. **(medium)** Composition root, defaults home, knob/fader input primitive, layout-fit strategy, sample-rate rule, visible-cue rule including the choke in the registry and the pad-has-steps dot, and an Open Questions section.
7. **(low)** No-Roland-names convention, AD-12 Swing, AD-4/AD-11 rewording, the 256-bar rationale and chunking note, and stating that tempo stays fixed across pad switches.
