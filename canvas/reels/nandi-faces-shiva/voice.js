// Voiceover clips for "Why does Nandi always face Shiva?" (neural voice Prabhat, en-IN-PrabhatNeural, Indian English male,
// via edge-tts, rate -5%; clips cached in vo-cache/, see lib/voice.js).
//   node reels/nandi-faces-shiva/voice.js   -> out/vo/*.wav + out/vo/durs.json
// Revoiced 2026-12-12: the owner said Indian words did not sound right with en-US-AndrewNeural, so the narration moved to
// Prabhat, which says Sanskrit names far better. Narration is fact-checked: keep the wording. Only the SPOKEN text may be
// respelled for pronunciation; the on-screen captions in reel.html keep the correct spelling.
// Hear-check (Whisper speech-to-text, strict, no prompt):
//   ./.venv-tts/bin/python tools/check_voice.py reels/nandi-faces-shiva --lang en
//
// Respellings (spoken text only) and what Whisper heard:
//   word          | spoken as                | tries | heard with plain spelling      -> heard with respelling
//   Kailash       | Kai-laash                | 4     | "Kalash"                       -> "Kailash"
//   Nandi's ear   | Nun-dee's ear            | 3     | "Nandeseer" / "Nandi's gear"   -> "Nandi's ear"
//   calm (gaze)   | calm; patient; and       | 9     | "come" (also for kahm, caalm,  -> "calm, patient and"
//                 | (semicolons for pauses)  |       |  kaam; "column" for kalm)
// Not respelled, heard correctly with the plain spelling: Nandi, Shiva, Shiva's, vahana ("Vahana"), Shivling ("Shivling",
// low confidence 0.41; other takes "Shivaling", a near miss; "Shiv-ling" and "Shivlinga" made "Shiva" turn into "Shriva").
// Final heard transcript (check_voice.py, strict, see out/vo/heard.json):
//   hook     [?Ever 0.42] noticed that Nandi almost always sits facing Shiva?
//   temple   In most Shiva temples, the bull Nandi rests outside the sanctum, gazing toward the [?Shivling. 0.41]
//   who      Nandi is Shiva's Vahana, [?his 0.58] [?mount 0.49] [?and 0.33] is revered as the guardian of his home on Mount Kailash.
//   gaze     His steady gaze is said to show the ideal devotee, calm, patient and always focused on the Divine.
//   whisper  Many devotees also whisper their wishes into Nandi's ear, trusting he will carry them to Shiva.
//   cta      Did you know this? Follow for more [?temple 0.57] traditions.
// (The who/gaze/whisper mp3s in vo-cache/ are the exact takes that were hear-checked during the respelling trials.)
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-IN-PrabhatNeural', R = '-5%';
const LINES = [
  { id: 'hook',    text: 'Ever noticed that Nandi almost always sits facing Shiva?', voice: V, rate: R },
  { id: 'temple',  text: 'In most Shiva temples, the bull Nandi rests outside the sanctum, gazing toward the Shivling.', voice: V, rate: R },
  { id: 'who',     text: "Nandi is Shiva's vahana, his mount, and is revered as the guardian of his home on Mount Kai-laash.", voice: V, rate: R },
  { id: 'gaze',    text: 'His steady gaze is said to show the ideal devotee: calm; patient; and always focused on the divine.', voice: V, rate: R },
  { id: 'whisper', text: "Many devotees also whisper their wishes into Nun-dee's ear, trusting he will carry them to Shiva.", voice: V, rate: R },
  { id: 'cta',     text: 'Did you know this? Follow for more temple traditions.', voice: V, rate: R },
];
// Neural clips carry ~0.2 s of lead-in and ~0.9 s of tail silence: trim both so a clip placed 0.3 s into its scene
// really starts speaking then (same trim as the sleep-facts-explainer reel). The wav is rewritten from the cached mp3 on every run.
const THR = '-38dB';
function trim(dir, durs) {
  for (const id in durs) {
    const f = path.join(dir, id + '.wav'), tmp = path.join(dir, id + '.trim.wav');
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', f, '-af',
      `silenceremove=start_periods=1:start_threshold=${THR}:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=${THR}:start_silence=0.12,areverse`, '-c:a', 'pcm_s16le', tmp]);
    fs.renameSync(tmp, f);
    durs[id] = Math.round((fs.statSync(f).size - 44) / 2 / 44100 * 100) / 100;
  }
  fs.writeFileSync(path.join(dir, 'durs.json'), JSON.stringify(durs, null, 2));
  return durs;
}
module.exports = () => { const dir = path.join(__dirname, 'out', 'vo'); return trim(dir, makeVoice(dir, LINES)); };
if (require.main === module) console.log(module.exports());
