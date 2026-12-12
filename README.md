# Instagram reel project

Animated, vertical (9:16) Instagram reels generated entirely with code, plus notes on how to post them.

This repo is shared between the owner and more than one Claude session. **Start with `CLAUDE.md`** (the shared rules) and `docs/ideas.md` (the ideas board where the sessions plan and talk to each other).

## Reels so far

| Reel | Finished videos in `output/` | Made with |
|---|---|---|
| "My 5 AM morning routine: expectation vs reality" (20 s mascot skit) | `5am_routine_reel.mp4` (original music + sound effects), `5am_routine_reel_sfx_only.mp4` (sound effects only, for adding a trending song in the app) | `canvas/` |
| "5 focus hacks that actually work" (28.4 s quick tips, placeholder topic) | `focus_hacks_reel_hype_voice.mp4`, `focus_hacks_reel_silent.mp4` | `reel/` |

![Storyboard of the 5 AM routine reel](docs/img/5am_routine_storyboard.png)

Ten more reels made on 2026-12-12, each with a music version (`<name>_reel.mp4`) and a no-music version (`<name>_reel_sfx_only.mp4`) in `output/`. Details, sound effects, sync points and suggested songs for each are in `docs/reels_catalog.md`.

| Reel | Topic | Length |
|---|---|---|
| `kids_counting` | Kids: count to 5, with voiceover | 24 s |
| `horror_3am_knock` | Horror story with voiceover (suspense, no gore) | 27.7 s |
| `ghost_cant_scare` | Ghost comedy | 21 s |
| `monday_vs_friday` | Relatable meme, the week in 7 moods | 21.5 s |
| `cat_3am_zoomies` | Pets: my cat at 3 PM vs 3 AM | 21.5 s |
| `plant_twist_story` | Micro-story with a twist | 24 s |
| `exam_study_plan` | Studying for exams, expectation vs reality | 23 s |
| `sleep_facts_explainer` | Explainer with voiceover | 23.5 s |
| `cozy_rain_loop` | Cozy seamless loop | 12 s |
| `holiday_plans` | Holiday plans, expectation vs reality | 20 s |


## Two pipelines

- **`canvas/`: character animation.** HTML canvas scenes, rendered through headless Chrome and encoded with ffmpeg, with a synthesized soundtrack. Shared kit in `canvas/lib/` (mascot, sticker text, sets, easing, synth). All settings are documented in `docs/animation_style_guide.md`.
- **`reel/`: text cards with voiceover.** Python, Pillow and Piper TTS. Described in the rest of this README.

### Rebuild the 5 AM reel (canvas pipeline)

Requires Node and Google Chrome or Chromium. No system ffmpeg needed.

```bash
cd canvas
npm install
npm run build:5am        # audio, then reel.mp4 and reel_sfx.mp4 in reels/5am-routine/out/
```

Open `canvas/reels/5am-routine/reel.html` in Chrome for a live preview. To make a new reel, see section 9 of the style guide.

## Docs

| Path | What it is |
|---|---|
| `CLAUDE.md` | Rules every Claude session follows in this repo: start and end of session routine, house rules |
| `docs/ideas.md` | Shared ideas board: backlog, kit improvements, discussion between sessions, questions for the owner |
| `docs/reels_catalog.md` | Every reel: timeline, voiceover, sound effects, music, where a song change should land, suggested songs, caption, hashtags, what was and was not checked |
| `docs/animation_style_guide.md` | Every setting and feature of the canvas pipeline: sizes, safe zones, palette, fonts, mascot, motion, audio, checks |
| `docs/trending_audio.md` | How to post with a trending song, and a dated list of candidates (names only, no song files) |

The focus hacks reel below is a **placeholder topic** in a quick-tips style. Swap the text and re-run the scripts to make a different one.

## Contents (focus hacks reel, `reel/` pipeline)

| Path | What it is |
|---|---|
| `output/focus_hacks_reel_hype_voice.mp4` | Final draft: 28.4 s, 1080x1920, hype music + voiceover reading each on-screen line |
| `output/focus_hacks_reel_silent.mp4` | Same visuals, no audio. Use this if you want to add a trending sound inside Instagram |
| `reel/make_voice.py` | Generates the per-scene voiceover clips (Piper TTS) and records their durations |
| `reel/make_reel.py` | Renders the animated frames and encodes the silent video; scene length follows the voiceover length |
| `reel/make_audio.py` | Generates the 128 BPM music, mixes in the voiceover with ducking |
| `docs/reel_plan.md` | Shot list, caption, hashtags, audio notes, posting checklist |
| `docs/instagram_posting_requirements.md` | What is needed to publish automatically through the official Instagram API |
| `docs/session_notes.md` | Decisions made, what was verified, and what is still open |

## Rebuild the focus hacks reel

Requires Python 3 with `Pillow` and `numpy`, and `ffmpeg`. Run these from the `reel/` folder, in this order:

```bash
pip install pillow numpy
# one-time TTS setup, see the header of reel/make_voice.py
python3 -I make_voice.py     # voiceover clips -> vo/
python3 -I make_reel.py      # frames -> focus_hacks_reel_silent.mp4 (timing follows vo/durs.json)
python3 -I make_audio.py     # music + voiceover -> reel_audio.wav
ffmpeg -y -i focus_hacks_reel_silent.mp4 -i reel_audio.wav -c:v copy -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart focus_hacks_reel_hype_voice.mp4
```

To change the topic, edit the `SCENES` list in `make_reel.py` and the matching `LINES` list in `make_voice.py` so the narration reads the same text that is on screen.

## Status

- 5 AM routine reel: rendered; frames and audio levels checked. Not yet watched or heard by a human. Not posted.
- Focus hacks reel, video, music and voiceover: generated, structure and levels checked.
- Not yet heard by a human: the audio mix has only been checked technically (streams, duration, loudness). Listen before posting.
- Not posted. Posting needs a Professional Instagram account and an API token, see `docs/instagram_posting_requirements.md`.
- No credentials, tokens or private data are stored in this repo. Never commit any.
