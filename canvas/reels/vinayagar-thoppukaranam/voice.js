// Voiceover clips for "Why do we do thoppukaranam before Vinayagar?" (temple traditions series).
// Voice: en-IN-PrabhatNeural (Indian English, male), rate -5%, via edge-tts; clips cached in vo-cache/ (see lib/voice.js).
//   node reels/vinayagar-thoppukaranam/voice.js   -> out/vo/*.wav + out/vo/durs.json
// Hear-check afterwards (Whisper speech-to-text, strict, no prompt):
//   ./.venv-tts/bin/python tools/check_voice.py reels/vinayagar-thoppukaranam --lang en
//
// `text` is the fact-checked line exactly as written (captions use this spelling). `say` is what the voice is given:
// respelled ONLY where the hear-check showed an Indian word coming back wrong.
// RESPELLINGS: see the table at the bottom of this file (filled in from the hear-check rounds).
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-IN-PrabhatNeural', R = '-5%';
const LINES = [
  { id: 'hook',    text: 'Why do many devotees hold their ears and do sit-ups before Vinayagar?' },
  { id: 'name',    text: 'This humble act is called thoppukaranam, and it is especially common in Tamil Nadu.' },
  { id: 'legend',  text: "One popular folk legend says little Vinayagar playfully took Lord Vishnu's discus; some tellings say he swallowed it." },
  { id: 'trick',   text: 'In this telling, Vishnu crossed his arms, held his ears and did sit-ups to make the child laugh.' },
  { id: 'laugh',   text: 'Vinayagar burst out laughing, and the discus came back to Vishnu.' },
  { id: 'tap',     text: 'Many devotees also gently knock the sides of their forehead with their knuckles, called kuttu, as a sign of humility.' },
  { id: 'meaning', text: 'For many, it means setting aside our pride before the remover of obstacles and coming to him like a child.' },
  { id: 'cta',     text: 'Follow for more temple traditions and stories of Vinayagar, Murugan and other deities.' },
];
const SAY = { name: 'This humble act is called thoppu-karanam, and it is especially common in Tamil Nadu.' };
// Neural clips carry ~0.2 s of lead-in and ~0.9 s of tail silence: trim both so a clip placed 0.3 s into its scene
// really starts speaking then (same trim as nandi-faces-shiva/voice.js). The wav is rewritten from the cached mp3 on every run.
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
module.exports = () => {
  const dir = path.join(__dirname, 'out', 'vo');
  return trim(dir, makeVoice(dir, LINES.map(l => ({ id: l.id, text: SAY[l.id] || l.text, voice: V, rate: R }))));
};
module.exports.LINES = LINES;
if (require.main === module) console.log(module.exports());
//
// RESPELLING TABLE (hear-check: tools/check_voice.py, faster-whisper small, --lang en, no prompt)
// | word            | spoken text used   | heard (round 1, as written)  | heard (final)              | verdict |
// | Vinayagar       | Vinayagar          | Vinayagar (all 4 lines)      | Vinayagar                  | ok, no respelling |
// | thoppukaranam   | thoppu-karanam     | [?Thopukranam 0.54]          | Thopukarnaam (not flagged) | close, accepted |
// | Tamil Nadu      | Tamil Nadu         | Tamil Nadu                   | Tamil Nadu                 | ok |
// | Vishnu          | Vishnu             | Vishnu / Vishnu's            | Vishnu / Vishnu's          | ok |
// | kuttu           | kuttu              | Kuttu                        | Kuttu                      | ok |
// | Murugan         | Murugan            | Murugan                      | Murugan                    | ok |
// | discus (English)| discus             | [?discuss 0.19-0.43]         | discuss                    | homophone of Whisper's spelling, ok |
