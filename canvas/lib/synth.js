// synth.js: tiny code-only synthesizer for reel soundtracks and sound effects (no samples, nothing copyrighted).
//
//   const S = require('../../lib/synth')(20);        // 20-second stereo buffer, 44.1 kHz
//   S.kick(1.0); S.chime(2.4, S.n('C6'));            // times are in seconds, matching the reel timeline
//   S.write(path.join(__dirname, 'out', 'audio.wav'));
//
// Everything is deterministic (seeded noise), so the same score always produces the same file.
const fs = require('fs');
const path = require('path');

module.exports = function createSynth(DUR, SR = 44100) {
  const N = Math.round(SR * DUR);   // rounded: a DUR such as 20.6 gives 908460.0000000001 in floating point, which a typed array refuses
  const L = new Float32Array(N), R = new Float32Array(N);
  const midi = n => 440 * Math.pow(2, (n - 69) / 12);
  const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, Ab: 8, A: 9, Bb: 10, B: 11 };
  // note name -> frequency, e.g. n('Eb4')
  const n = s => { const m = /^([A-G][b#]?)(\d)$/.exec(s); return midi(12 * (Number(m[2]) + 1) + NOTE[m[1]]); };

  function wave(type, ph) {
    switch (type) {
      case 'sine': return Math.sin(ph);
      case 'tri': return 2 / Math.PI * Math.asin(Math.sin(ph));
      case 'square': return 0.55 * Math.tanh(4 * Math.sin(ph));
      case 'tuba': return 0.7 * Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.18 * Math.sin(3 * ph) + 0.08 * Math.sin(4 * ph);
      case 'reed': return 0.6 * Math.sin(ph) + 0.3 * Math.sin(3 * ph) + 0.12 * Math.sin(5 * ph);
      case 'bell': return 0.7 * Math.sin(ph) + 0.3 * Math.sin(2.76 * ph) + 0.15 * Math.sin(5.4 * ph);
    }
  }
  // tone(start, duration, freq, { type, vol, a: attack s, r: release s, decay: exp rate, f1: glide-to freq, vib, vibHz, pan: -1..1 })
  function tone(t0, dur, f, o = {}) {
    const { type = 'sine', vol = 0.2, a = 0.005, r = 0.04, decay = 0, f1 = null, vib = 0, vibHz = 6, pan = 0 } = o;
    const i0 = Math.floor(t0 * SR), len = Math.floor(dur * SR);
    const gl = vol * Math.cos((pan + 1) * Math.PI / 4) * 1.414, gr = vol * Math.sin((pan + 1) * Math.PI / 4) * 1.414;
    let ph = 0;
    for (let i = 0; i < len; i++) {
      const tt = i / SR, u = i / len;
      let fr = f1 ? f * Math.pow(f1 / f, u) : f;
      if (vib) fr *= 1 + vib * Math.sin(2 * Math.PI * vibHz * tt);
      ph += 2 * Math.PI * fr / SR;
      let env = Math.min(1, tt / a) * Math.min(1, (dur - tt) / r);
      if (decay) env *= Math.exp(-tt * decay);
      const s = wave(type, ph) * env, k = i0 + i;
      if (k >= 0 && k < N) { L[k] += s * gl; R[k] += s * gr; }
    }
  }
  let seed = 1234567;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
  // noise(start, duration, { vol, decay, lp: low-pass 0..1 (1 = open), lp1: sweep-to value, hp: high-pass 0..1, pan })
  function noise(t0, dur, o = {}) {
    const { vol = 0.2, decay = 20, lp = 1, hp = 0, a = 0.002, lp1 = null, pan = 0 } = o;
    const i0 = Math.floor(t0 * SR), len = Math.floor(dur * SR);
    let y = 0, yh = 0;
    for (let i = 0; i < len; i++) {
      const tt = i / SR, u = i / len, c = lp1 === null ? lp : lp + (lp1 - lp) * u;
      const x = rand(); y += c * (x - y); yh += hp * (y - yh);
      const s = (hp ? y - yh : y) * Math.min(1, tt / a) * Math.exp(-tt * decay) * Math.min(1, (dur - tt) / 0.01) * vol, k = i0 + i;
      if (k >= 0 && k < N) { L[k] += s * (1 - pan * 0.5); R[k] += s * (1 + pan * 0.5); }
    }
  }
  // ready-made instruments
  const kick = (t, v = 0.5) => { tone(t, 0.22, 150, { f1: 42, vol: v, decay: 14, a: 0.001 }); noise(t, 0.02, { vol: v * 0.3, decay: 150 }); };
  const snare = (t, v = 0.22) => { noise(t, 0.16, { vol: v, decay: 26, lp: 0.7, hp: 0.25 }); tone(t, 0.08, 220, { f1: 160, vol: v * 0.5, decay: 30 }); };
  const hat = (t, v = 0.07) => noise(t, 0.05, { vol: v, decay: 80, lp: 1, hp: 0.7 });
  const pluck = (t, f, v = 0.1, pan = 0) => tone(t, 0.3, f, { type: 'square', vol: v, decay: 11, pan });
  const chime = (t, f, v = 0.14, pan = 0) => tone(t, 1.0, f, { type: 'bell', vol: v, decay: 5, pan });
  const blip = (t, f, v = 0.1) => tone(t, 0.07, f, { type: 'tri', vol: v, f1: f * 1.25, decay: 18 });   // one syllable of "talking"
  const popSfx = (t, v = 0.16) => tone(t, 0.09, 420, { f1: 980, vol: v, decay: 22 });                    // sticker / caption pop
  const whoosh = (t, v = 0.12) => noise(t - 0.04, 0.26, { vol: v, decay: 8, lp: 0.08, lp1: 0.8, hp: 0.3 }); // scene transition

  // Voiceover: mixWav(file, startSec, { vol, pan }) places a 16-bit PCM WAV (mono or stereo, 44.1 kHz; see lib/voice.js)
  // on a separate voice track. In write(), everything else is turned down to `duck` (default 0.4) while a voice plays.
  const VL = new Float32Array(N), VR = new Float32Array(N);
  let hasVoice = false;
  function mixWav(file, t0, o = {}) {
    const { vol = 1, pan = 0 } = o;
    const b = fs.readFileSync(file);
    let off = 12, ch = 1, data = null;
    while (off + 8 <= b.length) {
      const id = b.toString('ascii', off, off + 4), size = b.readUInt32LE(off + 4);
      if (id === 'fmt ') ch = b.readUInt16LE(off + 10);
      if (id === 'data') { data = b.subarray(off + 8, Math.min(b.length, off + 8 + size)); break; }
      off += 8 + size + (size & 1);
    }
    if (!data) throw new Error('mixWav: no data chunk in ' + file);
    const frames = Math.floor(data.length / (2 * ch)), i0 = Math.floor(t0 * SR);
    for (let i = 0; i < frames; i++) {
      const k = i0 + i; if (k < 0 || k >= N) continue;
      let v = 0; for (let c = 0; c < ch; c++) v += data.readInt16LE((i * ch + c) * 2) / 32768;
      v = v / ch * vol; VL[k] += v * (1 - pan * 0.5); VR[k] += v * (1 + pan * 0.5);
    }
    hasVoice = true;
    return frames / SR;   // clip length in seconds
  }

  // master: soft clip, 20 ms fade in, 300 ms fade out (so loops do not click), peak-normalise, write 16-bit stereo WAV
  function write(file, o = {}) {
    if (hasVoice) {
      // Voice reels: keep the voice OUT of the soft clipper (clipping the mix was distorting speech). Music and effects go
      // through the soft clip and a ducking envelope, then the clean voice is added, then a gentle limiter catches peaks.
      const duck = o.duck === undefined ? 0.3 : o.duck, win = Math.floor(SR * 0.12);
      let env = 0, peak2 = 0, sv = 0, sm = 0;                          // sv, sm: voice and music+effects energy while speaking
      const soft = x => { const a = Math.abs(x); return a < 0.8 ? x : Math.sign(x) * (0.8 + 0.2 * Math.tanh((a - 0.8) / 0.2)); };
      for (let i = 0; i < N; i++) {
        const t = i / SR, fade = Math.min(1, t / 0.02, (DUR - t) / 0.3);
        const look = Math.min(N - 1, i + win);                       // look ahead so the music dips just before speech
        const lvl = Math.max(Math.abs(VL[i]), Math.abs(VL[look])) > 0.01 ? 1 : 0;
        env += (lvl - env) * (lvl > env ? 0.002 : 0.00012);
        const g = 1 - (1 - duck) * env;
        const mL = Math.tanh(L[i] * 1.5) * g * 0.8, mR = Math.tanh(R[i] * 1.5) * g * 0.8;
        if (env > 0.9) { sv += VL[i] * VL[i] + VR[i] * VR[i]; sm += mL * mL + mR * mR; }
        L[i] = soft(mL + VL[i]) * fade;
        R[i] = soft(mR + VR[i]) * fade;
        peak2 = Math.max(peak2, Math.abs(L[i]), Math.abs(R[i]));
      }
      // how far the voice sits above the music and effects while it speaks (aim for 12 dB or more so every word is clear)
      if (sm > 0) console.log(`voice is ${(10 * Math.log10(sv / sm)).toFixed(1)} dB above music+effects while speaking`);
      const gn = (o.peak || 0.84) / peak2;   // a little extra headroom: AAC encoding can overshoot
      return finish(file, L, R, gn, peak2);
    }
    let peak = 0;
    for (let i = 0; i < N; i++) {
      const t = i / SR, fade = Math.min(1, t / 0.02, (DUR - t) / 0.3);
      L[i] = Math.tanh(L[i] * 1.5) * fade; R[i] = Math.tanh(R[i] * 1.5) * fade;
      peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    }
    return finish(file, L, R, 0.89 / peak, peak);
  }
  function finish(file, L, R, g, peak) {
    const buf = Buffer.alloc(44 + N * 4);
    buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
    buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
    buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
    for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4); }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, buf);
    console.log(`wrote ${file} (${DUR}s, peak before normalise ${peak.toFixed(2)})`);
  }
  return { SR, DUR, midi, n, tone, noise, kick, snare, hat, pluck, chime, blip, popSfx, whoosh, mixWav, write };
};
