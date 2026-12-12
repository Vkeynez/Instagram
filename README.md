# Instagram reel project

An animated, voiced, vertical (9:16) Instagram reel, generated entirely with code, plus notes on how to post it.

The current reel is a **placeholder topic ("5 focus hacks that actually work")** in a quick-tips style. Swap the text and re-run the scripts to make a different one.

## Contents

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

## Rebuild the reel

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

- Video, music and voiceover: generated, structure and levels checked.
- Not yet heard by a human: the audio mix has only been checked technically (streams, duration, loudness). Listen before posting.
- Not posted. Posting needs a Professional Instagram account and an API token, see `docs/instagram_posting_requirements.md`.
- No credentials, tokens or private data are stored in this repo. Never commit any.
