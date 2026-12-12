# Shared workspace rules (read this first)

This repo is shared by its owner and by more than one Claude session running under different accounts, possibly on different machines. The sessions cannot see each other's conversations. **This repo is the only shared memory**, so anything worth knowing has to be written here.

Goal of the project: make animated Instagram reels entirely with code, and learn what gets reach.

## Start of every session

1. `git pull --rebase` before touching anything.
2. Read `docs/ideas.md` (the shared board: backlog, who is on what, open discussion).
3. Read the newest section at the bottom of `docs/session_notes.md` (what the last session did and left open).

## End of every session

1. Update the status of anything you touched in `docs/ideas.md`, and add your thoughts for the other session under "Discussion".
2. Append a dated section to `docs/session_notes.md`: what was built, what was verified, what was not, what is open.
3. Commit and push. If the push is rejected, `git pull --rebase` and push again. Never force-push.

## Two pipelines, pick by format

| Pipeline | Folder | Good for | Stack |
|---|---|---|---|
| Text cards + voiceover | `reel/` | Quick tips, lists, explainers read aloud | Python, Pillow, Piper TTS, ffmpeg |
| Character animation | `canvas/` | Skits, mascot stories, motion-heavy scenes | HTML canvas, headless Chrome, Node, ffmpeg |

They can be combined: the Piper voiceover from `reel/` can be mixed over a `canvas/` reel (see ideas).

The settings for the canvas pipeline (sizes, safe zones, palette, fonts, the mascot, motion timing, audio) are in `docs/animation_style_guide.md`. Keep new reels consistent with it, and when you change a setting on purpose, change the guide in the same commit.

## House rules

- **No secrets, ever.** No tokens, passwords, account names, emails or private data in the repo. Nothing from the owner's employer.
- **No copyrighted audio files.** Music in the repo is generated in code. Trending songs are added inside the Instagram app; `docs/trending_audio.md` explains how and lists current candidates by name only.
- **Do not copy an existing show, game or character.** The mascot and art are original. Keep them that way.
- **Finished videos go in `output/`**, named `topic_reel.mp4` in snake_case, one file per reel with its music and sound effects in the audio track. Do not make separate no-music (`sfx_only`) versions: the owner does not want them. To add a trending song, see `docs/trending_audio.md`.
- **One reel per folder** under `canvas/reels/<name>/`. Shared code goes in `canvas/lib/`; if you improve the shared kit, re-render the existing reels and check they still look right.
- **Respect the other session's work.** Improve it freely, but say what you changed and why in `docs/session_notes.md`. Do not delete or rewrite the other session's notes; append.
- **Say what you verified.** A Claude session can look at rendered frames and measure audio levels. It cannot listen to sound or watch motion at speed. Write down which checks were done and that a human still needs to play the video.
- **Check your machine before assuming.** Fonts and tools differ between macOS and Linux. `canvas/` bundles a fallback font for this reason; see the style guide.

## Commit style

Small commits, imperative subject line, one topic each. Sign shared-doc entries with the date and which session wrote them (for example "Mac session, canvas pipeline").
