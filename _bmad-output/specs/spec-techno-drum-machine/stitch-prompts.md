# Google Stitch prompts: techno drum machine

Run them in order in one Stitch project. Prompt 1 sets the design system and the main screen; each later prompt edits or adds one screen. Use "Web" mode (it's a laptop/iPad app, not a phone app).

---

## Prompt 1: Design system + main screen

```
Design a web app: an original drum machine for classic Detroit and Berlin techno, for a total beginner who learns by clicking and hearing. 808/909-inspired in spirit, but NOT a Roland replica: no Roland colors, logos, fonts, or faceplate imitation.

DESIGN SYSTEM
- Mood: dark warehouse at 3am. Calm, confident, hardware-like, but friendly to beginners.
- Background: near-black graphite (#121214), panels slightly lighter (#1B1B1F), hairline dividers (#2A2A30).
- Text: off-white (#EDEDED), secondary grey (#8A8A93). All labels uppercase, short, plain words.
- Fonts: a condensed grotesk for labels (e.g. Space Grotesk / Archivo Narrow), a monospace for numbers (BPM, step numbers).
- 12 sound row colors, muted but distinct, used as the link between a row and the sound panel: Kick #E8553D, Snare #F2A33A, Clap #E9D04A, Rimshot #9BD35A, Closed hat #4FC59A, Open hat #3FB8C9, Low tom #4C8EE6, Mid tom #6E72E8, High tom #9A66E0, Crash #D063C8, Ride #E26A97, Cowbell #C9A27A. Accent lane is white.
- Record red: #FF3B30, used ONLY for recording.
- Controls: round knobs with a colored value arc and a plain-word label at each end of the range; square step buttons with rounded corners; flat, no skeuomorphic chrome. Minimum touch target 32px.
- Every control appears exactly once. No hidden menus, no shift keys, no modes, no tabs.

MAIN SCREEN (1440×900, everything visible, no scrolling). Four zones:

1. TOP BAR (full width): big PLAY/STOP button, RECORD button (outlined circle), a small monospace bar counter "BAR 000/256" (always visible, dim when not recording), an EXPORT button (download icon + "EXPORT"), knobs TEMPO (128 BPM, range 60–200, "slow … fast"), SWING ("straight … shuffle"), ACCENT ("subtle … hard"), a LENGTH stepper showing 16 (range 1–16), then on the right two buttons: EMPTY GRID and GROOVES.

2. PATTERN PADS (left column): 16 pads in a 4×4 block, numbered 01–16, titled PATTERNS. Pad 01 is solid (playing). Pad 05 has a blinking outline (queued for next bar). Pads 01–12 show a small dot (they come preloaded with classic grooves); pads 13–16 are empty.

3. STEP GRID (center, the hero): 12 sound rows + 1 ACCENT row, 16 steps each, step numbers 1–16 on top, grouped in 4 blocks of 4 with a slightly wider gap between blocks. Each row starts with the sound name as a clickable label in its row color (KICK, SNARE, CLAP, RIMSHOT, CLOSED HAT, OPEN HAT, LOW TOM, MID TOM, HIGH TOM, CRASH, RIDE, COWBELL) and ends with three controls: M (mute toggle), LEVEL mini-knob, DECAY mini-knob. Active steps fill with the row color; inactive steps are dark outlines. Show a classic four-on-the-floor techno groove: kick on 1,5,9,13; clap on 5,13; closed hat on 3,7,11,15; open hat on 11; ride on every odd step; accent on 1 and 9. A vertical playhead highlights step 6 across all rows. The KICK row is highlighted (focused) with a soft background tint in its color. A thin visible link line (bracket) joins the CLOSED HAT and OPEN HAT row labels, showing that the closed hat cuts off the open hat.

4. SOUND PANEL (below the grid): shows only the focused sound. Left: a large "KICK" title in the kick color with a color bar. Right: three big knobs with plain end labels: TUNE ("low … high"), ATTACK ("soft … click"), DRIVE ("clean … distorted"). No level or decay here (those live on the row). Other sounds have 1–3 knobs, so the panel must look right with just one knob too.

App name in the top-left corner, small: "DRUMMER".
```

---

## Prompt 2: Focus another sound

```
Same screen. The user clicked the SNARE name. Move the row highlight to the SNARE row and change the sound panel to: large "SNARE" title in the snare color, knobs TUNE ("low … high"), SNAPPY ("body … noise"), TONE ("dark … bright"). Nothing else changes.
```

## Prompt 2b: One-knob sound

```
Same screen. The user clicked the RIMSHOT name. Move the row highlight to the RIMSHOT row; the sound panel shows a large "RIMSHOT" title in the rimshot color and a single knob TUNE ("low … high"). The panel keeps its size; the single knob sits left-aligned, no empty placeholder knobs.
```

---

## Prompt 3: Recording state

```
Same main screen, now recording a live take. The RECORD button is filled red (#FF3B30) with a "REC" label, and the bar counter lights up reading "BAR 007/256". The whole app frame gets a 3px red border. PLAY shows as active. Pattern pad 03 is playing (solid), pad 04 is queued (blinking outline). Everything else stays the same; no new panels or overlays.
```

---

## Prompt 4: Groove picker

```
Add a GROOVES picker that opens over the main screen when the GROOVES button is pressed: a centered panel with two columns, DETROIT and BERLIN, each listing 6 grooves as compact cards (name, BPM, a tiny 16-step kick/hat preview strip), all 12 visible without scrolling. Detroit: FOUR ON THE FLOOR (124), SHUFFLE HATS (126), ELECTRO COWBELL (128), TRIBAL TOMS (125), DEEP RIDE (122), FAST CLAPS (132). Berlin: STRAIGHT DRIVE (134), RUMBLE (136), HYPNOTIC LOOP (138), INDUSTRIAL STAB (140), DUB SPACE (130), HARD ROLL (145). Each card has a small play-preview button and a LOAD button ("loads into the playing pad"). A clear CLOSE button top-right. Keep the main screen visible but dimmed behind it.
```

---

## Prompt 5: iPad landscape

```
Create the iPad landscape version (1180×820) of the main screen. Same layout and zones, no scrolling. Steps shrink to about 32px. On each row, the LEVEL and DECAY mini-knobs become two thin vertical mini-faders side by side, sized for a finger. Top-bar knobs stay knobs but get larger touch areas.
```

---

## Notes

- Aligned with SPEC.md, sounds.md and grooves.md on 2026-11-28 (Kick Tune/Attack/Drive, Snare Tune/Snappy/Tone, 6+6 grooves, Export button, always-visible bar counter, hat choke link line, pads 01–12 preloaded).
- Groove card names and BPMs are working titles, not locked in grooves.md.
- After regenerating, export HTML/CSS + screenshots into `docs/ui-design/`.
- If Stitch drifts toward a phone layout, start the prompt with "Desktop web app, 1440×900."
- If it adds extra panels, tabs or settings menus, reply: "Remove it. Every control must be visible on the main screen and appear only once."

---

## Prompt 6: Fix deep knobs to match the spec (run once on both screens)

```
Correct the sound panel knob sets on BOTH the desktop and the iPad screen. Each sound gets exactly these deep knobs, with these plain end labels, and nothing else (Level and Decay stay on the row only):
- KICK: TUNE (low … high), ATTACK (soft … click), DRIVE (clean … distorted)
- SNARE: TUNE (low … high), SNAPPY (body … noise), TONE (dark … bright)
- CLAP: SPREAD (tight … loose), TONE (dark … bright)
- RIMSHOT: TUNE (low … high)
- CLOSED HAT: TONE (dark … bright)
- OPEN HAT: TONE (dark … bright)
- LOW TOM, MID TOM, HIGH TOM: TUNE (low … high)
- CRASH: TONE (dark … bright)
- RIDE: TONE (dark … bright)
- COWBELL: TUNE (low … high), TONE (dark … bright)
Remove any PUNCH, SHIMMER or hat TUNE knobs. On the iPad screen, also fill the GROOVES picker with the same 6 Detroit + 6 Berlin grooves as the desktop screen. Swing knob range is 50–75% ("straight … shuffle"). Nothing else changes.
```

---

## Prompt 7: Take playback, export states, status line, take markers, rotate overlay (from the architecture)

```
Update BOTH the desktop and the iPad screen. Keep every existing control; add only these:
1. TOP BAR: add a PLAY TAKE button (play icon + "PLAY TAKE") right after RECORD. Show it disabled (dim) when there is no take.
2. EXPORT has two states: while rendering it shows a thin progress bar inside the button ("RENDERING 42%"); when done the same button reads "SAVE WAV" with a share icon. Show the SAVE WAV state on the desktop screen.
3. STATUS LINE: under the pattern pads, a single line labelled STATUS in label-sm grey, value "READY" in mono. Add a variant on the iPad screen reading "SILENT SWITCH ON — FLIP IT TO HEAR SOUND" in amber (#F2A33A), never record red.
4. TAKE MARKER: pads used by the recorded take show a small "T" corner badge in off-white. Show it on pads 01, 03 and 05.
5. DIMMED STEPS: set LENGTH to 12 on the desktop screen; steps 13–16 in every row are dimmed (25% opacity) and look disabled.
6. Add a separate iPad PORTRAIT frame (820×1180) that shows only a centered overlay: a rotate-device icon and "TURN YOUR IPAD SIDEWAYS" on the dark background.
Nothing else changes. No new menus, tabs or modes.
```
