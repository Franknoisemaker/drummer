---
name: "DRUMMER — Warehouse Techno Drum Machine"
description: "Dark, hardware-inspired, flat UI design system for an approachable Detroit/Berlin techno step sequencer."
---

## Overview

DRUMMER is a dark-warehouse, hardware-inspired drum machine built for total beginners learning classic Detroit and Berlin techno by clicking and hearing. The interface is calm, confident, and tactile without skeuomorphic chrome, bevels, or Roland replica tropes. Every control appears once, in plain sight, with zero hidden menus, zero shift keys, and zero modes.

## Colors

Near-black graphite (`#121214`) grounds the canvas so the 12 muted-but-distinct voice colors read clearly without neon glare. Panels step slightly lighter (`#1B1B1F`) and are separated by crisp hairline dividers (`#2A2A30`). Off-white (`#EDEDED`) handles primary text and active pattern/transport states, while secondary grey (`#8A8A93`) carries inactive labels and knob end-ranges. Record red (`#FF3B30`) is reserved strictly for recording.

```yaml
colors:
  surface: "#121214"
  on-surface: "#EDEDED"
  surface-panel: "#1B1B1F"
  surface-well: "#16161A"
  surface-elevated: "#232329"
  on-surface-variant: "#8A8A93"
  outline: "#2A2A30"
  outline-strong: "#3A3A44"
  primary: "#EDEDED"
  on-primary: "#121214"
  record: "#FF3B30"
  on-record: "#121214"
  accent: "#FFFFFF"
  kick: "#E8553D"
  snare: "#F2A33A"
  clap: "#E9D04A"
  rimshot: "#9BD35A"
  closed-hat: "#4FC59A"
  open-hat: "#3FB8C9"
  low-tom: "#4C8EE6"
  mid-tom: "#6E72E8"
  high-tom: "#9A66E0"
  crash: "#D063C8"
  ride: "#E26A97"
  cowbell: "#C9A27A"
```

## Typography

Labels and controls use **Space Grotesk** in uppercase with generous tracking for crisp hardware legibility. **Instrument Sans** supports any brief helper text, and **Space Mono** with tabular figures renders all numeric readouts (BPM, step numbers `1`–`16`, pattern numbers `01`–`16`, and length `16`).

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: 1.5px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 1px
  headline-sm:
    fontFamily: "Space Grotesk"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 1.2px
  label-lg:
    fontFamily: "Space Grotesk"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.8px
  label-md:
    fontFamily: "Space Grotesk"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.7px
  label-sm:
    fontFamily: "Space Grotesk"
    fontSize: 10px
    fontWeight: 500
    lineHeight: 12px
    letterSpacing: 0.5px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  mono-lg:
    fontFamily: "Space Mono"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Space Mono"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0px
```

## Layout & Spacing

A single-viewport `1440×900` desktop workstation with zero scrolling: a full-width Top Bar above a 2-column main body (left column for the 4×4 Pattern Pads, right/center area stacking the 13-row Step Grid above the focused Sound Panel). Every touch target is at least `32px`. Steps are grouped into 4 blocks of 4 with a slightly wider gap between blocks (`8px` between blocks vs `4px` within a block).

```yaml
spacing:
  gutter-2xs: 4px
  gutter-xs: 8px
  gutter-sm: 12px
  gutter-md: 16px
  gutter-lg: 24px
  page-margin: 16px
```

## Elevation & Depth

Strictly flat hardware surfaces. Hierarchy comes from tonal stepping (`#121214` canvas → `#1B1B1F` panel → `#232329` elevated control) and `1px` hairline dividers (`#2A2A30`), with zero drop shadows, zero gradients, and zero backdrop blur.

## Shapes

Crisp, technical radii: `4px` on step sequencer buttons and mini-badges, `6px` on pattern pads and transport buttons, `8px` on zone panels, and `full` (`9999px`) on rotary knobs and the record indicator.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  full: 9999px
```

## Motion & Micro-interaction

Instant, mechanical feedback. Button presses, step toggles, and row focus transitions resolve in `80ms` with `ease-out`. The queued pattern pad blinks cleanly on a `600ms` cycle.

```yaml
motion:
  state-change:
    duration: 80ms
    delay: 0ms
    timingFunction: ease-out
  pad-queue-blink:
    duration: 600ms
    delay: 0ms
    timingFunction: ease-in-out
```

## Voice & Content Strategy

- **Tone:** Plain, direct, beginner-friendly, zero studio jargon.
- **Capitalisation:** All labels are uppercase, short, plain words (`PLAY`, `TEMPO`, `SWING`, `ACCENT`, `LENGTH`, `EMPTY GRID`, `GROOVES`, `PATTERNS`, `KICK`, `TUNE`, `TONE`, `DRIVE`). Knob end-range labels are lowercase plain-word pairs (`slow … fast`, `straight … shuffled`, `subtle … hard`, `low … high`, `soft … bright`, `clean … distorted`).
- **Restraint:** Every control appears once. No tooltips, no hidden menus, no secondary tabs.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Stepper** → `@components/stepper.html` — `stepper-standard`, `stepper-invalid`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
