// Soundtrack for the ASMR rainy-night tuck-in. Every time matches reel.html (36 s). One output only: out/audio.wav.
//
//   node reels/asmr-rainy-night/audio.js     rain + tapping + rustle + breaths + voice -> out/audio.wav
//
// Timeline: S1 0 | S2 5 | S3 11 | S4 26 | S5 30.5 | end 36
// Voice (Piper en_GB-cori-high, asmr): hi 0.8 | tuck 5.6 | cosy 9.0 | in1 11.7 | out1 15.6 | in2 19.0 | out2 22.6 | rain 26.6 | nothing 31.1 | well 34.0
// Breathing circle (reel.html BREATH): grow 11.6-14.8, shrink 15.4-18.6, grow 18.9-22.1, shrink 22.5-25.7
const path = require('path');
const DUR = 36;                      // must equal DUR in reel.html
const S = require('../../lib/synth')(DUR);
const { n, tone, noise, chime } = S;
let seed = 8642;
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

/* ---- voice ---- */
const durs = require('./voice')();
const VO = { hi: 0.8, tuck: 5.6, cosy: 9.0, in1: 11.7, out1: 15.6, in2: 19.0, out2: 22.6, rain: 26.6, nothing: 31.1, well: 34.0 };
for (const id in VO) S.mixWav(path.join(__dirname, 'out', 'vo', id + '.wav'), VO[id], { vol: 1 });
console.log('voice clips', durs);

/* ---- rain bed: soft, wide, slowly varying (no sharp sounds) ---- */
const RV = 1.5;
noise(0, DUR, { vol: 0.050 * RV, decay: 0, lp: 0.40, hp: 0.30, pan: -0.8 });    // hiss on the glass, left
noise(0, DUR, { vol: 0.050 * RV, decay: 0, lp: 0.34, hp: 0.28, pan: 0.8 });     // hiss, right
noise(0, DUR, { vol: 0.060 * RV, decay: 0, lp: 0.05, pan: -0.3 });              // low murmur of rain on the roof
noise(0, DUR, { vol: 0.060 * RV, decay: 0, lp: 0.05, pan: 0.3 });
// slow swells: the rain breathes in and out over about 8-10 s (long attack, slow decay, so no edges)
[[0, 11, 0.35], [7, 12, 0.5], [16, 12, 0.4], [24, 12, 0.45]].forEach(([t0, len, k], i) => {
  noise(t0, len, { vol: 0.07 * RV, decay: k, a: 4, lp: 0.30, hp: 0.25, pan: i % 2 ? 0.7 : -0.7 });
  noise(t0 + 1.5, len - 1.5, { vol: 0.05 * RV, decay: k, a: 4.5, lp: 0.06, pan: i % 2 ? -0.4 : 0.4 });
});
// the end: rain eases down for the last seconds (loop point is the quietest part)
// single quiet drops ticking on the sill, spread over the whole reel
for (let i = 0; i < 26; i++) {
  const t = 1 + rand() * (DUR - 2.5), f = 900 + rand() * 900, pan = rand() * 1.4 - 0.7;
  tone(t, 0.12, f, { f1: f * 0.6, vol: 0.007 + rand() * 0.007, decay: 28, a: 0.004, r: 0.05, pan });
}

/* ---- soft lamp clicks (S1 at 0.4, S5 at 30.9) ---- */
for (const t of [0.4, 30.9]) {
  tone(t, 0.07, 620, { f1: 380, vol: 0.02, decay: 45, a: 0.004, r: 0.03, pan: -0.6 });
  noise(t, 0.05, { vol: 0.012, decay: 60, lp: 0.08, a: 0.004, pan: -0.6 });
}

/* ---- blanket: draw up (reel 6.9 - 9.0) and two gentle tucks (9.6, 10.1) ---- */
noise(6.9, 1.4, { vol: 0.085, decay: 2.0, a: 0.5, lp: 0.22, hp: 0.30, lp1: 0.14, pan: -0.2 });
noise(7.4, 1.5, { vol: 0.06, decay: 1.6, a: 0.7, lp: 0.12, hp: 0.15, pan: 0.2 });
noise(9.6, 0.7, { vol: 0.06, decay: 3.2, a: 0.25, lp: 0.20, hp: 0.30, pan: 0.1 });
noise(10.15, 0.6, { vol: 0.045, decay: 3.5, a: 0.2, lp: 0.16, hp: 0.25, pan: -0.1 });

/* ---- breath swells, in step with the circle ---- */
const BR = [[11.6, 3.2, 'in'], [15.4, 3.2, 'out'], [18.9, 3.2, 'in'], [22.5, 3.2, 'out']];
for (const [t0, len, k] of BR) {
  if (k === 'in') noise(t0, len, { vol: 0.07, decay: 1.0, a: 1.8, lp: 0.06, lp1: 0.15, hp: 0.15 });
  else noise(t0, len, { vol: 0.06, decay: 1.2, a: 0.5, lp: 0.15, lp1: 0.05, hp: 0.15 });
}
// the blob's own slow breath while asleep (every 6 s from 30.5, matches br = per(lt, 6, -0.25) in reel.html)
for (let t = 31.5; t < 34.5; t += 6) noise(t, 2.2, { vol: 0.03, decay: 1.2, a: 1.0, lp: 0.05, lp1: 0.1, hp: 0.15 });

/* ---- finger taps on the glass (reel.html TAPS): soft thumps, panning left to right ---- */
function tap(t, pan, v = 1) {
  tone(t, 0.14, 210, { f1: 150, vol: 0.05 * v, decay: 30, a: 0.006, r: 0.06, pan });
  tone(t, 0.1, 390, { f1: 300, vol: 0.016 * v, decay: 40, a: 0.006, r: 0.05, pan });
  noise(t, 0.05, { vol: 0.03 * v, decay: 55, lp: 0.07, a: 0.005, pan });
}
tap(27.0, -0.8, 0.8); tap(28.3, -0.35); tap(28.85, 0.1); tap(29.4, 0.6);
tap(29.75, 0.85, 0.6);

/* ---- very sparse music-box notes, quiet, in the gaps between lines (C pentatonic, original) ---- */
const NOTES = [[4.1, 'E5'], [10.9, 'G5'], [14.9, 'C6'], [17.9, 'A5'], [21.9, 'G5'], [25.2, 'E5'], [28.9, 'G5'], [30.1, 'C6'], [33.6, 'E5'], [35.0, 'C5']];
NOTES.forEach(([t, s], i) => chime(t, n(s), 0.016, i % 2 ? 0.4 : -0.4));

S.write(path.join(__dirname, 'out', 'audio.wav'), { duck: 0.6, peak: 0.7 });
