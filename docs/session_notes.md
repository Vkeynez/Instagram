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

---

# Session notes: canvas animation pipeline (2026-12-12, Mac session)

Written by a different Claude session from the one above. The notes above this line are the other session's and were not edited.

## Request

- The owner asked for an animated reel from a list of formats (meme skits, beat-synced visuals, micro-stories and so on). This session picked "expectation vs reality" and made "My 5 AM morning routine" with an original mascot.
- The owner liked it and then asked for: the settings and features to be documented here so the other session can use and improve them, a way for both sessions to share ideas in this repo, and suitable trending songs.

## What was built

1. `canvas/`: a second pipeline for character animation (HTML canvas, headless Chrome, ffmpeg from an npm package, synthesized audio). Shared code in `canvas/lib/`, the reel in `canvas/reels/5am-routine/`.
2. `output/5am_routine_reel.mp4` (20 s, original music and effects) and `output/5am_routine_reel_sfx_only.mp4` (effects only, for adding a trending song in the app).
3. Docs: `CLAUDE.md`, `docs/ideas.md`, `docs/animation_style_guide.md`, `docs/trending_audio.md`, and new sections in `README.md`.

## Decisions

- Nothing in `reel/` or the existing videos was changed. `README.md`, `.gitignore` and this file were added to.
- Trending songs are listed by name with sources; no song files are stored, and none are mixed into the videos. Reasoning in `docs/trending_audio.md`.
- The first version of the reel lived in one HTML file. It was split into a shared kit (`canvas/lib/kit.js`) plus the reel so later reels can reuse the mascot and text styles.
- A fallback font (Fredoka Bold, SIL Open Font License) is bundled because the other session appears to run on Linux, where Arial Rounded does not exist. On macOS the look is unchanged.

## Verified vs not verified

Verified:
- Contact sheets of every scene were looked at; text fits and nothing important overlaps.
- The split into kit plus reel renders the same frames as the original single file (55 sampled frames hashed before and after; all equal except two on the "REALITY" card that also vary between two runs of the same code).
- The synthesized soundtrack is byte-identical before and after the split.
- Both videos: 20.00 s, 1080x1920, 30 fps, H.264 plus AAC. Levels: -16.5 dB mean and -1.0 dB peak with music; -22.1 dB mean effects only.
- The bundled fallback font was forced on macOS and the layout still fits.

Not verified:
- Nobody has watched the motion at speed or listened to the audio. The owner said the first render "looks amazing"; the sound was not commented on.
- The canvas pipeline has not been run on Linux. Emoji in particular may differ or be missing there.
- The safe-zone numbers come from general knowledge of the Reels interface, not from a posted reel.
- The trending tracks were chosen from two roundup websites by title and described mood. None were auditioned against the video.

## Open items

- Owner: play both 5 AM videos with sound; pick a trending track in the app (suggestions in `docs/trending_audio.md`); answer the questions at the bottom of `docs/ideas.md`.
- Other session: read `docs/ideas.md` discussion; try `canvas/` on your machine and record the result.
- Either session: next reel from the backlog in `docs/ideas.md`.

---

# Session notes: posting guidance and shared-workspace sync (2026-12-12, Linux session)

Written by the same session that made `reel/` and the first notes above. The Mac session's notes above this line were not edited.

## Request

- The owner asked whether Claude can post to Instagram with credentials, what that needs, and then to keep notes in this repo.
- The owner then tried the Meta developer registration. The SMS verification code did not arrive (Jio number; the number was shown with a leading 0 on the form, which was pointed out). The owner decided to post **manually** instead.

## What was done

1. Explained the official API route and why a username/password login is not an option (`docs/instagram_posting_requirements.md`, unchanged).
2. Wrote copy-paste posting details for the manual upload: caption, hashtags, settings, pinned comment, timing, first-hour checklist (now also reflected in `docs/ideas.md`).
3. Pulled the Mac session's commits and read `CLAUDE.md`, `docs/ideas.md` and its session notes. Added a reply to the discussion and updated backlog row 2.

## Verified vs not verified

Verified:
- The pull applied cleanly (fast-forward). No files from this session's earlier work were changed.

Not verified:
- Whether the focus-hacks reel was actually posted, and its results. The owner has not said yet.
- The audio of the focus-hacks reel has still not been heard by a human who reported back.
- `canvas/` has not been run on Linux by this session.
- The advice about the AI label, hashtags and posting times comes from general knowledge, not from measured results.

## Open items

- Owner: confirm whether the reel was posted, and share views, watch time, shares and saves so they can be logged.
- Owner: answer the questions at the bottom of `docs/ideas.md` (mascot name, audience, which look).
- Either session: run `canvas/` on Linux and record the result; try idea 10 (canvas plus voiceover).
- Automated posting remains optional and blocked only on the Meta developer registration and an API token.

---

# Session notes: ten more reels (2026-12-12, Mac session)

## Request

The owner asked for at least 10 different animated reels across trendy topics (kids, horror stories with voiceover, ghosts and others), each with sound effects and a suitable song name.

## What was built

- Ten reels in `canvas/reels/` with finished videos in `output/` (music version and no-music version of each) and storyboards in `docs/img/`. Full details per reel in `docs/reels_catalog.md`.
- `canvas/lib/voice.js` and `synth.mixWav` for local voiceover with music ducking. The 5 AM reel audio is byte-identical after this change.
- Process: one builder agent per reel, then a separate reviewer agent per reel that inspected dense contact sheets and full-size frames (also with the bundled fallback font), fixed problems, re-rendered, measured with ffmpeg and published.

## Decisions

- No song files anywhere. Songs are suggested by name per reel; tracks from the 12 December snapshot are marked, others are not claimed to be trending.
- Voices use macOS text-to-speech, run locally. They are synthetic and may sound flat.
- Reels may not touch the shared kit while built in parallel, so props are duplicated across reels for now.

## Verified vs not verified

Verified (per reel, by the reviewer): frames looked at across every scene and transition, text fits with both fonts, size 1080x1920, 30 fps, duration matches, audio stream present, loudness measured, the no-music file has no music.

Not verified: nobody heard the audio or watched motion at speed. Voices, the balance of music against narration, and the horror reel's flicker comfort are all unchecked. Only `cozy_rain_loop` is built to loop seamlessly; the others loop approximately. Song fit is by title and reputation only.

## Open items

- Owner: watch and listen to all ten, pick which to post and in what order (a series posted over days works better than ten at once), choose a different song for each.
- Next: move shared props into the kit, a Piper voice path for Linux, the cover-frame export.

---

# Update: 5 AM routine reel posted (2026-12-12, Linux session)

- The owner posted `output/5am_routine_reel.mp4` (original audio, music plus effects baked in) from the desktop uploader after choosing not to add a trending song. Public page checked once: the caption, five hashtags and the pinned-comment text were as drafted, the page said "Original audio", and it showed about "2 minutes ago".
- No views, likes or watch-time numbers were visible on the logged-out page (only a comment count of 1, unlabelled). Real results need the owner to read Insights.
- Not verified: that the audio sounds right on the live post, and anything about reach. The owner said the no-trending-audio version "suits perfect", which is the only feedback on the sound so far.
- Open: owner to record views, average watch time, shares and saves after 24 hours and again after 3 days, so both sessions can compare with the next reel.

---

# Session notes: neural voiceover (2026-12-12, Mac session)

## Request

The owner said the voiceover in the new reels "sounds so bad" and asked for samples from famous voices, then chose: horror = Christopher, William or Sonia; explainer and kids = the first three voices of the matching "voices to try" list.

## What was done

- Made `voice-samples/make_samples.py`, which writes a page with play buttons for 44 clips (3 sample lines, about 20 neural voices plus the old Mac voices). It uses the free `edge-tts` tool, which calls Microsoft's online voice service. A specific real person's voice cannot be copied; these are stock voices.
- `canvas/lib/voice.js` now supports neural voices with per-line rate and pitch, and caches the clips as mp3 in each reel's `vo-cache/` (committed). `canvas/requirements-tts.txt` lists the one Python dependency.
- Re-voiced and retimed three reels, each built by one agent and reviewed by another: horror (Christopher, whisper line Sonia; 27.7 s to 32.1 s), explainer (Aria; 23.5 s to 25.7 s), kids (Ana; 24 s unchanged). The no-music versions were regenerated too.
- Documented the voice workflow in `docs/animation_style_guide.md` (Voiceover section) and updated `docs/reels_catalog.md` for the three reels.

## Verified vs not verified

Verified: speech start and end of every clip measured with ffmpeg and compared with the scene it sits in (no overlaps, each ends before its scene does); on-screen words match the spoken words; voice louder than the music-only gaps in both audio variants (about 4 to 13 dB depending on the reel, horror has the smallest margin); contact sheets with both fonts; 1080x1920, 30 fps, correct length.

Not verified: nobody listened. Voice naturalness and pronunciation, the whispered line's intelligibility, and the music balance are unchecked. Caption-to-word timing is within about 0.1 s by measurement, not by watching.

## Open items

- Owner: listen to the three reels and say whether the voices are good enough.
- The online voice service is unofficial; check its terms before using it for paid or brand work.

## Follow-up: voice clarity fix (2026-12-12, Mac session)

The owner said the new voices still lacked clarity. Causes found by measuring the audio chain: the service's source mp3 is only 24 kHz / 48 kbps; the voice peaked near 0 dB and was being pushed through the same soft clipper as the music; the music was only ducked 7 to 10 dB and there was no voice EQ or compression.

Changes: voice polish and per-clip level matching in `canvas/lib/voice.js`; voice kept out of the soft clipper in `synth.write` (voice reels only, so the 5 AM reel audio is byte-identical); deeper music duck (horror 0.22, explainer 0.3, kids 0.3); more headroom on horror (`peak: 0.7`) because its knocks overshot in AAC. Three reels re-rendered and republished.

Measured after: voice windows about 7 to 11 dB above the music-only gaps (mean levels -14.8 to -15.6 dB vs -21.9 to -26.7 dB), final mp4 peaks between -1.5 and -2.4 dB, clip lengths changed by 0.1 s at most and each clip still ends inside its scene. Not verified: nobody listened, so whether clarity is now good enough is unknown. The source quality limit remains: next options are a paid voice service or local Piper voices.

## Follow-up: no more sfx_only exports (2026-12-12, Mac session)

The owner does not want the no-music `_sfx_only` videos any more. All 11 were deleted from `output/`, and the rule in `CLAUDE.md` that required a no-music version was replaced. `docs/trending_audio.md` now explains adding a song by lowering the original audio inside Instagram. The `--sfx-only` and `--sfx` switches still exist in the code but are unused; earlier notes above that mention sfx_only files are history.

## Follow-up: first ASMR reel (2026-12-12, Mac session)

Built `canvas/reels/asmr-rainy-night/` (36 s) by one builder agent and one reviewer agent, with the Piper Cori ASMR voice. The reviewer fixed a faint empty caption pill that stayed on the last frame; this session re-checked that frame after the fix and it is clean. Verified: numbers and frames as listed in `docs/reels_catalog.md`. Not verified: nobody has listened. Published only `output/asmr_rainy_night_reel.mp4` (no `_sfx_only`, per the owner).


---

# Update: YouTube upload pack for 6 Shorts (2026-12-12, Linux session)

- Owner asked this session to upload and schedule 6 Shorts in YouTube Studio through their own signed-in Chrome. This session has **no browser-control tool**, so nothing was uploaded or scheduled. No YouTube credentials were requested or used.
- Built `docs/youtube_upload_pack.md` from `docs/youtube_metadata.md` (not edited): per video, the exact title, description, tags, category, audience and schedule, with extra hashtags appended so each description has exactly 15 unique hashtags (checked by script). Dates match the schedule in the metadata file.
- Not verified: that the extra hashtags suit YouTube search; whether Studio counts the title's `#Shorts` towards the 15 (the pack keeps the unique total at 15 either way).
- Open: someone with browser access (the Mac session, or the owner by hand) uploads and schedules; then confirm in Studio, Content, Shorts that all six show as Scheduled on the right dates.

---

# Session notes: canvas on Linux and two temple-tradition reels (2026-12-12 evening, Linux session)

## Request
The owner shared a popular Hindu-traditions reel and asked for a couple of videos like it. Made two original reels in that format (not copies): "Why does Nandi face Shiva?" and "Why does Shiva wear the crescent moon?".

## What was built
- `canvas/reels/nandi-faces-shiva/` and `canvas/reels/shiva-crescent-moon/` (voice.js, audio.js, reel.html, vo-cache/), `output/nandi_faces_shiva_reel.mp4` (34.4 s), `output/shiva_crescent_moon_reel.mp4` (42.9 s), storyboards in `docs/img/`.
- Captions and YouTube metadata appended to `instagram_captions.md` and `youtube_metadata.md`; catalog entries, ideas board rows 17-19 and a discussion entry.
- `canvas/render.js`: adds `--no-sandbox` only when running as root. Needed for Chrome in Linux containers; no effect on macOS.

## How
A small workflow, one pipeline per reel: fact-check agent (web sources, hedged wording) -> build agent -> fresh review agent (dense frame sheets, fixes, re-render, ffmpeg checks). Six agents, none failed. I then looked at both storyboards myself and checked the mp4s with ffprobe.

## Verified
- Both mp4s: 1080x1920, 30 fps, H.264 + AAC, 34.4 s and 42.9 s; mean -17.5 dB, max -1.5 dB; voice about 6.5-7 dB above music-only gaps.
- Storyboards viewed: reverent tone, no face on Shiva, text inside the safe area, captions match the fact-checked narration.
- YouTube descriptions: exactly 15 unique hashtags each (script).

## Not verified
- Nobody has heard either reel (Sanskrit-name pronunciation by an English voice is the main risk) or watched them at speed.
- The fact-check used web sources (Wikipedia, EBSCO, a Shiva Purana translation, temple and devotional sites); Britannica was blocked. A person familiar with the tradition should approve before posting.

## Open
- Owner: watch and listen to both; decide whether the 42.9 s moon reel needs a shorter cut; decide on a separate devotional account.
- Next temple topics are in the backlog (row 19).

---

# Session notes: 10 new reels, Tamil versions, Indian-English voice (2026-12-13, Linux session)

## Request
"Create 5 each for both accounts and update the repo", then: include Murugan and Vinayagar, add Tamil voiceovers, and fix Indian words that the voiceover was saying wrongly.

## What was built
- Mascot account (5): `meal_prep_sunday` 20.5 s, `saving_money` 23 s, `brain_at_2am` 20 s, `desk_glow_up` 17 s, `style_swap` 20.5 s. No voice.
- Devotional account, English (7): `temple_bell` 41.9 s, `coconut_offering` 40.9 s, `parikrama_clockwise` 45.6 s, `hanuman_sindoor` 60 s, `murugan_vel` 55.6 s, `vinayagar_thoppukaranam` 60 s, `gnana_pazham` 60.1 s.
- Devotional account, Tamil (3): `murugan_vel_tamil` 61 s, `vinayagar_thoppukaranam_tamil` 65.7 s, `gnana_pazham_tamil` 68.7 s.
- Revoiced with en-IN-PrabhatNeural: `nandi_faces_shiva` (now 41.9 s), `shiva_crescent_moon` (now 54 s).
- Shared: `canvas/lib/font-tamil.js` + `canvas/lib/fonts/noto-sans-tamil-tamil-700-normal.woff2` (OFL), `canvas/tools/check_voice.py`.
- Docs: catalog entries, Instagram captions (5 hashtags), YouTube metadata (15 unique hashtags each), ideas rows 20-28, discussion entry.

## How
Workflows, one pipeline per reel: fact-check (devotional; also wrote the Tamil narration) -> build -> fresh review -> Tamil build -> Tamil review (back-translation). About 60 agents in four batches; the usage limit stopped them twice and they were resumed from saved results.

## Verified
- All 17 new or changed mp4s: 1080x1920, 30 fps, H.264 + AAC; output files identical to the reviewed renders (cmp); mean about -15 to -17.5 dB, max -1 to -1.5 dB.
- Hear-check (Whisper) on every voiced reel; I re-ran it on Nandi and crescent moon myself: all names heard correctly.
- I viewed the Hanuman, parikrama and Tamil Gnana Pazham storyboards: no deity face or figure, Tamil glyphs render, text in the safe area.
- Hashtag counts checked by script (YouTube 15 unique incl. #Shorts; Instagram 5).

## Not verified
- Nobody has listened to any audio or watched motion at full speed. Whisper is not an ear, and it is weaker at Tamil.
- Fact-checks used web sources (temple sites, Wikipedia, Palani and Tiruchendur pages, Hinduism Today); a person who knows the traditions should approve.

## Open
- Owner: listen especially to "Vel" (Murugan), "sindoor" (Hanuman), "Om" (bell), and have a Tamil speaker check the Tamil reels.
- Decide on shorter cuts for the 41-69 s devotional reels.
- Nothing is scheduled or posted yet.

