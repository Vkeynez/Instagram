# Famous chess games series
Theme chosen: **Midnight Focus**. Player: `player/` (theme, photos, fonts), one config per video in `configs/`, videos in `videos/`.
Render (in `chess/`): `node player/render.js configs/<name>.json videos/<name>.mp4`. Sound: synthesized wooden knocks only. Photos: black and white, credited in every caption (`player/photos/CREDITS.md`).
The theme options:
`games/`: 32 famous games, moves only, every move legal. `research/games_sources.json` holds the second-source check for each.
Reti-Alekhine 1925 was cut to end at 40...Nd4 after that check: the database's last four plies were analysis, not played moves.
Levitsky-Marshall 1912: sources differ on the order of White's first two moves; the position is the same.
`research/photo_licences.json`: candidate photos and licences. Re-check each page before publishing.

Engagement research and the proposed format ("Would You Take It?") are in `research/engagement_research.json` (`judge.beat_sheet` is the plan for Kasparov-Topalov). The plain one-move-per-second sample was judged not engaging by the owner.

## Story format: "Would You Take It?"
`stories/<name>/story.json` (timing, words, camera, arrows, sound), `lines.json` (voice lines, identical to the words on screen).
In `chess/`: `node player/voice.js stories/<name>` then `node player/story.js stories/<name>`. The renderer stops if moves are out of order or voice lines overlap.
Kasparov-Topalov, 37.6 s: 31 real moves (24.Rxd4 to 39.Qxh8), all board positions checked against the game record; voice 14.3 dB above music, -16.1 LUFS. Nobody has listened to it yet.
