// Voiceover clips for the kids counting reel: neural child voice en-US-AnaNeural (cached mp3 in vo-cache/, committed).
//   node reels/kids-counting/voice.js   -> out/vo/*.wav + out/vo/durs.json
const path = require('path');
const fs = require('fs');
const { execFileSync, spawnSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-US-AnaNeural';
const LINES = [
  { id: 'hook', text: "Let's count to five, with the blob!", voice: V, rate: '+0%' },
  { id: 'n1', text: 'One, one sunny sun!', voice: V, rate: '+0%' },
  { id: 'n2', text: 'Two, two bouncy balloons!', voice: V, rate: '+0%' },
  { id: 'n3', text: 'Three, three little ducks!', voice: V, rate: '+0%' },
  { id: 'n4', text: 'Four, four twinkly stars!', voice: V, rate: '+0%' },
  { id: 'n5', text: 'Five, five yummy cupcakes!', voice: V, rate: '+0%' },
  // recap: one word per beat, placed individually so each lands exactly on its numeral
  { id: 'c1', text: 'One!', voice: V, rate: '+8%', pitch: '+0Hz' }, { id: 'c2', text: 'Two!', voice: V, rate: '+8%', pitch: '+0Hz' }, { id: 'c3', text: 'Three!', voice: V, rate: '+8%', pitch: '+0Hz' },
  { id: 'c4', text: 'Four!', voice: V, rate: '+8%', pitch: '+0Hz' }, { id: 'c5', text: 'Five!', voice: V, rate: '+8%', pitch: '+0Hz' },
  { id: 'end', text: 'Hooray! Can you count again?', voice: V, rate: '+0%' },
];
// Neural clips carry ~0.2 s of leading and ~0.85 s of trailing silence. Trim them (in place, on the wav copies) so a clip placed at
// time t really starts speaking at t + LEAD (LEAD = 0.03 s of room before the first sound) and ends 0.1 s after the last sound.
const LEAD = 0.03, TAIL = 0.1;
function trim(id, outDir) {
  const f = path.join(outDir, id + '.wav'), tmp = path.join(outDir, id + '.trim.wav');
  const log = spawnSync(ffmpeg, ['-i', f, '-af', 'silencedetect=noise=-38dB:d=0.1', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const total = (fs.statSync(f).size - 44) / 2 / 44100;
  const starts = [...log.matchAll(/silence_start: ([\d.]+)/g)].map(m => +m[1]);
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map(m => +m[1]);
  const a = starts[0] === 0 || starts[0] < 0.01 ? ends[0] : 0;                         // first sound
  const last = starts[starts.length - 1], b = last > a ? last : total;   // last sound ends
  const t0 = Math.max(0, a - LEAD), t1 = Math.min(total, b + TAIL);
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', f, '-af', 'atrim=' + t0 + ':' + t1 + ',asetpts=PTS-STARTPTS,afade=t=out:st=' + (t1 - t0 - 0.06) + ':d=0.06', '-c:a', 'pcm_s16le', tmp]);
  fs.renameSync(tmp, f);
}
module.exports = () => {
  const outDir = path.join(__dirname, 'out', 'vo');
  makeVoice(outDir, LINES);
  const durs = {};
  for (const { id } of LINES) { trim(id, outDir); durs[id] = Math.round((fs.statSync(path.join(outDir, id + '.wav')).size - 44) / 2 / 44100 * 100) / 100; }
  fs.writeFileSync(path.join(outDir, 'durs.json'), JSON.stringify(durs, null, 2));
  return durs;
};
if (require.main === module) console.log(module.exports());
