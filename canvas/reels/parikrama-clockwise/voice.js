// Voiceover clips for "Why do we walk around the temple clockwise?" (temple traditions series).
// Voice: en-IN-PrabhatNeural (Indian English, male), rate -5%, via edge-tts; clips cached in vo-cache/ (see lib/voice.js).
//   node reels/parikrama-clockwise/voice.js   -> out/vo/*.wav + out/vo/durs.json
// Hear-check afterwards (Whisper speech-to-text, strict, no prompt):
//   ./.venv-tts/bin/python tools/check_voice.py reels/parikrama-clockwise --lang en
//
// `text` is the fact-checked line exactly as written (captions use this spelling). `say` is what the voice is given:
// respelled ONLY where the hear-check showed an Indian word coming back wrong.
//
// RESPELLINGS (spoken text only) and what Whisper heard (check_voice.py, strict, no prompt, 2026-12-12):
//   word             | spoken as         | tries | heard
//   pradakshina      | (plain spelling)  | 1     | "Pradakshina"
//   parikrama        | (plain spelling)  | 1     | "Parikrama"
//   valam varudhal   | (plain spelling)  | 1     | "Valam Varudhal"
//   Murugan          | (plain spelling)  | 1     | "Murugan"
//   Vinayagar        | (plain spelling)  | 1     | "Vinayagar"
//   Shiva, Parvati   | (plain spelling)  | 1     | "Shiva", "Parvati"
//   Hindu            | (plain spelling)  | 1     | "Hindu"
// No respelling was needed: every Indian word came back correct and none was flagged low-confidence, so SAY is empty.
// Low-confidence flags were only on plain English words (keeping 0.51, deity 0.55, center 0.46, temple 0.53), each heard
// as the right word. Whisper also wrote "centre" as US "center" and "well-loved" as "well -loved" (spelling only).
// Final heard transcript (out/vo/heard.json):
//   hook        Why do we walk around a temple clockwise?
//   name        This walk is called Pradakshina or Parikrama in Tamil, Valam Varudhal, a circle around the sacred.
//   right       It is usually done clockwise [?keeping 0.51] the [?deity 0.55] on our right hand side.
//   auspicious  In Hindu tradition, the right side is considered auspicious, so keeping the deity there is a gesture of respect.
//   centre      A well -loved legend says Murugan flew around the world on his peacock, while Vinayagar circled Shiva and Parvati as his whole world.
//   cta         Many devotees see it as keeping the Divine at the [?center 0.46] of life. Follow for more [?temple 0.53] traditions.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-IN-PrabhatNeural', R = '-5%';
const LINES = [
  { id: 'hook',       text: 'Why do we walk around a temple clockwise?' },
  { id: 'name',       text: 'This walk is called pradakshina or parikrama; in Tamil, valam varudhal, a circle around the sacred.' },
  { id: 'right',      text: 'It is usually done clockwise, keeping the deity on our right-hand side.' },
  { id: 'auspicious', text: 'In Hindu tradition, the right side is considered auspicious, so keeping the deity there is a gesture of respect.' },
  { id: 'centre',     text: 'A well-loved legend says Murugan flew around the world on his peacock, while Vinayagar circled Shiva and Parvati as his whole world.' },
  { id: 'cta',        text: 'Many devotees see it as keeping the divine at the centre of life. Follow for more temple traditions.' },
];
const SAY = {};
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
