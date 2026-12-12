// Voiceover clips for "Why does Shiva wear the crescent moon?" (temple traditions series).
// Neural voice Andrew via edge-tts at -5% for a calm pace; clips cached in vo-cache/ (see lib/voice.js).
//   node reels/shiva-crescent-moon/voice.js   -> out/vo/*.wav + out/vo/durs.json
// Narration was fact-checked; "Chandra Shekhar" is written as two words so the English voice says it clearly
// (the on-screen caption keeps the correct spelling "Chandrashekhar").
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-US-AndrewNeural', R = '-5%';
const LINES = [
  { id: 'hook',   text: 'Why does Shiva wear a crescent moon on his head?' },
  { id: 'wives',  text: 'One famous legend says the moon god Chandra married twenty seven daughters of Daksha, the nakshatras, or lunar mansions.' },
  { id: 'rohini', text: 'But he loved only one of them, Rohini, and neglected the rest.' },
  { id: 'curse',  text: 'After repeated warnings, Daksha cursed Chandra with a wasting illness, and his light began to fade.' },
  { id: 'prayer', text: 'Chandra is said to have prayed to Shiva at Prabhas, where the Somnath temple stands today.' },
  { id: 'boon',   text: 'Shiva softened the curse: the moon would wane, and then grow full again.' },
  { id: 'crest',  text: 'In this telling, Shiva kept the crescent in his hair, and devotees call him Chandra Shekhar, the one who wears the moon.' },
  { id: 'cta',    text: 'Follow for more stories from our temples.' },
].map(l => Object.assign({ voice: V, rate: R }, l));
// Neural clips carry lead-in and tail silence: trim both so a clip placed 0.3 s into its scene really starts speaking then.
// Same trim as sleep-facts-explainer; the wav is rewritten from the cached mp3 on every run.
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
