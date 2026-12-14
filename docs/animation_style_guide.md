# Canvas animation style guide

Every setting and feature used to make the character-animation reels in `canvas/`. Follow it so reels look like one series; improve it when you find something better, and update this file in the same commit.

First reel made with it: `canvas/reels/5am-routine/` ("My 5 AM morning routine: expectation vs reality").

![Storyboard of the 5 AM routine reel](img/5am_routine_storyboard.png)

## 1. How it works

1. A reel is one HTML file with a 1080x1920 `<canvas>`. Every frame is drawn by plain 2D canvas code.
2. The whole picture is a **pure function of time**: `renderFrame(t)` draws the frame at `t` seconds. No `Date.now()`, no `Math.random()` (use `rnd(seed)`), no state carried between frames. This is what makes renders repeatable and lets any frame be inspected on its own.
3. `canvas/render.js` opens the file in headless Chrome, calls `renderFrame(f / 30)` for each frame, and pipes JPEG frames into ffmpeg.
4. The soundtrack is synthesized by a Node script (`audio.js` in the reel folder) using `canvas/lib/synth.js`, with event times typed in to match the scene timeline.

Opening `reel.html` in Chrome plays a live looping preview.

## 2. Setup and commands

Needs Node (built and tested with v24), Google Chrome or Chromium, and network access to the npm registry (the ffmpeg binary comes from the `@ffmpeg-installer/ffmpeg` package, so no system ffmpeg is needed).

```bash
cd canvas
npm install
npm run build:5am                                  # audio + both videos for the 5 AM reel

# or step by step
node reels/5am-routine/audio.js                    # music + sound effects -> out/audio.wav
node render.js reels/5am-routine                   # -> out/reel.mp4
node render.js reels/5am-routine --silent          # -> out/reel_silent.mp4

# inspection while building
node render.js reels/5am-routine sheet 0.3,2.9,6,9.8,13.6   # contact sheet -> out/sheet.png
node render.js reels/5am-routine frame 10.95                # one full-size frame -> out/frame.png
```

`out/` is ignored by git. Copy finished videos to the repo's `output/` folder.

Machine notes:

- Chrome is found automatically on macOS, Linux and Windows default paths. Otherwise set `CHROME_PATH`.
- `ffmpeg-static` failed to install on the Mac this was built on (its download from GitHub timed out). `@ffmpeg-installer/ffmpeg` ships the binary inside the npm package and worked.
- **Fonts.** Text uses "Arial Rounded MT Bold" where it exists (macOS). Elsewhere it falls back to Fredoka Bold, which is bundled in `canvas/lib/font-fallback.js` (SIL Open Font License, text in `canvas/lib/fonts/OFL.txt`). Add `--fallback-font` to any render command to force the bundled font and see what other machines produce. Layout was checked with both fonts.
- **Emoji** are drawn with the system colour-emoji font (Apple Color Emoji on macOS). On Linux install one, for example `fonts-noto-color-emoji`, or they will be missing or monochrome. The glyphs look different between systems. Not tested on Linux yet.

## 3. Output settings

| Setting | Value |
|---|---|
| Frame size | 1080 x 1920 (9:16) |
| Frame rate | 30 fps |
| Video codec | H.264 High profile, `libx264 -preset slow -crf 16`, `yuv420p`, BT.709, TV range |
| Frame transport | Canvas to JPEG quality 0.95, piped to ffmpeg (`image2pipe`) |
| Audio codec | AAC 192 kb/s, 44.1 kHz stereo |
| Container | MP4 with `+faststart` |
| Length of reel 01 | 20.0 s, 600 frames, about 6.8 MB, renders in about 12 s |

## 4. Layout and safe zones

Instagram covers the top and bottom of a reel with its own interface, and crops to 4:5 in the feed and on the profile grid.

| Band (y in px) | Use |
|---|---|
| 0 to 250 | Background only. Covered by the Reels header. |
| 305 | Small format badge (centre y), for example "EXPECTATION ✨" |
| 478 | Caption pill (centre y), one or two lines |
| 640 to 1500 | The action: character, props, stickers |
| about 1500 | Lowest point for a call-to-action sticker |
| 1500 to 1920 | Background only. Covered by the username, caption and audio label. |

Keep anything important between x = 60 and x = 1020, and away from the bottom-right corner where the like/comment/share buttons sit. The 4:5 crop keeps y = 285 to 1635.

## 5. Look

Flat vector cartoon: solid fills, thick dark outlines, no gradients on characters, soft gradients only in skies and walls.

| Token | Value | Used for |
|---|---|---|
| Ink | `#2a2140` | Every outline, text colour, drop shadows. Never pure black. |
| Outline width | 7 to 8 px (6 on small props) | All shapes |
| Sticker shadow | Solid ink copy offset 10 px down | Pills, bubbles, stickers |
| Mascot body / shade / belly | `#7FE0C3` / `#58C4A5` / `#C2F5E4` | The blob |
| Leaf | `#5AD06E` | Sprout on the head |
| Sunny yellow | `#FFD23F` | "Expectation" badge, stars, call-to-action stickers |
| Alert red | `#FF4D5E` | "Reality" badge, alarm clock, headband |
| Sticker dark / LED green | `#2f2a52` / `#8CFFB5` | Digital readouts (clock, km counter, screen time) |
| Success green | `#8CFFB5` | "WORKOUT COMPLETE" stamp |

Room palettes (`ROOM` in `kit.js`): `night` (indigo and violet, pink blanket), `morning` (peach and cream, warm wood), `dull` (grey-blue, used for "reality" scenes together with `vignette(0.3)`). The mascot keeps its bright colours in every room so it always reads first.

Colour carries the story: saturated and warm for the fantasy, grey and dim for the reality.

## 6. Text components (in `kit.js`)

| Function | What it draws |
|---|---|
| `pill(text, cx, cy, opts)` | Rounded sticker with outlined box and solid shadow. Wraps to `maxW`. Options: `size` 58, `maxW` 820, `bg`, `fg`, `scale`, `rot`, `padX` 38, `padY` 26, `radius` 36. |
| `caption(text, lt, t0, opts)` | The standard top caption: a `pill` at (540, 478), size 54, `maxW` 930, popping in at local time `t0` over 0.28 s. Use `\n` to choose the line break. |
| `bigText(text, cx, cy, opts)` | Title lettering with a thick outline and offset shadow. `fitW` shrinks the font to fit a width. Used for "EXPECTATION", "REALITY", "z", "!". |
| `bubble(fullText, shownWords, x, yBottom, w, opts)` | Speech bubble with a tail. Lays out the full text once, then reveals `shownWords` words, so the bubble does not jump while "typing". |
| `emoji(ch, x, y, size, rot, alpha)` | A colour emoji as a prop. |
| `star4(x, y, r, rot, fill, alpha)` | Four-point sparkle. |
| `sayCaption(t, id, t0, opts)` (in `karaoke.js`) | Word-synced narration caption: the exact spoken words from `words.js`, the current word lit. See the Voiceover section. |

Rules that worked: one idea per caption, at most two lines, at least 50 px type, always on a pill or with an outline so it survives any background. Check every caption on a contact sheet because wrapping surprises you (an emoji dropping to its own line was the most common bug).

## 7. The mascot: `drawBlob(options)`

An original gumdrop-shaped creature with a leaf sprout, about 300 px wide and 300 px tall at scale 1 (the sprout adds about 65 px). `x, y` is the point between its feet.

| Option | Values | Notes |
|---|---|---|
| `s`, `sx`, `sy`, `rot` | numbers | Overall scale, squash and stretch, rotation in radians |
| `eyes` | `open`, `sparkle`, `happy`, `calm`, `tired`, `wide` | `happy` is the upward arc, `calm` the closed sleeping arc, `tired` adds half lids and eye bags |
| `mouth` | `smile`, `open`, `flat`, `frown`, `o`, `wavy` | Alternate `open` and `smile` with `Math.sin(lt * 26) > 0` to make it talk |
| `lookX`, `lookY` | px | Pupil offset for `open`, `tired`, `wide` |
| `armL`, `armR` | radians | 0 is straight out sideways, positive is up. Default -0.9 (hanging). 1.15 is a cheer. |
| `arms`, `legs` | booleans | Turn off when a blanket or custom limb replaces them |
| `legPhase` | radians or `null` | Run cycle. `lt * 15` with a body bob of `Math.abs(Math.sin(lt * 15)) * 30` px reads as jogging. |
| `sit` | boolean | Draws the feet in front for a seated or meditating pose |
| `sprout` | radians | Leaf sway. `Math.sin(lt * 3) * 0.2` idle, up to 1.5 for a full droop. |
| `headband`, `flap` | boolean, radians | Red sports headband with flapping tails |
| `blush` | 0 to 1 | Cheek opacity, default 0.55 |
| `color`, `shade`, `belly` | hex | Recolour for other characters |

Custom limbs (the stretchy snooze arm, the hand holding the phone) are drawn in the scene with `limb(x1, y1, x2, y2, width, color, ctrlX, ctrlY)`, which draws an outlined rounded stroke, straight or curved.

Poses already worked out against the bedroom set (`BX = 120`, `BY = 1300`, `BW = 820`, floor line `FLOOR = 1385`):

- Sitting up in bed: `x: BX + 450, y: BY - 28, s: 1.05, legs: false`, then `bedFront(mode, 0)` on top.
- Lying asleep: `x: BX + 520, y: BY - 168, s: 0.85, rot: -Math.PI / 2, arms: false, legs: false`, then `bedFront(mode, 1)` for the blanket hump.

Draw order for a bed scene: `bgRoom`, `bedBack`, the blob, `bedFront`.

## 8. Motion

Easing helpers: `eOut`, `eIn`, `eInOut` (cubic), `eBack` (overshoot), `prog(t, a, b)` (0 to 1 progress between two times), `pop(lt, t0, d)` (overshoot pop starting at `t0`), `lerp`, `clamp`.

| Move | Recipe used in reel 01 |
|---|---|
| Sticker or caption appears | Scale 0 to 1 with `pop`, 0.25 to 0.3 s |
| Idle breathing | `sy: 1 + Math.sin(lt * 5) * 0.012` |
| Jump | Parabola `4u(1 - u) * height`, then two smaller bounces; on each landing squash `sy - 14%`, `sx + 12%` for about 0.09 s |
| Float | `Math.sin(lt * 2.6) * 20` px, shadow shrinking as it rises |
| Title slam | Scale 3.2 to 1 in 0.12 s, white flash for 0.07 s, screen shake fading over 0.35 s |
| Record-scratch freeze | Previous scene frozen in greyscale, jittered, with shifted glitch strips, for 0.2 s |
| Melt | `sx` 1 to 1.42 and `sy` 1 to 0.44 over 0.65 s with a decaying wobble |
| Counter running up | Number driven by `eInOut(prog(...))`, readout pulses when it lands |
| Background life | Twinkling stars, drifting clouds, parallax hills, speed lines, dust puffs. Something should move in every scene. |

Scene transitions are set per scene with `tr` (and optional `td` seconds): `push` (slide left, 0.22 s), `circle` (iris open), `up` (previous scene slides up and away), `fade`. No `tr` is a hard cut, used for the punchline.

Pacing: 2.0 to 2.6 s per scene, a hook in the first 2.4 s, and the last scene matches the first so the reel loops.

## 9. Structure of a reel file

```html
<canvas id="c" width="1080" height="1920"></canvas>
<script src="../../lib/font-fallback.js"></script>
<script src="../../lib/kit.js"></script>
<script>
'use strict';
function sIntro(lt) {            // lt = seconds since this scene started
  bgRoom('night', { t: lt });
  drawBlob({ x: 540, y: 1300, eyes: 'happy' });
  caption('Hello', lt);
}
const SC = [
  { a: 0, b: 2.4, f: sIntro },
  { a: 2.4, b: 5.0, f: sNext, tr: 'push' },
];
startReel(SC, 5.0);
</script>
```

To start a new reel: copy `canvas/reels/5am-routine/` to a new folder, replace the scene functions and the `SC` list, add `npm` scripts for it in `canvas/package.json`, and rewrite `audio.js` for the new timeline.

Props that currently live inside the 5 AM reel and are worth moving into `kit.js` when a second reel needs them: `alarmClock`, `shoe`, `cloud`, the phone, the digital readout sticker, the `badge`.

## 10. Audio

`canvas/lib/synth.js` is a small synthesizer: `tone` (sine, triangle, square, tuba, reed, bell, with glide, vibrato, decay and pan), filtered `noise`, and ready-made `kick`, `snare`, `hat`, `pluck`, `chime`, `blip`, `popSfx`, `whoosh`. `S.write(file)` soft-clips, fades the last 0.3 s so loops do not click, normalises and writes a WAV.

What reel 01 uses:

| Part | Sound |
|---|---|
| Night scenes (start and end) | Music-box arpeggio in C over a soft drone, the same at both ends so the loop is seamless |
| Character "talking" | One short rising `blip` per word, timed to the word reveal |
| Expectation | 120 BPM, C / F / G, one bar per 2-second scene, so scene changes land on bar lines |
| Punchline | Three-stab record scratch at 9.2 s, sub drop and tritone tuba stab at 9.4 s |
| Reality | Lazy oom-pah at about 92 BPM in C minor, each note sagging in pitch |
| Effects | Alarm beeps between snoozes, a "bonk" on each slap, pops for emoji, slide whistle for the melt, a chime for the stamp |

Music, sound effects and voice are separate parts of each reel's `audio.js`, mixed into one track. Sync is by construction: the times in `audio.js` are copied from the scene timeline, so when you retime a scene, retime its sounds. The owner does not want separate no-music exports any more; one finished mp4 per reel goes in `output/`.

### Voiceover

`canvas/lib/voice.js` makes the narration clips and `synth.mixWav` places them and ducks the music under them.

- **Use neural voices, not the macOS ones.** The built-in `say` voices (Daniel, Samantha, Whisper) sound robotic; the owner rejected them. Pass a voice id such as `en-US-ChristopherNeural` and optional per-line `rate: '-10%'`, `pitch: '-4Hz'`. These go through Microsoft's free online voice service (the `edge-tts` tool): only the narration text is sent. It is an unofficial route, so treat it as fine for experiments and check the terms before relying on it for paid work.
- **Voices the owner chose:** horror = Christopher, William (`en-AU-WilliamMultilingualNeural`) or Sonia (`en-GB-SoniaNeural`), always; explainers = Aria, Andrew or Brian; kids = Ana (child voice), Maisie or Emma. Devotional and anything with Indian names = **en-IN-PrabhatNeural** (Indian English; the US voices mispronounce Indian words); Tamil = **ta-IN-ValluvarNeural**, captions via `canvas/lib/font-tamil.js`. After generating clips, run `./.venv-tts/bin/python tools/check_voice.py reels/<name> [--lang ta --model medium]` and respell the spoken text (never the captions) until every Indian word is heard correctly. Listen to them with `voice-samples/make_samples.py` (writes a page of play buttons).
- **ASMR voices (local Piper, owner's picks 2026-12-12):** `voice: 'piper:en_GB-cori-high'` with `asmr: true` is the primary one (slow, calm, low treble, a touch of room echo, average level -22 dB so it sits quietly), and `piper:en_GB-jenny_dioco-medium` is the second (plain, or also with `asmr: true`). Other line options: `speaker`, `lengthScale` (bigger = slower; ASMR default 1.4), `noiseScale` (smaller = calmer; ASMR default 0.3). Example: `{ id: 'a1', text: 'Take a gentle breath in...', voice: 'piper:en_GB-cori-high', asmr: true }`. Piper runs offline, so nothing is sent anywhere. Setup, once, from `canvas/`: `python3 -m venv .venv-piper && ./.venv-piper/bin/pip install -r requirements-piper.txt && bash tools/get-piper-voices.sh`. The voice models are large and stay out of git; clips are cached in `vo-cache/` like the online ones, so rebuilding a reel needs neither. Samples of 14 Piper voices: `voice-samples/make_piper_samples.py`. For the other reels the owner is happy with the existing online voices.
- **ASMR notes:** Piper cannot truly whisper; the "soft" treatment is low-passed, slow and quiet. Real ASMR also relies on layered close sounds (tapping, brushing, rain, page turns): `canvas/lib/synth.js` can make soft noise textures, and music should be minimal or absent, so check the no-music mix first.
- **Setup once** (from `canvas/`): `python3 -m venv .venv-tts && ./.venv-tts/bin/pip install -r requirements-tts.txt`.
- **Clips are cached in git.** Each reel keeps `vo-cache/<id>.<hash>.mp3`, committed. A rebuild reuses them, so it needs no network and always gives the same narration (caption times stay valid). Changing a line's text, voice, rate or pitch fetches only that clip again.
- **On screen = spoken (owner's rule since the first reel: "read aloud the text showing on the screen").** Narration captions show exactly the spoken words, lit word by word as the voice says them, with `canvas/lib/karaoke.js`:
  1. In `voice.js` keep `LINES = [{ id, text, say? }]` (`text` = the on-screen words with correct spelling, `say` = a phonetic respelling only where the voice needs one) and add `module.exports.LINES = LINES`.
  2. After `voice.js`, run `./.venv-tts/bin/python tools/word_times.py reels/<name>` (Tamil: `--lang ta`, medium model, about 2 minutes). It aligns Whisper's word timestamps to the known script letter by letter and writes `reels/<name>/words.js` (committed, so renders need no Whisper). It prints a match score per line: 1.00 means every letter of the script was found. Rerun it after any voice change.
  3. In `reel.html` load `../../lib/karaoke.js` after `kit.js`, then `words.js`, and in each scene call `sayCaption(lt, id, 0.3, { y, style, until: sceneLength - 0.1 })`. Styles: `pill` (white card, house look, yellow marker behind the spoken word), `outline` (no card, for busy bright art) and `glass` (dark card with a gold edge, for night and devotional scenes). `preview: true` shows the hook line at frame 0. Long lines shrink, then page. `sayAt(id, 'word')` gives the time a word is spoken, to land visual beats on it. Demo and sheet: `canvas/brand/karaoke-demo/`, `docs/img/brand/karaoke_captions.png`.
  4. Labels, big numbers and titles can still be on screen, as long as they agree with the narration and do not repeat a whole narration sentence.
- **Voice level readout.** In voice reels `audio.js` prints `voice is N dB above music+effects while speaking`. Keep it at 14 dB or more; the voiced reels measured on 2026-12-14 sit at 16 to 19 dB. Their finished mp4s measure -12.8 to -15.4 LUFS integrated with peaks of -0.8 to -1.5 dBFS (`ffmpeg -i reel.mp4 -af ebur128=peak=true -f null -`).
- **Timing follows the clips.** Scene length = 0.3 s lead + clip length + 0.3 to 0.5 s tail. Neural clips have a little silence at the start, so measure where speech really begins (`ffmpeg -af silencedetect=n=-35dB`) before setting caption and word-reveal times. After changing a voice, print `durs.json` and retime the scenes.
- **Why voice can sound unclear, and what the kit does about it.** (1) The free service only returns 24 kHz, 48 kbps mono mp3, which is thin and dull: `voice.js` adds a high-pass at 90 Hz, a presence boost at 3 kHz and a little air above 6.5 kHz, evens out the level with a compressor, then measures each clip and applies the exact gain that brings its average to -17 dB RMS (limiter at 0.85). (2) Putting the voice through the same soft clipper as music and effects distorted loud syllables: in voice reels `synth.write` now soft-clips only the music and effects, ducks them, adds the clean voice, and limits the sum. (3) Music competing with speech: the default duck is 0.3 (about -10 dB under speech); pass `{ duck: 0.22 }` for a deeper dip. (4) Very sharp sounds (the horror knocks) can overshoot when encoded to AAC, so pass `{ peak: 0.7 }` to `write` for extra headroom and check the mp4's `max_volume` is below -1 dB. The remaining ceiling is the service's source quality: for clearer voices use a paid service (key kept out of the repo) or local Piper voices.
- No one can listen from inside a Claude session: write that a human still has to play it.

Measured levels of reel 01: mean -16.5 dB, peak -1.0 dB (with music).

## 11. Checking your work

A Claude session can see still frames but cannot watch motion or hear sound, so:

1. Render a contact sheet of two or three moments per scene and look at it. Fix overlaps and wrapping.
2. Render one full-size frame of anything that looked doubtful at thumbnail size.
3. Render the video, then confirm with ffmpeg: duration, 1080x1920, 30 fps, an audio stream, and loudness (`-af volumedetect`).
4. After changing `kit.js`, re-render the existing reels and compare contact sheets before and after.
5. Write in `docs/session_notes.md` that the motion and sound still need a human to play them.

Known quirk: frames are identical from run to run except on the "REALITY" title card, where a few frames differ slightly between runs. The cause has not been investigated; it is not visible.

## 12. Reel 01 timeline

| Time (s) | Scene | Function |
|---|---|---|
| 0 to 2.4 | Hook: "Me at 11:47 PM: Tomorrow I'm waking up at 5 AM. New me." | `sHook` |
| 2.4 to 3.2 | "EXPECTATION" title card | `sExpCard` |
| 3.2 to 5.2 | Leaps out of bed at 5:00 | `sE1` |
| 5.2 to 7.2 | 10 km run before sunrise | `sE2` |
| 7.2 to 9.2 | Levitating meditation with orbiting health food | `sE3` |
| 9.2 to 10.0 | Glitch freeze, "REALITY" slams in | `sRealCard` |
| 10.0 to 12.6 | Snoozes the alarm six times, 5:00 becomes 10:47 | `sR1` |
| 12.6 to 15.2 | "Just 5 minutes" on the phone becomes 3 h 42 m | `sR2` |
| 15.2 to 17.4 | Puts on one shoe, melts, "WORKOUT COMPLETE" | `sR3` |
| 17.4 to 20.0 | "Me that night: Okay but TOMORROW." plus share prompt | `sEnd` |

## 13. Where it could be better

- No mouth shapes for speech beyond open and closed, and no side or three-quarter view of the mascot.
- Only one character. A second one (recoloured blob, different sprout) would allow dialogue skits.
- Motion blur and camera moves (zoom, pan) are not in the kit yet.
- The music is simple chiptune. A richer synth, or a voiceover from the `reel/` pipeline's Piper setup, would lift it.
- No automatic test that a kit change left old reels unchanged; it is a manual contact-sheet comparison.
