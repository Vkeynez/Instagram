// Voiceover clips for "Why is a coconut broken at the temple?" (temple traditions series).
// Indian English neural voice en-IN-PrabhatNeural via edge-tts at -5% for a calm pace; clips cached in vo-cache/ (see lib/voice.js).
//   node reels/coconut-offering/voice.js   -> out/vo/*.wav + out/vo/durs.json
// Hear-check afterwards (Whisper speech-to-text, strict, no prompt):
//   ./.venv-tts/bin/python tools/check_voice.py reels/coconut-offering --lang en
// Narration is fact-checked: keep the wording. Respell Indian words in the SPOKEN text only; captions keep the correct spelling.
//
// Respellings: NONE needed. The only Indian words are "Hindu" and "prasad"; Prabhat said both clearly on the first try.
// Final hear-check (Whisper small, strict, no prompt), 2026-12-12:
//   id      spoken text = caption spelling       heard
//   hook    (as written)                         Why do devotees break a coconut at the temple?
//   common  "Hindu" as written                   Offering a coconut is one of the most common acts of worship in Hindu temples.
//   shell   (as written)                         [?Its 0.60] hard outer shell is often said to stand for the ego.   (common word, borderline score only)
//   break   (as written)                         Many devotees see breaking it as surrendering that ego before the Divine.
//   inside  (as written)                         The pure white kernel and sweet water inside are often seen as a clean, devoted heart.
//   prasad  "prasad" as written                  In many temples, the pieces are then shared as prasad, a blessing to receive with gratitude.
//   cta     (as written)                         Follow for more temple traditions and the meanings behind them.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-IN-PrabhatNeural', R = '-5%';
const LINES = [
  { id: 'hook',   text: 'Why do devotees break a coconut at the temple?' },
  { id: 'common', text: 'Offering a coconut is one of the most common acts of worship in Hindu temples.' },
  { id: 'shell',  text: 'Its hard outer shell is often said to stand for the ego.' },
  { id: 'break',  text: 'Many devotees see breaking it as surrendering that ego before the divine.' },
  { id: 'inside', text: 'The pure white kernel and sweet water inside are often seen as a clean, devoted heart.' },
  { id: 'prasad', text: 'In many temples, the pieces are then shared as prasad, a blessing to receive with gratitude.' },
  { id: 'cta',    text: 'Follow for more temple traditions and the meanings behind them.' },
].map(l => Object.assign({ voice: V, rate: R }, l));
// Neural clips carry lead-in and tail silence: trim both so a clip placed 0.3 s into its scene really starts speaking then.
// Same trim as nandi-faces-shiva; the wav is rewritten from the cached mp3 on every run.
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
