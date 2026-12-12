// Voiceover for the ASMR rainy-night tuck-in. Local Piper voice (cori-high, asmr:true); clips cached in vo-cache/.
//   node reels/asmr-rainy-night/voice.js   -> out/vo/*.wav + out/vo/durs.json (clips trimmed of lead/tail silence)
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'piper:en_GB-cori-high';
const LINES = [
  { id: 'hi',     text: "Hi... it's just us tonight." },
  { id: 'tuck',   text: "Let's get you tucked in... nice and warm." },
  { id: 'cosy',   text: 'There... all cozy.' },
  { id: 'in1',    text: 'Breathe in... slowly.' },
  { id: 'out1',   text: 'And let it go.' },
  { id: 'in2',    text: 'Once more... breathe in.' },
  { id: 'out2',   text: 'And out.' },
  { id: 'rain',   text: 'Listen to the rain...' },
  { id: 'nothing', text: 'Nothing to do... nowhere to be.' },
  { id: 'well',   text: 'Sleep well.' },
].map(l => Object.assign({ voice: V, asmr: true }, l));
const THR = '-38dB';
function trim(dir, durs) {
  for (const id in durs) {
    const f = path.join(dir, id + '.wav'), tmp = path.join(dir, id + '.trim.wav');
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', f, '-af',
      `silenceremove=start_periods=1:start_threshold=${THR}:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=${THR}:start_silence=0.25,areverse`, '-c:a', 'pcm_s16le', tmp]);
    fs.renameSync(tmp, f);
    durs[id] = Math.round((fs.statSync(f).size - 44) / 2 / 44100 * 100) / 100;
  }
  fs.writeFileSync(path.join(dir, 'durs.json'), JSON.stringify(durs, null, 2));
  return durs;
}
module.exports = () => { const dir = path.join(__dirname, 'out', 'vo'); return trim(dir, makeVoice(dir, LINES)); };
if (require.main === module) console.log(module.exports());
