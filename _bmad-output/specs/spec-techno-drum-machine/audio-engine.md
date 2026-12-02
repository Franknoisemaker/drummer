# Audio engine requirements

These requirements come from the sound engineer's review. Anyone building the engine needs all of them.

## Timing
- Never trigger sounds from UI timers. Schedule them on the audio clock with roughly 100 ms of lookahead.
- Pattern switches (next bar) and recorded takes are lined up on audio time, not UI time.
- Recording keeps running on the audio clock when the tab is in the background, so it doesn't drift.
- Use one sample-accurate clock for everything, so a MIDI clock output can be added later.

## iPad / Safari
- Audio starts inside a user tap, so Play also unlocks audio.
- The hardware silent switch mutes web audio. Work around it and show a visible hint on screen.
- Bluetooth headphones add 150–250 ms of latency. Takes are safe because switches land on the bar, but tapping in steps feels late. Show a hint about it.
- Test 12 voices with Drive on at once on the test iPad (10th generation, A14). Use precomputed noise buffers and keep the number of audio nodes per hit small.

## Synthesis
- All 12 sounds are generated in code, with no samples. This keeps the design original, makes every knob a real parameter, and lets an export sound exactly like playback.
- Hats and cymbals: a "metal" bank of six square oscillators plus bandpass filters.
- Noise is seeded, so the same take always renders identically.
- Each row is one voice. A new hit cuts the previous one with a 2–5 ms fade-out so there's no click.
- Don't hard-code the sample rate: the device may run at 44.1 kHz or 48 kHz.

## Loudness
- Leave headroom on each voice. Drive comes before Level in the chain.
- Accent adds about +3–4 dB and a little brightness.
- The master output ends in a soft clipper and then a brickwall limiter at −1 dBFS, so a beginner never hears harsh digital clipping.

## Export
- Render the take offline, faster than real time, to a 48 kHz, 24-bit stereo WAV file.
- On iPad, hand the file to the share sheet. On a laptop, download it.
- The 256-bar cap exists because of memory during export on iPad (a 10-minute float buffer is about 230 MB). If the cap is ever raised, render in chunks.
