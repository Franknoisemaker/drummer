# Layout

The screen layout ("B+") is locked. Everything on it is visible at once, with no scrolling, on a laptop (about 1440×900) and on an iPad in landscape. The visual source of truth is the Stitch export in `docs/ui-design/`.

```
+------------------------------------------------------------------------------------------+
| [PLAY] [REC●] [PLAY TAKE] BAR 012/256 [EXPORT]  TEMPO( ) SWING( ) ACCENT( ) LENGTH [16] [EMPTY][GROOVES] |  top bar
+-----------+------------------------------------------------------------------------------+
| PATTERNS  |      1  2  3  4 | 5  6  7  8 | 9 ...  16        M  LVL DEC                    |
| [01][02]  | KICK ▣  □  □  □ | ▣  □  □  □ | ...             [M] ( ) ( )                   |
| [03][04]  | SNARE□  □  □  □ | ▣  □  □  □ | ...             [M] ( ) ( )                   |
|  ...      | ... 12 sound rows                                                              |
| [15][16]  | ACCENT lane (13th row)                                                         |
| 4×4 pads  +------------------------------------------------------------------------------+
| STATUS:   | ▌KICK (row color)   deep knobs only, e.g. TUNE( ) ATTACK( ) DRIVE( )            |  sound panel
| READY     |   plain-word range ends, e.g. "soft … click"                                   |
+-----------+------------------------------------------------------------------------------+
```

## Zones

| Zone | Contents | Rule |
|---|---|---|
| Top bar | Play/Stop, Record, Play take, bar counter (out of 256), Export, Tempo, Swing, Accent, Pattern length, Empty grid, Grooves | Always visible |
| Pattern pads | 16 pads in a 4×4 block | The playing pad is solid. A queued pad blinks until the next bar. A pad that holds steps shows a dot. A pad used by the recorded take shows a take marker. |
| Status line | One line under the pads | Reads READY when nothing needs attention. Otherwise shows one plain message: audio blocked (tap to start), silent switch on, Bluetooth headphones add delay, or a storage problem. |
| Grid | 12 sound rows plus an Accent lane, 16 steps | Each row ends with Mute, Level and Decay. A visible link line joins the Closed hat and Open hat rows to show the choke. Steps beyond the pattern length are dimmed and can't be toggled. |
| Sound panel | Deep knobs for the focused sound | Never includes Level or Decay. Linked to its row by a big name, the row's color and a row highlight. |

## Transport controls

| Control | Does | Disabled when |
|---|---|---|
| PLAY / STOP | PLAY loops the playing pad. STOP stops anything that is playing or recording. | never |
| REC | Starts recording at the next downbeat (and starts playback if stopped). Press STOP to end. Recording stops by itself at bar 256. | while the take is playing |
| PLAY TAKE | Plays the recorded take from bar 1 and stops at its end. While it plays, pad presses are ignored. | no take, or while recording |
| EXPORT → SAVE WAV | The first tap renders the take and shows progress. The button then reads SAVE WAV; tapping it opens the share sheet or downloads the file. | no take, or while recording |

## States

- **Recording:** the Record button turns red, the whole frame gets a red border, and the bar counter lights up.
- **Playing the take:** PLAY TAKE is lit, and the pads light up as the take switches between them.
- **Exporting:** the Export button shows render progress, then turns into SAVE WAV.
- **Clicking a sound name:** plays the sound once and focuses it in the sound panel.

## Touch (iPad)

The same layout is used. The per-row Level and Decay become vertical mini-faders, and the steps shrink to about 32px. In portrait, a full-screen overlay asks you to rotate to landscape.
