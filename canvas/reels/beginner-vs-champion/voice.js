// Voiceover for "Beginner vs Champion" (mascot account, Sprout Stories): a deadpan sports commentator,
// en-US-AriaNeural at default rate. `text` is EXACTLY the on-screen caption words (lib/karaoke.js + words.js).
//   node reels/beginner-vs-champion/voice.js   -> out/vo/*.wav + out/vo/durs.json
//   ./.venv-tts/bin/python tools/check_voice.py reels/beginner-vs-champion --lang en
//   ./.venv-tts/bin/python tools/word_times.py reels/beginner-vs-champion     (after ANY voice change)
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const makeVoice = require('../../lib/voice');
const V = 'en-US-AriaNeural';
const LINES = [
  { id: 'hook',   text: 'Beginner versus champion, at the biggest games on Earth!' },
  { id: 'swimA',  text: 'Backstroke start. The champion: a perfect launch.' },
  { id: 'swimB',  text: 'Sprout: a perfect belly flop.' },
  { id: 'runA',   text: 'The sprint. The champion: gone in a flash.' },
  { id: 'runB',   text: 'Sprout: still tying one shoe.' },
  { id: 'jumpA',  text: 'High jump. The champion: over the bar.' },
  { id: 'jumpB',  text: 'Sprout: under the bar. Still counts?' },
  { id: 'podium', text: 'Gold for the champion, and gold for the biggest splash!', say: 'Gold for the champion; and gold, for the biggest splash!' },
  { id: 'cta',    text: 'Tag the friend who is totally Sprout.' },
];
// Neural clips carry ~0.2 s of lead-in and ~0.9 s of tail silence: trim both so a clip placed 0.3 s into its scene
// really starts speaking then (same trim as sleep-facts-explainer/voice.js). The wav is rewritten from the cached mp3
// on every run.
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
// Aria leaves a ~0.95 s pause after a full stop inside a line ("7 days. 7 boxes.", "Stacked in the fridge. Perfect.",
// "3 boxes. At once."). That is dead air in a quick comic reel, so any pause INSIDE a clip is shortened to MAXP seconds:
// the middle of the quiet stretch is cut out (5 ms crossfade), the full-stop intonation and the words stay untouched.
// Quiet = 10 ms windows below THR. Runs at the very start or end are left to trim(). Deterministic, rewrites the wav.
const MAXP = 0.25, SR = 44100;
function tighten(dir, durs) {
  const thr = Math.pow(10, parseFloat(THR) / 20), WIN = 441, XF = 220, keep = Math.round(MAXP * SR);
  for (const id in durs) {
    const f = path.join(dir, id + '.wav'), b = fs.readFileSync(f);
    let off = 12, data = null;
    while (off + 8 <= b.length) {                     // walk the RIFF chunks to the PCM data (ffmpeg may add a LIST chunk)
      const cid = b.toString('ascii', off, off + 4), size = b.readUInt32LE(off + 4);
      if (cid === 'data') { data = b.subarray(off + 8, Math.min(b.length, off + 8 + size)); break; }
      off += 8 + size + (size & 1);
    }
    const n = data.length >> 1, x = new Float32Array(n);   // mono 16-bit (lib/voice.js writes -ac 1)
    for (let i = 0; i < n; i++) x[i] = data.readInt16LE(i * 2) / 32768;
    const nw = Math.floor(n / WIN), quiet = [];
    for (let w = 0; w < nw; w++) { let s = 0; for (let i = w * WIN; i < (w + 1) * WIN; i++) s += x[i] * x[i]; quiet.push(Math.sqrt(s / WIN) < thr); }
    const cuts = [];
    for (let w = 0; w < nw;) {
      if (!quiet[w]) { w++; continue; }
      let e = w; while (e < nw && quiet[e]) e++;
      const len = (e - w) * WIN;
      if (w > 0 && e < nw && len - keep > XF) cuts.push([w * WIN + Math.floor(keep / 2), e * WIN - Math.ceil(keep / 2)]);
      w = e;
    }
    if (!cuts.length) continue;
    const out = [];
    let pos = 0;
    for (const [a, z] of cuts) {
      for (let i = pos; i < a - XF; i++) out.push(x[i]);
      for (let k = 0; k < XF; k++) { const g = k / XF; out.push(x[a - XF + k] * (1 - g) + x[z - XF + k] * g); }
      pos = z;
    }
    for (let i = pos; i < n; i++) out.push(x[i]);
    const wav = Buffer.alloc(44 + out.length * 2);
    wav.write('RIFF', 0); wav.writeUInt32LE(36 + out.length * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(SR, 24); wav.writeUInt32LE(SR * 2, 28);
    wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(out.length * 2, 40);
    out.forEach((v, i) => wav.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32768))), 44 + i * 2));
    fs.writeFileSync(f, wav);
    durs[id] = Math.round(out.length / SR * 100) / 100;
  }
  fs.writeFileSync(path.join(dir, 'durs.json'), JSON.stringify(durs, null, 2));
  return durs;
}
module.exports = () => {
  const dir = path.join(__dirname, 'out', 'vo');
  return tighten(dir, trim(dir, makeVoice(dir, LINES.map(l => ({ id: l.id, text: l.say || l.text, voice: V, rate: l.rate })))));
};
module.exports.LINES = LINES;
if (require.main === module) console.log(module.exports());
