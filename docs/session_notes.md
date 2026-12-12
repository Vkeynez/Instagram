# Session notes

## Request and constraints

- Goal: create an Instagram reel to post, aiming for reach.
- Constraint from the user: do not read or use any data from their organisation or its repository. Nothing from either was used. The reel content is generic.
- Style chosen by the user: quick tips / educational. Topic was not specified, so "5 focus hacks" is a placeholder.

## What was built

1. Animated 9:16 reel with a hook, five tip cards, a progress bar and a call to action (Pillow frames encoded with ffmpeg).
2. First audio pass: an original generated 120 BPM beat. Superseded.
3. Final audio pass requested by the user: more hype music plus a voiceover that reads the on-screen text. Scene lengths now follow the narration, so the reel grew from 20.5 s to 28.4 s.

## Decisions

- Text-to-speech: Piper with the `en_US-ryan-high` neural voice, run locally. No text was sent to a third-party speech service.
- Music is generated in code to avoid copyright issues. A trending sound would help reach more, so a silent version is kept for adding one in the app.
- A layout bug (headline text clipped at the screen edge) was found in a screenshot and fixed by auto-fitting the font size.

## Verified vs not verified

Verified:
- Video and audio streams exist, durations match within about 0.01 s (video 28.43 s, audio 28.42 s).
- Loudness: mean -13.7 dB, peak -0.7 dB.
- Settled layout of every scene checked on screenshots (text fits, no overlap).

Not verified:
- Nobody has listened to the audio mix, including the voice clarity, music/voice balance, and whether the narration lines up exactly with the visuals. Timing is by construction (voice placed at each scene start plus 0.3 s), not by ear.
- Posting has not been tried. No Instagram credentials exist in this project.

## Open items

- User to confirm the real topic (or accept the placeholder).
- User to listen to `output/focus_hacks_reel_hype_voice.mp4` and say what to change (voice, speed, music loudness, mood).
- User to set up a Professional account, Meta developer app and token if automated posting is wanted; see `instagram_posting_requirements.md`.
- Optionally, record a human voiceover inside Instagram instead of the synthetic one.
